const encoder = new TextEncoder();
const STATES = new Set(["pending", "ai_reviewed", "needs_information", "approved", "rejected", "activation_issued", "activated", "suspended"]);
const EMAIL = /^[^\s@<>]{1,128}@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/;
const HEX64 = /^[a-f0-9]{64}$/;
const TEACHER_SESSION_MS = 4 * 60 * 60 * 1000;
const TEACHER_REMEMBER_SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const iso = value => new Date(Number(value)).toISOString();
const json = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const randomHex = size => Array.from(crypto.getRandomValues(new Uint8Array(size)), b => b.toString(16).padStart(2, "0")).join("");
async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
function validateApplication(data, allowedExtra = []) {
  const fields = ["name", "institution", "role", "email", "reason"];
  if (!data || typeof data !== "object" || Array.isArray(data) || fields.some(key => typeof data[key] !== "string")) throw new Error("Form alanları eksik.");
  const allowed = new Set([...fields, ...allowedExtra]);
  if (Object.keys(data).some(key => !allowed.has(key))) throw new Error("Desteklenmeyen form alanı.");
  const value = Object.fromEntries(fields.map(key => [key, data[key].trim()]));
  if (value.name.length < 4 || value.name.length > 100 || /[\x00-\x1f\x7f]/.test(value.name)) throw new Error("Ad ve soyad geçersiz.");
  if (value.institution.length < 2 || value.institution.length > 120 || /[\x00-\x1f\x7f]/.test(value.institution)) throw new Error("Okul/kurum adı geçersiz.");
  if (value.role.length < 2 || value.role.length > 80 || /[\x00-\x1f\x7f]/.test(value.role)) throw new Error("Branş veya görev geçersiz.");
  if (!EMAIL.test(value.email) || value.email.length > 160) throw new Error("E-posta adresi geçersiz.");
  if (value.reason.length < 20 || value.reason.length > 800 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value.reason)) throw new Error("Açıklama 20–800 karakter olmalı.");
  return { ...value, email: value.email.toLowerCase() };
}
function passwordCheck(value) {
  if (typeof value !== "string" || value.length < 14 || value.length > 128 || /[\x00-\x1f\x7f]/.test(value)) throw new Error("Parola en az 14, en çok 128 karakter olmalı.");
}
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const result = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 180000, hash: "SHA-256" }, key, 256);
  return Array.from(new Uint8Array(result), b => b.toString(16).padStart(2, "0")).join("");
}
const applicationView = row => ({
  id: row.id, name: row.name, institution: row.institution, role: row.role, email: row.email, reason: row.reason,
  status: row.status, createdAt: iso(row.created_at), updatedAt: iso(row.updated_at),
  aiReview: row.ai_review ? JSON.parse(row.ai_review) : null, adminNote: row.admin_note || "",
  decision: row.decision || "", activationExpires: row.activation_expires ? iso(row.activation_expires) : null,
});

