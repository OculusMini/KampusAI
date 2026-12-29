import homework from "../js/core/homework-score.js";

const DAY = 86400000;
const ROOM = /^[a-f0-9]{32}$/;
const SECRET = /^[a-f0-9]{64}$/;
const TEACHER_ID = /^[a-f0-9]{32}$/;
const SAME_ORIGIN = "https://classroom.internal/";
const MAX_BODY = 1024 * 1024;
const WORK_ID = /^[A-Za-z0-9_-]{1,40}$/;
const randomSecret = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, "0")).join("");
async function digest(value) {
  const bits = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bits), n => n.toString(16).padStart(2, "0")).join("");
}
class ClassError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function requireValue(ok, status, message) { if (!ok) throw new ClassError(status, message); }
function stringField(value, max, label) {
  requireValue(typeof value === "string" && value.trim().length && value.length <= max, 400, label + " geçersiz.");
  return value.trim();
}
function publicPacket(input) {
  return { ks: input.ks, q: input.q.map(q => ({ k: q.k, q: q.q, o: q.o })) };
}
function assignmentPacket(data) {
  requireValue(data?.v === 1 && data.t === "a" && Array.isArray(data.ks) && data.ks.length > 0 && data.ks.length <= 20 &&
    data.ks.every(k => typeof k === "string" && /^\d{1,2}\/[\w-]+\/[\w-]+\/[\w-]+$/.test(k)), 400, "Kazanımlar geçersiz.");
  requireValue(Array.isArray(data.q) && data.q.length > 0 && data.q.length <= 60, 400, "Ödev 1–60 soru içermeli.");
  const q = data.q.map(question => {
    requireValue(question && Array.isArray(question.o) && question.o.length >= 2 && question.o.length <= 6 &&
      Number.isInteger(question.a) && question.a >= 0 && question.a < question.o.length &&
      Number.isInteger(question.k) && question.k >= 0 && question.k < data.ks.length, 400, "Soru veya cevap anahtarı geçersiz.");
    return { k: question.k, q: stringField(question.q, 3000, "Soru"), o: question.o.map(o => stringField(o, 800, "Seçenek")), a: question.a,
      e: typeof question.e === "string" ? question.e.slice(0, 5000) : "" };
  });
  return { ti: stringField(data.ti, 120, "Ödev adı"), ks: data.ks, q, fb: data.fb === true };
}
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const normalizeQuestion = text => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const needsPractice = (packet, answers, skill) =>
  packet.q.some((q, index) => packet.ks[q.k] === skill && answers[index] !== q.a);

export async function classRequest(request, env, room, action, teacherId = null) {
  if (!ROOM.test(room) || !/^[a-z-]{1,22}$/.test(action)) return json({ error: "Adres geçersiz." }, 404);
  if (request.method !== "POST") return json({ error: "POST gerekli." }, 405);
  if (!env.CLASSES) return json({ error: "Sınıf servisi kullanılamıyor." }, 503);
  if (Number(request.headers.get("content-length")) > MAX_BODY) return json({ error: "Ödev çok büyük." }, 413);
  const reader = request.body?.getReader();
  if (!reader) return json({ error: "Eksik istek." }, 400);
  const chunks = [];
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_BODY) { await reader.cancel(); return json({ error: "Ödev çok büyük." }, 413); }
    chunks.push(value);
  }
  const stub = env.CLASSES.get(env.CLASSES.idFromName(room));
  const headers = { Authorization: request.headers.get("Authorization") || "", "Content-Type": "application/json" };
  if (teacherId) headers["X-KampusAI-Teacher-Id"] = teacherId;
  return stub.fetch(new Request(SAME_ORIGIN + action, { method: "POST", body: new Blob(chunks), headers }));
}

