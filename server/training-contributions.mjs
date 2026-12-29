
const CONSENTS = new Set(["2026-11-16-v1", "2026-11-16-auto-v2"]);
const MAX_PAYLOAD = 525_000;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const TOKEN = /^Bearer ([0-9a-f]{64})$/i;
const KINDS = new Set(["text", "photo", "lesson"]);
const REASONS = new Set(["calculation", "photo-reading", "lesson", "other"]);
const PII = /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b\d{11}\b|(?:\+?90[\s.-]*)?0?5\d{2}[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}\b/i;
const response = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

async function body(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0, text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > MAX_PAYLOAD) { await reader.cancel(); return null; }
      text += decoder.decode(value, { stream: true });
    }
  } catch { return null; }
  finally { reader.releaseLock(); }
}

async function digest(value) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))),
    byte => byte.toString(16).padStart(2, "0")).join("");
}

export function contributionInput(input) {
  if (!input || !UUID.test(input.id) || !CONSENTS.has(input.consent) || !KINDS.has(input.kind)) return null;
  const text = typeof input.text === "string" ? input.text.normalize("NFKC").trim() : "";
  if (!text || text.length > 6000 || PII.test(text)) return null;
  const image = input.image || null;
  if (image && (input.kind !== "photo" || typeof image !== "string" || image.length > 500000 ||
      !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(image))) return null;
  if (input.kind === "photo" && !image) return null;
  const grade = [9, 10, 11, 12].includes(input.grade) ? input.grade : null;
  const subject = typeof input.subject === "string" && /^[\p{L}\p{M} .-]{1,80}$/u.test(input.subject) ? input.subject.trim() : "";
  return { id: input.id.toLowerCase(), kind: input.kind, text, image, grade, subject,
    reason: REASONS.has(input.reason) ? input.reason : "", consent: input.consent };
}

const summary = row => ({ id: row.id, kind: row.kind, text: row.text, reason: row.reason,
  createdAt: row.created_at, status: row.status });

