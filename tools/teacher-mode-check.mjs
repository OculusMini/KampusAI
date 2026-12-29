import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createHash, pbkdf2Sync } from "node:crypto";
import fs from "node:fs";
import { TeacherApplications, default as admin } from "../site/admin/worker.mjs";
import { teacherApplicationsPage } from "../site/admin/teacher-admin.mjs";
import aiWorker, { OnlineClassroom } from "../server/worker.js";

const db = new DatabaseSync(":memory:");
const teacherClient = fs.readFileSync("js/modules/teacher-mode.js", "utf8");
const shortcutClient = fs.readFileSync("js/modules/admin-shortcut.js", "utf8");
const teacherStyles = fs.readFileSync("css/classroom-workspace.css", "utf8");
assert.match(teacherClient, /teacherServerUrl/);
assert.match(teacherClient, /ogretmen-basvuru/);
assert.match(teacherClient, /remember \? localStorage : sessionStorage/);
assert.match(teacherClient, /Oturum açık kalsın \(30 gün\)/);
assert.match(teacherClient, /http:\/\/localhost:8787/);
assert.match(shortcutClient, /http:\/\/localhost:8788/);
assert.match(teacherStyles, /teacher-mode__grid[^\n]*auto-fit/);
assert.match(teacherStyles, /teacher-mode__form/);
const mainNav = fs.readFileSync("index.html", "utf8");
const teacherGroup = mainNav.match(/<div class="nav-group" data-group="classroom"[\s\S]*?<\/div>\s*<\/div>/)?.[0] || "";
assert.match(teacherGroup, /data-route="ogretmen-modu"/);
assert.match(teacherGroup, /data-route="sinif"/);
assert.doesNotMatch(mainNav, /data-route="degerlendirme"/, "Gerekçe Değerlendirme 1.98.8 ile kaldırıldı");
assert.match(mainNav, /data-route="ogretmen-basvuru"/);
const storage = {
  sql: { exec(query, ...args) {
    const statement = db.prepare(query);
    if (/^\s*(SELECT|PRAGMA|WITH)\b/i.test(query)) {
      const rows = statement.all(...args);
      return { toArray: () => rows, one: () => rows[0] };
    }
    const result = statement.run(...args);
    return { toArray: () => [], rowsWritten: Number(result.changes || 0), one: () => undefined };
  } },
  setAlarm: async () => {},
};
const registry = new TeacherApplications({ storage }, { TEACHER_APPLICATION_RETENTION_DAYS: "30", TEACHER_ACTIVATION_HOURS: "1" });
const binding = { idFromName: name => name, get: () => ({ fetch: (url, init) => registry.fetch(new Request(url, init)) }) };
const origin = "https://kampusai.alperenayleon-67a.workers.dev";
const headers = { Origin: origin, "Content-Type": "application/json" };
const waits = [];
const ctx = { waitUntil: promise => waits.push(promise) };
let now = Date.now();
const clock = Date.now;
Date.now = () => now;
const syntheticReview = {
  complete: true, missing: [], summary: "Başvuru açıklaması hazır görünüyor.", recommendation: "ready_for_review",
  rationale: "Alanlarda belirgin eksik görünmüyor.", uncertainty: "Bu ön inceleme öğretmen statüsünü doğrulamaz.",
};
const valid = {
  name: "Örnek Öğretmen", institution: "Örnek Okul", role: "Fen Bilimleri", email: "teacher@example.test",
  reason: "Okulda sınıf etkinliklerini yönetmek ve QR ödevlerini kullanmak istiyorum.", consent: true,
};
const post = async (path, data, extra = {}, env = { TEACHER_APPLICATIONS: binding }, context = ctx) => aiWorker.fetch(new Request("https://api.test" + path, {
  method: "POST", headers: { ...headers, ...extra }, body: JSON.stringify(data),
}), env, context);
const callStore = async (path, data) => {
  const response = await registry.fetch(new Request("https://registry.test" + path, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data),
  }));
  return { status: response.status, body: await response.json() };
};
let providerFetch = globalThis.fetch;
try {
  let providerRequest;
  globalThis.fetch = async (url, init) => {
    providerRequest = { url: String(url), init };
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(syntheticReview) }] } }] });
  };
  const submitted = await post("/teacher/applications", { ...valid, reason: "Telefon 0555 111 2233 ile bana ulaş. " + valid.reason }, {},
    { TEACHER_APPLICATIONS: binding, GEMINI_API_KEY: "synthetic-test-only" });
  assert.equal(submitted.status, 201);
  assert.equal(submitted.headers.get("access-control-allow-origin"), origin);
  const app = await submitted.json();
  assert.match(app.id, /^[a-f0-9]{24}$/);
  assert.match(app.manageSecret, /^[a-f0-9]{64}$/);
  await Promise.all(waits.splice(0));
  assert.equal(providerRequest.url.includes("synthetic-test-only"), false, "provider key is not put in the request URL");
  const sentPrompt = JSON.parse(providerRequest.init.body).contents[0].parts[0].text;
  assert(!sentPrompt.includes(valid.name));
  assert(!sentPrompt.includes(valid.email));
  assert(!sentPrompt.includes(valid.institution));
  assert(!sentPrompt.includes("0555 111 2233"));
  assert.equal((await callStore("/public/status", { id: app.id })).status, 404, "reference alone cannot read status");
  assert.equal((await callStore("/public/status", { id: app.id, manageSecret: "0".repeat(64) })).status, 404);
  assert.equal((await callStore("/public/status", { id: app.id, manageSecret: app.manageSecret })).body.status, "ai_reviewed");
  assert.equal((await callStore("/public/login", { email: valid.email, password: "Synthetic teacher password 2026" })).status, 403, "AI review alone cannot create or activate a teacher account");
  assert.equal((await callStore("/admin/issue-activation", { id: app.id })).status, 409, "AI review cannot issue an activation token");

  const malformed = await callStore("/internal/review", { id: app.id, review: { approved: true, token: "made-up" } });
  assert.equal(malformed.status, 422, "malformed AI output is rejected");
  assert.equal((await callStore("/public/status", { id: app.id, manageSecret: app.manageSecret })).body.status, "ai_reviewed");
  const originalProvider = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ candidates: [{ content: { parts: [{ text: '{"complete":true,"approved":true,"token":"teacher"}' }] } }] });
  const malformedSubmission = await post("/teacher/applications", { ...valid, email: "malformed@example.test" }, {},
    { TEACHER_APPLICATIONS: binding, GEMINI_API_KEY: "synthetic-test-only" });
  const malformedApp = await malformedSubmission.json();
  await Promise.all(waits.splice(0));
  globalThis.fetch = originalProvider;
  assert.equal((await callStore("/public/status", { id: malformedApp.id, manageSecret: malformedApp.manageSecret })).body.status, "pending", "malformed AI output remains in manual review");

  const unauthenticated = await admin.fetch(new Request("https://admin.test/ogretmenler"), { TEACHER_APPLICATIONS: binding });
  assert.equal(unauthenticated.status, 403, "admin application list requires the existing admin session");
  const deniedDecision = await admin.fetch(new Request("https://admin.test/ogretmenler", {
    method: "POST", headers: { Origin: "https://admin.test", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ operation: "decide", id: app.id, status: "approved" }),
  }), { TEACHER_APPLICATIONS: binding });
  assert.equal(deniedDecision.status, 403, "unauthenticated approval is denied");
  const deniedActivation = await admin.fetch(new Request("https://admin.test/ogretmenler", {
    method: "POST", headers: { Origin: "https://admin.test", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ operation: "issue-activation", id: app.id }),
  }), { TEACHER_APPLICATIONS: binding });
  assert.equal(deniedActivation.status, 403, "unauthenticated activation issuance is denied");
  const secret = "c".repeat(64), salt = Buffer.alloc(16, 8), username = "synthetic-admin", password = "Synthetic administrator password";
  const verifier = pbkdf2Sync(username + "\0" + password, salt, 100000, 32, "sha256").toString("hex");
  const statsBinding = { idFromName: name => name, get: () => ({ fetch: async () => Response.json({}) }) };
  const adminEnv = {
    ADMIN_LOGIN: [salt.toString("hex"), verifier, secret].join("."), ADMIN_CONNECTION_KEY: "d".repeat(64),
    LOGIN_RATE: { limit: async () => ({ success: true }) }, TEACHER_APPLICATIONS: binding,
    KOTA: statsBinding, CONTRIBUTIONS: statsBinding,
    SITE_RELEASE: { fetch: async () => Response.json({ app: "kampusai", version: "1.96.0", files: [] }) },
  };
  const adminOrigin = "https://admin.test";
  const login = await admin.fetch(new Request(adminOrigin + "/giris", {
    method: "POST", headers: { Origin: adminOrigin, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ username, password }),
  }), adminEnv);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const panel = await admin.fetch(new Request(adminOrigin + "/ogretmenler", {
    method: "POST", headers: { Cookie: cookie, Origin: adminOrigin, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ operation: "detail", id: app.id }),
  }), adminEnv);
  assert.equal(panel.status, 200);
  const panelHtml = await panel.text();
  assert(!panelHtml.includes(valid.name), "the management view avoids displaying applicant names");
  assert(!panelHtml.includes(valid.institution), "the management view avoids displaying institution details");
  assert(panelHtml.includes(valid.role) && panelHtml.includes(valid.email));
  assert(panelHtml.includes(syntheticReview.summary));
  assert.match(panelHtml, /yalnızca öneri/i);
  const stats = await admin.fetch(new Request(adminOrigin + "/veri", { headers: { Cookie: cookie } }), adminEnv);
  const statsText = await stats.text();
  assert(!statsText.includes(valid.email) && !statsText.includes(valid.name), "application PII is absent from general statistics");

  const approve = await callStore("/admin/decide", { id: app.id, status: "approved", note: "Sentetik yönetici kararı." });
  assert.equal(approve.status, 200);
  assert.equal((await callStore("/public/status", { id: app.id, manageSecret: app.manageSecret })).body.status, "approved");
  let mailCalls = 0;
  globalThis.fetch = async url => {
    mailCalls++;
    return String(url).includes("oauth2.googleapis.com") ? Response.json({ access_token: "synthetic-access" }) : Response.json({ id: "synthetic-message" });
  };
  const issueResponse = await admin.fetch(new Request(adminOrigin + "/ogretmenler", {
    method: "POST", headers: { Cookie: cookie, Origin: adminOrigin, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ operation: "issue-activation", id: app.id }),
  }), adminEnv);
  const issueHtml = await issueResponse.text();
  assert.equal(issueResponse.status, 200);
  assert.equal(mailCalls, 0, "issuing an activation code does not send email automatically");
  assert.match(issueHtml, /Gmail taslağını aç/);
  assert.match(issueHtml, /target="_blank" rel="noopener noreferrer"/);
  assert.match(issueHtml, /Başvuru açıklaması/);
  const browserDraftHref = issueHtml.match(/class="action-link" href="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  assert.ok(browserDraftHref, "Gmail draft is opened by a direct user-clickable link");
  const browserDraftUrl = new URL(browserDraftHref);
  assert.equal(browserDraftUrl.origin, "https://mail.google.com");
  assert.equal(browserDraftUrl.searchParams.get("to"), valid.email);
  const issuedToken = browserDraftUrl.searchParams.get("body").match(/[a-f0-9]{64}/)?.[0];
  assert.ok(issuedToken, "direct Gmail link includes the current one-time code");
  assert.equal((await callStore("/admin/verify-activation", { id: app.id, token: "f".repeat(64) })).status, 409,
    "only the current code can be sent");
  const sendResponse = await admin.fetch(new Request(adminOrigin + "/ogretmenler", {
    method: "POST", headers: { Cookie: cookie, Origin: adminOrigin, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ operation: "open-mail-draft", id: app.id, token: issuedToken }),
  }), adminEnv);
  const draftUrl = new URL(sendResponse.headers.get("Location"));
  globalThis.fetch = providerFetch;
  assert.equal(sendResponse.status, 303);
  assert.equal(mailCalls, 0, "opening a Gmail draft does not send an email or call the Gmail API");
  assert.equal(draftUrl.origin, "https://mail.google.com");
  assert.equal(draftUrl.searchParams.get("to"), valid.email);
  assert.equal(draftUrl.searchParams.get("su"), "KampüsAI öğretmen hesabı aktivasyon kodu");
  assert.ok(draftUrl.searchParams.get("body").includes(issuedToken), "Gmail draft contains the current one-time code");
  assert.ok(draftUrl.searchParams.get("body").includes("1 saat"), "Gmail draft explains code validity");
  assert.equal(sendResponse.headers.get("referrer-policy"), "no-referrer");
  assert.match(sendResponse.headers.get("content-security-policy"), /form-action 'self' https:\/\/mail\.google\.com/);
  const issued = { status: 200, body: { token: issuedToken } };
  assert.match(issued.body.token, /^[a-f0-9]{64}$/);
  const storedHash = db.prepare("SELECT activation_hash FROM applications WHERE id=?").get(app.id).activation_hash;
  assert.equal(storedHash, createHash("sha256").update(issued.body.token).digest("hex"));
  assert.notEqual(storedHash, issued.body.token, "activation token is stored as a hash");
  assert.equal((await callStore("/admin/revoke-activation", { id: app.id, token: "f".repeat(64) })).status, 409,
    "a non-current token cannot revoke activation");
  assert.equal((await callStore("/admin/revoke-activation", { id: app.id, token: issued.body.token })).status, 200,
    "current activation is revoked after a delivery failure");
  assert.equal((await callStore("/public/activate", { activationToken: issued.body.token, password: "Synthetic teacher password 2026" })).status, 410,
    "a token revoked after failed delivery cannot be used");
  const activeIssue = await callStore("/admin/issue-activation", { id: app.id });
  assert.equal(activeIssue.status, 200);
  const activationHtml = teacherApplicationsPage({
    selected: { id: app.id, status: "activation_issued", name: valid.name, institution: valid.institution,
      role: valid.role, email: valid.email, reason: valid.reason, createdAt: now, activationExpires: new Date(now + 3600000).toISOString() },
    activationLink: activeIssue.body.token, showActivationCode: true,
  });
  assert.match(activationHtml, new RegExp(activeIssue.body.token));
  assert.match(activationHtml, /Yerel test kodu/);
  assert.doesNotMatch(activationHtml, /kampusai\.alperenayleon-67a\.workers\.dev/);

  now += 60 * 60 * 1000 + 1;
  const expired = await callStore("/public/activate", { activationToken: activeIssue.body.token, password: "Synthetic teacher password 2026" });
  assert.equal(expired.status, 410, "expired activation is rejected");
  const renewed = await callStore("/admin/issue-activation", { id: app.id });
  assert.equal(renewed.status, 200, "expired, unused activation can be replaced by an admin");
  const activated = await callStore("/public/activate", { activationToken: renewed.body.token, password: "Synthetic teacher password 2026" });
  assert.equal(activated.status, 201);
  const repeated = await callStore("/public/activate", { activationToken: renewed.body.token, password: "Synthetic teacher password 2026" });
  assert.equal(repeated.status, 410, "activation code is single-use");
  assert.equal((await callStore("/internal/verify-session", { session: activated.body.session })).body.active, true);
  assert.equal((await callStore("/public/login", { email: valid.email, password: "wrong password" })).status, 403);
  const signedIn = await callStore("/public/login", { email: valid.email, password: "Synthetic teacher password 2026" });
  assert.equal(signedIn.status, 200);
  assert.equal(Date.parse(signedIn.body.expiresAt) - now, 4 * 60 * 60 * 1000, "default teacher login expires after four hours");
  const remembered = await callStore("/public/login", { email: valid.email, password: "Synthetic teacher password 2026", remember: true });
  assert.equal(remembered.status, 200);
  assert.equal(Date.parse(remembered.body.expiresAt) - now, 30 * 24 * 60 * 60 * 1000, "remembered teacher login expires after thirty days");
  const classDb = new DatabaseSync(":memory:");
  let alarm = null;
  const classStorage = {
    sql: { exec(query, ...args) {
      const statement = classDb.prepare(query);
      if (/^\s*(SELECT|PRAGMA|WITH)\b/i.test(query)) {
        const rows = statement.all(...args);
        return { toArray: () => rows, one: () => rows[0] };
      }
      const result = statement.run(...args);
      return { toArray: () => [], rowsWritten: Number(result.changes || 0), one: () => undefined };
    } },
    transactionSync(fn) { classDb.exec("BEGIN"); try { const value = fn(); classDb.exec("COMMIT"); return value; } catch (error) { classDb.exec("ROLLBACK"); throw error; } },
    getAlarm: async () => alarm, setAlarm: async value => { alarm = value; },
  };
  const classObject = new OnlineClassroom({ storage: classStorage });
  const classEnv = { TEACHER_APPLICATIONS: binding, CLASSES: { idFromName: name => name, get: () => classObject } };
  const roomId = "b".repeat(32), ownerKey = "1".repeat(64), studentKey = "2".repeat(64);
  const classCall = async (action, data, key, session = "") => {
    const response = await aiWorker.fetch(new Request("https://api.test/classes/" + roomId + "/" + action, {
      method: "POST", headers: { ...headers, Authorization: "Bearer " + key, ...(session ? { "X-KampusAI-Teacher-Session": session } : {}) },
      body: JSON.stringify(data),
    }), classEnv, ctx);
    return { status: response.status, body: await response.json() };
  };
  assert.equal((await classCall("create", { title: "Sentetik sınıf", teacher: "Örnek" }, ownerKey, signedIn.body.session)).status, 200);
  const invitation = classObject.room().invite;
  assert.equal((await classCall("join", { invite: invitation, name: "Sentetik öğrenci", number: "007" }, studentKey)).status, 200);
  assert.equal((await classCall("overview", {}, ownerKey)).status, 403, "a class-owner key alone no longer authorizes teacher API access");
  assert.equal((await classCall("overview", {}, studentKey, signedIn.body.session)).body.role, "student", "student key stays a student even with a teacher session header");
  assert.equal((await classCall("claim", {}, studentKey, signedIn.body.session)).status, 403, "a student identity cannot claim teacher ownership");
  assert.equal((await classCall("overview", {}, ownerKey, signedIn.body.session)).body.role, "teacher");
  const suspended = await callStore("/admin/suspend", { id: app.id, note: "Sentetik askıya alma." });
  assert.equal(suspended.status, 200);
  assert.equal((await callStore("/internal/verify-session", { session: signedIn.body.session })).body.active, false);
  assert.equal((await callStore("/public/login", { email: valid.email, password: "Synthetic teacher password 2026" })).status, 403);
  assert.equal((await classCall("overview", {}, ownerKey, signedIn.body.session)).status, 403, "suspended teacher is blocked on every subsequent class API call");
  assert.equal((await classCall("overview", {}, studentKey)).body.role, "student", "suspending a teacher does not log out classroom students");
  classDb.close();

  const evilOrigin = await post("/teacher/applications", { ...valid, consent: true }, { Origin: "https://evil.test" });
  assert.equal(evilOrigin.status, 403, "unlisted origin is denied");
  const missingOrigin = await post("/teacher/applications", { ...valid, consent: true }, { Origin: "null" });
  assert.equal(missingOrigin.status, 403, "opaque/file origin is denied for teacher application data");
  const tooLarge = await post("/teacher/applications", { ...valid, reason: "x".repeat(9000), consent: true });
  assert.equal(tooLarge.status, 413, "oversized application body is rejected");
  const privateRoute = await aiWorker.fetch(new Request("https://api.test/teacher/admin/list", { method: "POST", headers, body: "{}" }), { TEACHER_APPLICATIONS: binding }, ctx);
  assert.equal(privateRoute.status, 404, "public API exposes no admin listing route");
  const honeypot = await post("/teacher/applications", { ...valid, website: "bot", consent: true });
  assert.equal(honeypot.status, 202, "honeypot submissions do not create records");
  for (let i = 0; i < 5; i++) assert.equal((await post("/teacher/applications", { ...valid, email: `limit${i}@example.test` }, { "CF-Connecting-IP": "rate-test-ip" })).status, 201);
  assert.equal((await post("/teacher/applications", { ...valid, email: "limited@example.test" }, { "CF-Connecting-IP": "rate-test-ip" })).status, 429, "IP rate limit blocks repeated applications");
  const missingConsent = await post("/teacher/applications", { ...valid, consent: false });
  assert.equal(missingConsent.status, 400);
  const invalidEmail = await post("/teacher/applications", { ...valid, email: "not-an-email" });
  assert.equal(invalidEmail.status, 400, "invalid application fields are rejected");
  now += 31 * 86400000;
  await callStore("/admin/list", {});
  const retained = await callStore("/admin/get", { id: app.id });
  assert.equal(retained.status, 200, "teacher account record remains manageable after application retention");
  assert.equal(retained.body.reason, "", "application text is cleared after configured retention for an active/suspended account");
  assert.equal(retained.body.aiReview, null);

  console.log("Teacher applications: origin/CSRF, size/rate/honeypot, own-reference access, AI redaction/schema, admin session, stats isolation, approval, hashed single-use expiry, login and suspension passed with synthetic data.");
} finally {
  Date.now = clock;
  globalThis.fetch = providerFetch;
  db.close();
}
