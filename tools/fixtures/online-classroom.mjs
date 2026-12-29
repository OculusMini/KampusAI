import { DatabaseSync } from "node:sqlite";
import { OnlineClassroom, default as worker } from "../../server/worker.js";

// Real Worker routing and SQL, with isolated SQLite databases and a controllable alarm clock.
export function classroomFixture() {
  const rooms = new Map();
  const teacherSession = "9".repeat(64), teacherId = "a".repeat(32);
  const env = { CLASSES: { idFromName: name => name, get(name) {
    if (rooms.has(name)) return rooms.get(name).object;
    const db = new DatabaseSync(":memory:");
    let nextAlarm = null;
    const storage = {
      sql: { exec(query, ...args) {
        const rows = db.prepare(query).all(...args);
        return { toArray: () => rows, one: () => rows[0] };
      } },
      transactionSync(fn) {
        db.exec("BEGIN");
        try { const value = fn(); db.exec("COMMIT"); return value; }
        catch (err) { db.exec("ROLLBACK"); throw err; }
      },
      getAlarm: async () => nextAlarm, setAlarm: async time => { nextAlarm = time; }
    };
    const object = new OnlineClassroom({storage});
    rooms.set(name,{ object, db, alarm: () => nextAlarm });
    return object;
  } }, TEACHER_APPLICATIONS: { idFromName: name => name, get() { return { fetch: async (url, init) => {
    const body = await new Request(url, init).json();
    return Response.json(body.session === teacherSession ? { active: true, teacherId } : { active: false });
  } }; } } };
  const fetch = req => worker.fetch(req, env, {waitUntil(){}});
  async function call(room, action, data={}, token="", session=teacherSession) {
    const res = await fetch(new Request("https://example.invalid/classes/" + room + "/" + action, { method:"POST",
      headers: { "Content-Type":"application/json", ...(token ? {Authorization:"Bearer " + token}: {}), ...(session ? {"X-KampusAI-Teacher-Session":session}: {}) }, body:JSON.stringify(data) }));
    return { status:res.status, body:await res.json() };
  }
  return { fetch, call, rooms, teacherSession, teacherId, close: () => { for (const {db} of rooms.values()) db.close(); } };
}