export class TeacherApplications {
  constructor(state, env = {}) {
    this.state = state;
    this.sql = state.storage.sql;
    this.retentionDays = Math.max(30, Math.min(730, Number(env.TEACHER_APPLICATION_RETENTION_DAYS) || 180));
    this.activationHours = Math.max(1, Math.min(168, Number(env.TEACHER_ACTIVATION_HOURS) || 24));
    this.sql.exec("CREATE TABLE IF NOT EXISTS applications (id TEXT PRIMARY KEY, manage_hash TEXT NOT NULL, name TEXT NOT NULL, institution TEXT NOT NULL, role TEXT NOT NULL, email TEXT NOT NULL, reason TEXT NOT NULL, status TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, ai_review TEXT, admin_note TEXT, decision TEXT, activation_hash TEXT, activation_expires INTEGER, teacher_id TEXT, parent_id TEXT)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS applications_status_created ON applications(status, created_at)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS applications_email ON applications(email)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS teachers (id TEXT PRIMARY KEY, application_id TEXT, email TEXT NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL, status TEXT NOT NULL, created_at INTEGER NOT NULL, activated_at INTEGER NOT NULL)");
    this.sql.exec("CREATE UNIQUE INDEX IF NOT EXISTS teacher_active_email ON teachers(email) WHERE status='active'");
    this.sql.exec("CREATE TABLE IF NOT EXISTS teacher_sessions (token_hash TEXT PRIMARY KEY, teacher_id TEXT NOT NULL, expires INTEGER NOT NULL, created_at INTEGER NOT NULL)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS teacher_sessions_teacher ON teacher_sessions(teacher_id)");
    this.scheduleCleanup();
  }
  all(query, ...args) { return this.sql.exec(query, ...args).toArray(); }
  one(query, ...args) { return this.all(query, ...args)[0] || null; }
  async scheduleCleanup() {
    try { await this.state.storage.setAlarm?.(Date.now() + 24 * 60 * 60 * 1000); } catch { /* Runtime may not support alarms in a local fixture. */ }
  }
  purge() {
    const cutoff = Date.now() - this.retentionDays * 86400000;
    this.sql.exec("UPDATE applications SET institution='',role='',reason='',ai_review=NULL,admin_note='',decision='retention_pruned',updated_at=? WHERE created_at < ? AND status IN ('activated','suspended') AND reason<>''", Date.now(), cutoff);
    this.sql.exec("UPDATE teachers SET application_id=NULL WHERE application_id IN (SELECT id FROM applications WHERE created_at < ? AND status NOT IN ('activated','suspended'))", cutoff);
    this.sql.exec("DELETE FROM applications WHERE created_at < ? AND status NOT IN ('activated','suspended')", cutoff);
    this.sql.exec("DELETE FROM teacher_sessions WHERE expires <= ?", Date.now());
  }
  async alarm() { this.purge(); await this.scheduleCleanup(); }
  async create(data, parentId = null, allowedExtra = []) {
    const fields = validateApplication(data, allowedExtra), now = Date.now(), id = randomHex(12), manageSecret = randomHex(32);
    if (parentId) {
      const parent = this.one("SELECT * FROM applications WHERE id=?", parentId);
      if (!parent || parent.status !== "rejected") throw new Error("Yeniden başvuru uygun değil.");
      if (this.one("SELECT id FROM applications WHERE parent_id=?", parentId)) throw new Error("Bu başvuru için yeniden başvuru zaten var.");
    }
    this.sql.exec("INSERT INTO applications (id,manage_hash,name,institution,role,email,reason,status,created_at,updated_at,parent_id) VALUES (?,?,?,?,?,?,?,'pending',?,?,?)",
      id, await hash(manageSecret), fields.name, fields.institution, fields.role, fields.email, fields.reason, now, now, parentId);
    return { id, manageSecret };
  }
  async fetch(request) {
    if (request.method !== "POST") return json(405, { error: "POST gerekli." });
    let data;
    try { data = await request.json(); } catch { return json(400, { error: "Geçersiz istek." }); }
    const path = new URL(request.url).pathname;
    try {
      if (path === "/public/apply") {
        this.purge();
        if (data.website) return json(202, { accepted: true });
        if (data.consent !== true) return json(400, { error: "Başvuru ve veri işleme bilgilendirmesini kabul et." });
        return json(201, await this.create(data, null, ["consent", "website"]));
      }
      if (path === "/public/status") {
        if (!/^[a-f0-9]{24}$/.test(data.id || "") || !HEX64.test(data.manageSecret || "")) return json(404, { error: "Başvuru bulunamadı." });
        const row = this.one("SELECT * FROM applications WHERE id=? AND manage_hash=?", data.id, await hash(data.manageSecret));
        if (!row) return json(404, { error: "Başvuru bulunamadı." });
        return json(200, { status: row.status, note: ["rejected", "needs_information", "suspended"].includes(row.status) ? (row.admin_note || "") : "", updatedAt: iso(row.updated_at) });
      }
      if (path === "/public/update" || path === "/public/reapply") {
        if (!/^[a-f0-9]{24}$/.test(data.id || "") || !HEX64.test(data.manageSecret || "")) return json(404, { error: "Başvuru bulunamadı." });
        const row = this.one("SELECT * FROM applications WHERE id=? AND manage_hash=?", data.id, await hash(data.manageSecret));
        if (!row) return json(404, { error: "Başvuru bulunamadı." });
        if (path.endsWith("/update")) {
          if (row.status !== "needs_information") return json(409, { error: "Bu başvuru şu anda güncellenemez." });
          if (data.consent !== true) return json(400, { error: "Başvuru ve veri işleme bilgilendirmesini kabul et." });
          const fields = validateApplication(data, ["id", "manageSecret", "consent", "website"]), now = Date.now();
          this.sql.exec("UPDATE applications SET name=?,institution=?,role=?,email=?,reason=?,status='pending',ai_review=NULL,updated_at=? WHERE id=? AND manage_hash=?",
            fields.name, fields.institution, fields.role, fields.email, fields.reason, now, data.id, await hash(data.manageSecret));
          return json(200, { status: "pending" });
        }
        if (row.status !== "rejected") return json(409, { error: "Yalnızca reddedilen başvuru yeniden gönderilebilir." });
        if (data.consent !== true) return json(400, { error: "Başvuru ve veri işleme bilgilendirmesini kabul et." });
        return json(201, await this.create(data, row.id, ["id", "manageSecret", "consent", "website"]));
      }
      if (path === "/public/activate") {
        if (!HEX64.test(data.activationToken || "")) return json(410, { error: "Aktivasyon kodu geçersiz veya süresi dolmuş." });
        passwordCheck(data.password);
        const tokenHash = await hash(data.activationToken);
        const app = this.one("SELECT * FROM applications WHERE activation_hash=? AND activation_expires>? AND status='activation_issued'", tokenHash, Date.now());
        if (!app) return json(410, { error: "Aktivasyon kodu geçersiz, kullanılmış veya süresi dolmuş." });
        const id = randomHex(16), session = randomHex(32), salt = crypto.getRandomValues(new Uint8Array(16));
        const pwHash = await passwordHash(data.password, salt), now = Date.now(), expires = now + TEACHER_SESSION_MS;
        try {
          this.sql.exec("INSERT INTO teachers (id,application_id,email,salt,password_hash,status,created_at,activated_at) VALUES (?,?,?,?,?,'active',?,?)",
            id, app.id, app.email, Array.from(salt, b => b.toString(16).padStart(2, "0")).join(""), pwHash, now, now);
        } catch { return json(409, { error: "Bu e-posta için etkin öğretmen hesabı zaten var." }); }
        this.sql.exec("UPDATE applications SET status='activated',teacher_id=?,activation_hash=NULL,activation_expires=NULL,updated_at=? WHERE id=? AND status='activation_issued' AND activation_hash=? AND activation_expires>?",
          id, now, app.id, tokenHash, now);
        const claimed = this.one("SELECT status,teacher_id FROM applications WHERE id=?", app.id);
        if (claimed?.status !== "activated" || claimed.teacher_id !== id) {
          this.sql.exec("DELETE FROM teachers WHERE id=?", id);
          return json(410, { error: "Aktivasyon kodu kullanılmış veya süresi dolmuş." });
        }
        this.sql.exec("INSERT INTO teacher_sessions (token_hash,teacher_id,expires,created_at) VALUES (?,?,?,?)", await hash(session), id, expires, now);
        return json(201, { session, expiresAt: iso(expires) });
      }
      if (path === "/public/login") {
        const email = String(data.email || "").trim().toLowerCase(), password = data.password;
        if (!EMAIL.test(email) || typeof password !== "string" || password.length > 128) return json(403, { error: "E-posta veya parola yanlış; hesap etkin değil ya da askıya alınmış olabilir." });
        const teacher = this.one("SELECT * FROM teachers WHERE email=? AND status='active'", email);
        if (!teacher) return json(403, { error: "E-posta veya parola yanlış; hesap etkin değil ya da askıya alınmış olabilir." });
        const candidate = await passwordHash(password, Uint8Array.from(teacher.salt.match(/../g), x => parseInt(x, 16)));
        if (candidate !== teacher.password_hash) return json(403, { error: "E-posta veya parola yanlış; hesap etkin değil ya da askıya alınmış olabilir." });
        const session = randomHex(32), now = Date.now(), expires = now + (data.remember === true ? TEACHER_REMEMBER_SESSION_MS : TEACHER_SESSION_MS);
        this.sql.exec("INSERT INTO teacher_sessions (token_hash,teacher_id,expires,created_at) VALUES (?,?,?,?)", await hash(session), teacher.id, expires, now);
        return json(200, { session, expiresAt: iso(expires) });
      }
      if (path === "/public/logout") {
        if (HEX64.test(data.session || "")) this.sql.exec("DELETE FROM teacher_sessions WHERE token_hash=?", await hash(data.session));
        return json(200, { ok: true });
      }
      if (path === "/internal/verify-session") {
        if (!HEX64.test(data.session || "")) return json(200, { active: false });
        const row = this.one("SELECT t.id,t.status,s.expires FROM teacher_sessions s JOIN teachers t ON t.id=s.teacher_id WHERE s.token_hash=?", await hash(data.session));
        if (!row || row.status !== "active" || row.expires <= Date.now()) return json(200, { active: false });
        return json(200, { active: true, teacherId: row.id, expiresAt: iso(row.expires) });
      }
      if (path === "/internal/status") {
        const row = this.one("SELECT status FROM teachers WHERE id=?", String(data.teacherId || ""));
        return json(200, { active: row?.status === "active", status: row?.status || "revoked" });
      }
      if (path === "/admin/list") {
        this.purge();
        const query = String(data.query || "").trim().slice(0, 100).toLocaleLowerCase("tr-TR");
        const rows = query
          ? this.all("SELECT * FROM applications WHERE lower(name) LIKE ? OR lower(institution) LIKE ? OR lower(role) LIKE ? OR lower(email) LIKE ? OR lower(id) LIKE ? ORDER BY created_at DESC LIMIT 100", ...Array(5).fill("%" + query + "%"))
          : this.all("SELECT * FROM applications ORDER BY created_at DESC LIMIT 100");
        return json(200, { applications: rows.map(applicationView), retentionDays: this.retentionDays });
      }
      if (path === "/admin/get") {
        const row = this.one("SELECT * FROM applications WHERE id=?", data.id);
        return row ? json(200, applicationView(row)) : json(404, { error: "Başvuru bulunamadı." });
      }
      if (path === "/admin/decide") {
        const status = data.status;
        if (!/^[a-f0-9]{24}$/.test(data.id || "") || !["approved", "rejected", "needs_information"].includes(status)) return json(400, { error: "Karar geçersiz." });
        const row = this.one("SELECT * FROM applications WHERE id=?", data.id);
        if (!row || ["activated", "activation_issued", "suspended"].includes(row.status)) return json(409, { error: "Başvuru bu karara uygun değil." });
        const note = typeof data.note === "string" ? data.note.trim().slice(0, 500) : "";
        this.sql.exec("UPDATE applications SET status=?,admin_note=?,decision=?,activation_hash=NULL,activation_expires=NULL,updated_at=? WHERE id=?",
          status, note, status, Date.now(), data.id);
        return json(200, { status });
      }
      if (path === "/admin/issue-activation") {
        const app = this.one("SELECT * FROM applications WHERE id=?", data.id);
        if (!app || !["approved", "activation_issued"].includes(app.status)) return json(409, { error: "Önce başvuruyu onayla." });
        const token = randomHex(32), expires = Date.now() + this.activationHours * 60 * 60 * 1000;
        this.sql.exec("UPDATE applications SET status='activation_issued',activation_hash=?,activation_expires=?,updated_at=? WHERE id=? AND status=?",
          await hash(token), expires, Date.now(), app.id, app.status);
        return json(200, { token, expiresAt: iso(expires), hours: this.activationHours });
      }
      if (path === "/admin/verify-activation") {
        if (!/^[a-f0-9]{24}$/.test(data.id || "") || !HEX64.test(data.token || "")) return json(400, { error: "Aktivasyon e-postası isteği geçersiz." });
        const app = this.one("SELECT email,status,activation_hash,activation_expires FROM applications WHERE id=?", data.id);
        if (!app || app.status !== "activation_issued" || app.activation_expires <= Date.now() || app.activation_hash !== await hash(data.token))
          return json(409, { error: "Kod geçersiz, süresi dolmuş veya yenilenmiş. Yeni kod üret." });
        return json(200, { email: app.email, hours: Math.ceil((app.activation_expires - Date.now()) / 3600000) });
      }
      if (path === "/admin/revoke-activation") {
        if (!/^[a-f0-9]{24}$/.test(data.id || "") || !HEX64.test(data.token || "")) return json(400, { error: "Aktivasyon iptal isteği geçersiz." });
        const app = this.one("SELECT id,status,activation_hash FROM applications WHERE id=?", data.id);
        if (!app || app.status !== "activation_issued" || app.activation_hash !== await hash(data.token))
          return json(409, { error: "Aktivasyon kodu artık geçerli değil." });
        this.sql.exec("UPDATE applications SET status='approved',activation_hash=NULL,activation_expires=NULL,updated_at=? WHERE id=? AND status='activation_issued' AND activation_hash=?",
          Date.now(), app.id, app.activation_hash);
        return json(200, { status: "approved", revoked: true });
      }
      if (path === "/admin/suspend") {
        const app = this.one("SELECT * FROM applications WHERE id=?", data.id);
        if (!app || !app.teacher_id) return json(404, { error: "Etkin öğretmen hesabı bulunamadı." });
        this.sql.exec("UPDATE teachers SET status='suspended' WHERE id=?", app.teacher_id);
        this.sql.exec("UPDATE applications SET status='suspended',admin_note=?,updated_at=? WHERE id=?", String(data.note || "").trim().slice(0, 500), Date.now(), app.id);
        return json(200, { status: "suspended" });
      }
      if (path === "/admin/delete") {
        const app = this.one("SELECT * FROM applications WHERE id=?", data.id);
        if (!app) return json(404, { error: "Başvuru bulunamadı." });
        if (app.teacher_id) {
          this.sql.exec("UPDATE teachers SET status='revoked',application_id=NULL WHERE id=?", app.teacher_id);
          this.sql.exec("DELETE FROM teacher_sessions WHERE teacher_id=?", app.teacher_id);
        }
        this.sql.exec("DELETE FROM applications WHERE id=?", app.id);
        return json(200, { deleted: true });
      }
      if (path === "/internal/review") {
        const review = data.review;
        const allowed = new Set(["complete", "missing", "summary", "recommendation", "rationale", "uncertainty"]);
        if (!review || Object.keys(review).length !== allowed.size || Object.keys(review).some(key => !allowed.has(key)) ||
            typeof review.complete !== "boolean" || !Array.isArray(review.missing) || review.missing.length > 5 ||
            !review.missing.every(x => typeof x === "string" && x.length <= 120) ||
            typeof review.summary !== "string" || !review.summary.trim() || review.summary.length > 600 ||
            !["ready_for_review", "needs_information", "flag_for_human_review"].includes(review.recommendation) ||
            typeof review.rationale !== "string" || review.rationale.length > 400 || typeof review.uncertainty !== "string" || review.uncertainty.length > 300 ||
            (!review.complete && review.recommendation === "ready_for_review")) return json(422, { saved: false });
        const row = this.one("SELECT status FROM applications WHERE id=?", data.id);
        if (!row || !["pending", "ai_reviewed"].includes(row.status)) return json(409, { saved: false });
        this.sql.exec("UPDATE applications SET ai_review=?,status='ai_reviewed',updated_at=? WHERE id=?", JSON.stringify(review), Date.now(), data.id);
        return json(200, { saved: true });
      }
      return json(404, { error: "Bulunamadı." });
    } catch (error) {
      return json(400, { error: error instanceof Error ? error.message : "İstek işlenemedi." });
    }
  }
}