export class OnlineClassroom {
  constructor(ctx) {
    this.storage = ctx.storage;
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS class (id INTEGER PRIMARY KEY CHECK(id=1), title TEXT NOT NULL, teacher TEXT NOT NULL, owner TEXT NOT NULL, invite TEXT NOT NULL, expires INTEGER NOT NULL, teacher_id TEXT)");
    try { this.sql.exec("ALTER TABLE class ADD COLUMN teacher_id TEXT"); } catch { /* Existing SQLite rooms already have the migration column. */ }
    this.sql.exec("CREATE TABLE IF NOT EXISTS members (id TEXT PRIMARY KEY, credential TEXT UNIQUE NOT NULL, name TEXT NOT NULL, number TEXT UNIQUE NOT NULL, active INTEGER NOT NULL, recovery TEXT, recover_until INTEGER)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS work (id TEXT PRIMARY KEY, title TEXT NOT NULL, packet TEXT NOT NULL, due INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL DEFAULT 0)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS recipients (work TEXT NOT NULL, member TEXT NOT NULL, started INTEGER, submitted INTEGER, departed INTEGER, answers TEXT, pct INTEGER, PRIMARY KEY(work,member))");
    this.sql.exec("CREATE INDEX IF NOT EXISTS personal_work ON recipients(member,work)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS follow_ups (source TEXT NOT NULL, skill TEXT NOT NULL, child TEXT NOT NULL UNIQUE, PRIMARY KEY(source,skill))");
  }
  rows(query, ...args) { return this.sql.exec(query, ...args).toArray(); }
  one(query, ...args) { return this.rows(query, ...args)[0]; }
  room() { return this.one("SELECT * FROM class WHERE id=1"); }
  count() { return this.one("SELECT COUNT(*) AS n FROM members WHERE active=1").n; }
  publicInfo(room) { return { title: room.title, teacher: room.teacher, count: this.count() }; }
  closeDue(now) { this.sql.exec("UPDATE work SET closed=1 WHERE closed=0 AND due<=?", now); }
  async schedule() {
    const { next } = this.one("SELECT MIN(due) AS next FROM work WHERE closed=0");
    if (next !== null) await this.storage.setAlarm(next);
  }
  async alarm() {
    this.closeDue(Date.now());
    await this.schedule();
  }
  async fetch(request) {
    try {
      const action = new URL(request.url).pathname.slice(1);
      const input = await request.json().catch(() => null);
      requireValue(input && typeof input === "object" && !Array.isArray(input), 400, "Geçersiz istek.");
      const bearer = (request.headers.get("Authorization") || "").replace(/^Bearer /, "");
      const teacherId = request.headers.get("X-KampusAI-Teacher-Id") || "";
      requireValue(action === "preview" || SECRET.test(bearer), 403, "Bu işlem için cihaz erişimi gerekli.");
      const hash = SECRET.test(bearer) ? await digest(bearer) : "";
      // Arrange the alarm before committing a publication. A retry can safely reuse its assignment id.
      if (action === "publish") {
        const room = this.room();
        requireValue(room && room.owner === hash && teacherId && room.teacher_id === teacherId, 403, "Etkin öğretmen hesabı ve sınıf sahipliği gerekli.");
        if (input.minutes !== undefined) {
          requireValue(input.due === undefined && Number.isInteger(input.minutes) && input.minutes >= 1 && input.minutes <= 366 * 1440, 400, "Geçerli bir süre seçin.");
          const existing = this.one("SELECT due FROM work WHERE id=?", String(input.id));
          input.due = existing?.due ?? Date.now() + input.minutes * 60000;
        }
        requireValue(Number.isSafeInteger(input.due) && input.due <= Date.now() + 366 * DAY, 400, "Geçerli bir bitiş zamanı seçin.");
        if (input.due > Date.now()) {
          const alarm = await this.storage.getAlarm();
          if (alarm === null || alarm > input.due) await this.storage.setAlarm(input.due);
        }
      }
      const result = this.storage.transactionSync(() => this.dispatch(action, input, hash, Date.now(), teacherId));
      return json(result);
    } catch (err) {
      if (err instanceof ClassError) return json({ error: err.message }, err.status);
      throw err;
    }
  }
  dispatch(action, data, hash, now, teacherId) {
    const room = this.room();
    if (action === "create") {
      requireValue(TEACHER_ID.test(teacherId || ""), 403, "Etkin öğretmen hesabı gerekli.");
      requireValue(!room || room.owner === hash && room.teacher_id === teacherId, 409, "Sınıf oluşturulamadı.");
      if (!room) this.sql.exec("INSERT INTO class (id,title,teacher,owner,invite,expires,teacher_id) VALUES (1,?,?,?,?,?,?)", stringField(data.title, 80, "Sınıf adı"),
        stringField(data.teacher, 80, "Öğretmen adı"), hash, randomSecret(), now + 7 * DAY, teacherId);
      return this.overview(this.room(), true);
    }
    requireValue(room, 404, "Sınıf bulunamadı.");
    this.closeDue(now);
    if (action === "preview" || action === "join") {
      requireValue(SECRET.test(data.invite) && data.invite === room.invite && room.expires > now, 410, "Davet kapalı veya süresi dolmuş.");
      if (action === "preview") return this.publicInfo(room);
      return this.join(room, data, hash);
    }
    if (action === "recover") {
      requireValue(SECRET.test(data.recovery), 410, "Geçersiz geri alma bağlantısı.");
      const existing = this.one("SELECT * FROM members WHERE credential=?", hash);
      const member = this.one("SELECT * FROM members WHERE recovery=? AND recover_until>?", data.recovery, now);
      if (!member && existing?.active && existing.recovery === null && data.member === existing.id) return this.overview(room, false, existing);
      requireValue(member && member.active && member.id === data.member && (!existing || existing.id === member.id), 410, "Geri alma bağlantısı geçersiz veya kullanılmış.");
      this.sql.exec("UPDATE members SET credential=?,recovery=NULL,recover_until=NULL WHERE id=?", hash, member.id);
      return this.overview(room, false, member);
    }
    if (action === "claim-info") {
      requireValue(room.owner === hash, 403, "Bu cihaz bu sınıfın sahibi değil.");
      return { teacherId: room.teacher_id || null };
    }
    if (action === "claim") {
      requireValue(room.owner === hash, 403, "Bu cihaz bu sınıfın sahibi değil.");
      requireValue(TEACHER_ID.test(teacherId || ""), 403, "Etkin öğretmen hesabı gerekli.");
      requireValue(!room.teacher_id || room.teacher_id === teacherId, 409, "Sınıf başka bir öğretmen hesabına bağlı.");
      if (!room.teacher_id) this.sql.exec("UPDATE class SET teacher_id=? WHERE id=1 AND teacher_id IS NULL", teacherId);
      return { claimed: true, title: room.title };
    }
    if (room.owner === hash) {
      requireValue(TEACHER_ID.test(teacherId || "") && room.teacher_id === teacherId, 403, "Bu sınıfı yönetmek için etkin öğretmen hesabına bağla.");
      return this.teacherAction(action, data, room, now);
    }
    const member = this.one("SELECT * FROM members WHERE credential=?", hash);
    requireValue(member, 403, "Bu cihazın sınıfa erişimi yok.");
    if (action === "overview") return this.overview(room, false, member);
    if (action === "leave") {
      this.sql.exec("UPDATE members SET active=0,recovery=NULL,recover_until=NULL WHERE id=?", member.id);
      this.sql.exec("UPDATE recipients SET departed=? WHERE member=? AND submitted IS NULL AND departed IS NULL AND work IN (SELECT id FROM work WHERE due>?)", now, member.id, now);
      return { left: true };
    }
    requireValue(["open","submit"].includes(action), 403, "Bu işlem için öğretmen yetkisi gerekli.");
    return this.studentWork(action, data, member, now);
  }
  join(room, data, hash) {
    const name = stringField(data.name, 80, "Ad soyad");
    const number = stringField(data.number, 16, "Okul numarası");
    requireValue(/^\d{1,16}$/.test(number), 400, "Okul numarasını rakamla yazın.");
    requireValue(room.owner !== hash, 409, "Öğretmen ve öğrenci erişimleri ayrıdır.");
    const existing = this.one("SELECT * FROM members WHERE credential=?", hash);
    const holder = this.one("SELECT id FROM members WHERE number=?", number);
    requireValue(!holder || holder.id === existing?.id, 409, "Bu numara kayıtlı. Cihaz değiştirdiyseniz öğretmeninizden geri alma bağlantısı isteyin.");
    if (existing) {
      requireValue(existing.number === number, 409, "Bu cihaz bu sınıfta başka bir numaraya bağlı.");
      this.sql.exec("UPDATE members SET active=1 WHERE id=?", existing.id);
      return this.overview(room, false, { ...existing, active: 1 });
    }
    const id = crypto.randomUUID();
    this.sql.exec("INSERT INTO members(id,credential,name,number,active) VALUES(?,?,?,?,1)", id, hash, name, number);
    return this.overview(room, false, { id, name, number, active: 1 });
  }
  overview(room, owner, member) {
    const info = this.publicInfo(room);
    if (owner) return { ...info, role: "teacher", invite: room.invite, expires: room.expires,
      members: this.rows("SELECT id,name,number FROM members WHERE active=1 ORDER BY length(number),number"),
      assignments: this.rows("SELECT id,title,due,closed,seen FROM work ORDER BY due DESC") };
    return { ...info, role: "student", memberId: member.id, active: !!member.active, name: member.name, number: member.number,
      assignments: this.rows("SELECT w.id,w.title,w.due,w.closed,r.started,r.submitted,r.pct FROM work w JOIN recipients r ON r.work=w.id WHERE r.member=? AND (r.submitted IS NOT NULL OR (?=1 AND r.departed IS NULL)) ORDER BY w.due", member.id, member.active) };
  }
  teacherAction(action, data, room, now) {
    if (action === "overview") return this.overview(room, true);
    if (action === "notifications") return { reports: this.rows("SELECT id,title FROM work WHERE closed=1 AND seen=0 ORDER BY due DESC") };
    if (action === "invite") {
      requireValue([0,1,7,30].includes(data.days), 400, "Davet süresi geçersiz.");
      this.sql.exec("UPDATE class SET invite=?,expires=? WHERE id=1", data.days ? randomSecret() : "", now + data.days * DAY);
      return this.overview(this.room(), true);
    }
    if (action === "recovery") {
      requireValue(this.one("SELECT id FROM members WHERE id=? AND active=1", String(data.member)), 404, "Öğrenci bulunamadı.");
      const recovery = randomSecret();
      this.sql.exec("UPDATE members SET recovery=?,recover_until=? WHERE id=?", recovery, now + 15 * 60000, data.member);
      return { recovery, member: data.member };
    }
    if (action === "publish") {
      const id = stringField(data.id, 40, "Ödev kimliği");
      requireValue(WORK_ID.test(id), 400, "Ödev kimliği geçersiz.");
      const packet = assignmentPacket(data.packet);
      if (data.minutes !== undefined) packet.minutes = data.minutes;
      if (data.followUp !== undefined) {
        const { source, skill } = data.followUp || {};
        requireValue(typeof source === "string" && WORK_ID.test(source) && source !== id &&
          typeof skill === "string" && packet.ks.length === 1 && packet.ks[0] === skill,
          400, "Takip ödevi için bir kaynak ödev ve kazanım seçin.");
        packet.followUp = { source, skill };
      }
      const body = JSON.stringify(packet);
      const old = this.one("SELECT due,packet FROM work WHERE id=?", id);
      if (old) {
        requireValue((data.minutes !== undefined || old.due === data.due) && old.packet === body, 409, "Bu ödev zaten yayımlandı.");
        return { id };
      }
      requireValue(data.due > now, 410, "Teslim süresi doldu.");
      const practice = packet.followUp;
      const recipients = practice ? this.practiceRecipients(practice, packet) : null;
      requireValue(recipients ? recipients.length > 0 : this.count() > 0, 409,
        practice ? "Takip ödevini alabilecek aktif öğrenci kalmadı." : "Sınıfta ödevi alabilecek öğrenci yok.");
      this.sql.exec("INSERT INTO work(id,title,packet,due) VALUES(?,?,?,?)", id, packet.ti, body, data.due);
      if (practice) {
        this.sql.exec("INSERT INTO follow_ups(source,skill,child) VALUES(?,?,?)", practice.source, practice.skill, id);
        for (const { member } of recipients) this.sql.exec("INSERT INTO recipients(work,member) VALUES(?,?)", id, member);
        return { id };
      }
      this.sql.exec("INSERT INTO recipients(work,member) SELECT ?,id FROM members WHERE active=1", id);
      return { id };
    }
    requireValue(action === "report", 404, "İşlem bulunamadı.");
    const work = this.one("SELECT id,title,due,closed FROM work WHERE id=?", String(data.id));
    requireValue(work, 404, "Ödev bulunamadı.");
    const rows = this.rows("SELECT m.name,m.number,r.started,r.submitted,r.departed,r.pct FROM recipients r JOIN members m ON m.id=r.member WHERE r.work=? ORDER BY length(m.number),m.number", work.id);
    if (!work.closed) return { ...work, rows };
    this.sql.exec("UPDATE work SET seen=1 WHERE id=?", work.id);
    const packet = JSON.parse(this.one("SELECT packet FROM work WHERE id=?", work.id).packet);
    return { ...work, rows, analysis: this.analyze(work.id, packet) };
  }
  submittedAnswers(id) {
    return this.rows("SELECT r.member,r.answers,m.active FROM recipients r JOIN members m ON m.id=r.member WHERE r.work=? AND r.submitted IS NOT NULL", id)
      .map(row => ({ ...row, answers: JSON.parse(row.answers) }));
  }
  practiceRecipients({ source, skill }, packet) {
    const original = this.one("SELECT closed,packet FROM work WHERE id=?", source);
    requireValue(original, 404, "Kaynak ödev bulunamadı.");
    requireValue(original.closed, 409, "Takip ödevi oluşturmak için kaynak ödevin kapanmasını bekleyin.");
    requireValue(!this.one("SELECT child FROM follow_ups WHERE source=? AND skill=?", source, skill), 409,
      "Bu kazanım için takip ödevi zaten gönderildi.");
    const sourcePacket = JSON.parse(original.packet);
    requireValue(sourcePacket.q.some(q => sourcePacket.ks[q.k] === skill), 400, "Bu kazanım kaynak ödevde bulunmuyor.");
    const used = new Set(sourcePacket.q.map(q => normalizeQuestion(q.q)));
    requireValue(packet.q.length === 2 && packet.q.every(q => {
      const question = normalizeQuestion(q.q);
      if (used.has(question) || new Set(q.o.map(normalizeQuestion)).size !== q.o.length) return false;
      used.add(question);
      return true;
    }), 400, "Takip ödevi iki yeni soru ve her soruda birbirinden farklı seçenekler içermeli.");
    return this.submittedAnswers(source).filter(row => row.active && needsPractice(sourcePacket, row.answers, skill));
  }
  analyze(id, packet) {
    const submissions = this.submittedAnswers(id);
    const links = this.rows("SELECT f.skill,w.id,w.closed,w.packet FROM follow_ups f JOIN work w ON w.id=f.child WHERE f.source=?", id);
    const questions = packet.q.map((q, index) => {
      const counts = q.o.map(() => 0);
      let blank = 0;
      for (const { answers } of submissions) {
        if (answers[index] === -1) blank++;
        else counts[answers[index]]++;
      }
      const correct = counts[q.a];
      return { skill: packet.ks[q.k], q: q.q, o: q.o, a: q.a, counts, correct, wrong: submissions.length - correct - blank, blank };
    });
    const skills = Array.from(new Set(questions.map(q => q.skill)), skill => {
      const eligible = submissions.filter(row => row.active && needsPractice(packet, row.answers, skill)).length;
      const followUp = links.find(link => link.skill === skill);
      if (!followUp) return { skill, eligible };
      const comparison = followUp.closed ? this.practiceComparison(followUp, skill, packet, submissions) : null;
      return { skill, eligible, followUp: { id: followUp.id, comparison } };
    });
    return { questions, skills };
  }
  practiceComparison(followUp, skill, original, submissions) {
    const followPacket = JSON.parse(followUp.packet);
    const followAnswers = new Map(this.submittedAnswers(followUp.id).map(row => [row.member, row.answers]));
    const indices = original.q.flatMap((q, index) => original.ks[q.k] === skill ? [index] : []);
    let students = 0, before = 0, after = 0;
    for (const { member, answers } of submissions) {
      const later = followAnswers.get(member);
      if (!later) continue;
      students++;
      for (const index of indices) before += Number(answers[index] === original.q[index].a);
      after += homework.score(followPacket, later).correct;
    }
    return students ? { students, before, beforeTotal: students * indices.length, after, afterTotal: students * followPacket.q.length } : null;
  }
  studentWork(action, data, member, now) {
    const row = this.one("SELECT w.title,w.due,w.packet,r.started,r.submitted,r.departed,r.pct,r.answers FROM recipients r JOIN work w ON w.id=r.work WHERE r.member=? AND r.work=?", member.id, String(data.id));
    requireValue(row, 404, "Bu ödev size atanmadı.");
    const packet = JSON.parse(row.packet);
    if (row.submitted !== null) {
      const result = { submitted: row.submitted, pct: row.pct, title: row.title };
      if (action === "open" && packet.fb && row.due <= now) result.review = { q: packet.q, answers: JSON.parse(row.answers) };
      return result;
    }
    requireValue(member.active && row.departed === null, 403, "Bu ödev için sınıf üyeliği sona erdi.");
    requireValue(now < row.due, 410, "Teslim süresi doldu.");
    if (action === "open") {
      this.sql.exec("UPDATE recipients SET started=COALESCE(started,?) WHERE work=? AND member=?", now, data.id, member.id);
      return { title: row.title, due: row.due, now, ...publicPacket(packet) };
    }
    requireValue(Array.isArray(data.answers) && data.answers.length === packet.q.length &&
      data.answers.every((v,i) => Number.isInteger(v) && v >= -1 && v < packet.q[i].o.length), 400, "Yanıtlar ödevle eşleşmiyor.");
    const { pct } = homework.score(packet, data.answers);
    this.sql.exec("UPDATE recipients SET started=COALESCE(started,?),submitted=?,answers=?,pct=? WHERE work=? AND member=?", now, now, JSON.stringify(data.answers), pct, data.id, member.id);
    return { submitted: now, pct, title: row.title };
  }
}