export class TrainingContributions {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS contributions (id TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, image TEXT, grade INTEGER, subject TEXT, reason TEXT, consent TEXT NOT NULL, fingerprint TEXT NOT NULL, created_at INTEGER NOT NULL, status TEXT NOT NULL, solution TEXT, reference TEXT)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS contributions_owner ON contributions(owner, created_at)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS contributions_ready ON contributions(status, id)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS contributions_recent ON contributions(created_at)");
    this.sql.exec("CREATE UNIQUE INDEX IF NOT EXISTS contributions_verified ON contributions(fingerprint) WHERE status = 'verified'");
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/yonetim-ozet") {
      const last30 = Date.now() - 30 * 86400000;
      const summary = this.sql.exec(
        "SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status='pending') AS pending, COUNT(*) FILTER (WHERE status='verified') AS verified, COUNT(*) FILTER (WHERE status='rejected') AS rejected, COUNT(*) FILTER (WHERE kind='photo') AS photo, COUNT(*) FILTER (WHERE created_at>=?) AS last30 FROM contributions",
        last30,
      ).one();
      const days = this.sql.exec("SELECT date(created_at/1000, 'unixepoch', '+3 hours') AS day, COUNT(*) AS count FROM contributions WHERE created_at>=? GROUP BY day ORDER BY day", last30).toArray();
      const byKind = this.sql.exec("SELECT kind AS name, COUNT(*) AS count FROM contributions GROUP BY kind ORDER BY count DESC").toArray();
      const byGrade = this.sql.exec("SELECT grade AS name, COUNT(*) AS count FROM contributions WHERE grade BETWEEN 9 AND 12 GROUP BY grade ORDER BY grade").toArray();
      return response(200, { ...summary, days, byKind, byGrade });
    }
    if (url.pathname.startsWith("/operator/")) return this.operator(request, url);
    const credential = request.headers.get("authorization")?.match(TOKEN)?.[1];
    if (!credential) return response(401, { error: "unauthorized" });
    const owner = await digest(credential.toLowerCase());
    if (request.method === "GET" && url.pathname === "/egitim-katkilari") {
      const cursor = url.searchParams.get("before");
      const [time, id, extra] = (cursor || "").split(".");
      if (cursor && (!/^\d{13}$/.test(time) || !UUID.test(id) || extra !== undefined)) {
        return response(400, { error: "invalid cursor" });
      }
      const rows = this.sql.exec(
        "SELECT id,kind,text,reason,created_at,status FROM contributions WHERE owner=? AND (created_at,id)<(?,?) ORDER BY created_at DESC,id DESC LIMIT 201",
        owner, cursor ? Number(time) : Number.MAX_SAFE_INTEGER, cursor ? id : ""
      ).toArray();
      const items = rows.slice(0, 200);
      const last = items.at(-1);
      return response(200, { items: items.map(summary), next: rows.length > 200 ? last.created_at + "." + last.id : null });
    }
    if (request.method === "DELETE" && url.pathname.startsWith("/egitim-katkilari/")) {
      const id = url.pathname.split("/").pop();
      if (!UUID.test(id)) return response(404, { error: "not found" });
      this.sql.exec("DELETE FROM contributions WHERE owner=? AND id=?", owner, id.toLowerCase());
      return response(200, { deleted: true });
    }
    if (request.method !== "POST" || url.pathname !== "/egitim-katkilari") return response(405, { error: "method not allowed" });
    const input = contributionInput(await body(request));
    if (!input) return response(400, { error: "invalid contribution" });
    const existing = this.sql.exec("SELECT * FROM contributions WHERE owner=? AND id=?", owner, input.id).toArray()[0];
    if (existing) return response(200, summary(existing));
    const fingerprint = await digest(input.text.toLocaleLowerCase("tr").replace(/\s+/g, " ") + "\n" + (input.image || ""));
    if (this.sql.exec("SELECT id FROM contributions WHERE owner=? AND fingerprint=?", owner, fingerprint).toArray().length) {
      return response(409, { error: "duplicate" });
    }
    const createdAt = Date.now();
    this.sql.exec("INSERT OR IGNORE INTO contributions VALUES(?,?,?,?,?,?,?,?,?,?,?,'pending',NULL,NULL)",
      input.id, owner, input.kind, input.text, input.image, input.grade, input.subject, input.reason, input.consent, fingerprint, createdAt);
    const saved = this.sql.exec("SELECT id,kind,text,reason,created_at,status FROM contributions WHERE id=? AND owner=?", input.id, owner).toArray()[0];
    return saved ? response(201, summary(saved)) : response(409, { error: "conflict" });
  }

  async operator(request, url) {
    const referenceId = url.pathname.split("/").pop();
    if (request.method === "GET" && ["pending", "verified"].includes(referenceId)) {
      const after = url.searchParams.get("after") || "";
      if (after && !UUID.test(after)) return response(400, { error: "invalid cursor" });
      const items = this.sql.exec("SELECT id,kind,text,image,grade,subject,reason,solution,reference FROM contributions WHERE status=? AND id>? ORDER BY id LIMIT 24", referenceId, after).toArray();
      const count = this.sql.exec("SELECT count(*) AS n FROM contributions WHERE status=?", referenceId).one().n;
      return response(200, { count, items, next: items.length === 24 ? items.at(-1).id : null });
    }
    if (request.method !== "POST" || !UUID.test(referenceId)) return response(405, { error: "method not allowed" });
    const input = await body(request);
    const solution = typeof input?.solution === "string" ? input.solution.trim() : "";
    const reference = typeof input?.reference === "string" ? input.reference.trim() : "";
    const verified = input?.status === "verified";
    if (!verified && input?.status !== "rejected") return response(400, { error: "invalid decision" });
    if (verified && (!solution || solution.length > 12000 || !reference || reference.length > 1200 || PII.test(solution))) {
      return response(400, { error: "verified solution and reference required" });
    }
    const id = referenceId.toLowerCase();
    const item = this.sql.exec("SELECT status, fingerprint FROM contributions WHERE id=?", id).toArray()[0];
    if (!item) return response(404, { error: "not found" });
    if (verified && this.sql.exec("SELECT id FROM contributions WHERE fingerprint=? AND status='verified' AND id<>?", item.fingerprint, id).toArray().length) {
      return response(409, { error: "already verified" });
    }
    this.sql.exec("UPDATE contributions SET status=?,solution=?,reference=? WHERE id=?", input.status, verified ? solution : null, verified ? reference : null, id);
    return response(200, { status: input.status });
  }
}

export async function handleContributions(request, env) {
  if (!env.CONTRIBUTIONS || env.CONTRIBUTIONS_ENABLED !== "1") return response(503, { error: "contributions unavailable" });
  const url = new URL(request.url);
  if (url.pathname.startsWith("/operator/")) {
    const wanted = env.CONTRIBUTION_REVIEW_KEY;
    const actual = request.headers.get("authorization") || "";
    if (typeof wanted !== "string" || wanted.length < 32 || actual !== "Bearer " + wanted) return response(401, { error: "unauthorized" });
  }
  const stub = env.CONTRIBUTIONS.get(env.CONTRIBUTIONS.idFromName("review"));
  return stub.fetch(request);
}

