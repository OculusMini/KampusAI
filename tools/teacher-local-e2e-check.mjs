// Run only against the local stack:
// LOCAL_ADMIN_USERNAME=... LOCAL_ADMIN_PASSWORD=... node tools/teacher-local-e2e-check.mjs
// Uses synthetic application data and deletes the synthetic record at the end.
import assert from "node:assert/strict";
import { localAdminTestCookie } from "./local-admin-test-session.mjs";

const appOrigin = process.env.LOCAL_APP_ORIGIN || "http://localhost:8765";
const server = process.env.LOCAL_SERVER_URL || "http://localhost:8787";
const admin = process.env.LOCAL_ADMIN_URL || "http://localhost:8788";
const username = process.env.LOCAL_ADMIN_USERNAME || "";
const password = process.env.LOCAL_ADMIN_PASSWORD || "";

async function postJson(url, body) {
  const response = await fetch(server + url, {
    method: "POST",
    headers: { "content-type": "application/json", Origin: appOrigin },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json().catch(() => null);
  assert.ok(response.ok, url + " returned HTTP " + response.status + ": " + (data?.error || "request failed"));
  return data;
}

async function adminPost(cookie, values) {
  const response = await fetch(admin + "/ogretmenler", {
    method: "POST",
    headers: {
      Origin: admin,
      Cookie: cookie,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(values),
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
  });
  const html = await response.text();
  assert.equal(response.status, 200, "admin action returned HTTP " + response.status);
  return html;
}

let applicationId = "";
let cookie = "";
try {
  const application = await postJson("/teacher/applications", {
    name: "Yerel Test Öğretmeni",
    institution: "Sentetik Test Okulu",
    role: "Fen Bilimleri",
    email: "teacher@example.test",
    reason: "Bu sentetik başvuru yerel öğretmen onay akışını sınamak için oluşturuldu.",
    consent: true,
    website: "",
  });
  applicationId = application.id;
  assert.match(applicationId || "", /^[a-f0-9]{24}$/);
  assert.match(application.manageSecret || "", /^[a-f0-9]{64}$/);
  const status = await postJson("/teacher/application/status", {
    id: applicationId, manageSecret: application.manageSecret,
  });
  assert.equal(status.status, "pending", "without a configured Gemini review key, the application remains for manual review");

  if (username && password) {
    const login = await fetch(admin + "/giris", {
      method: "POST",
      headers: { Origin: admin, "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username, password }),
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(login.status, 303, "local administrator login succeeds");
    cookie = (login.headers.get("set-cookie") || "").split(";")[0];
  } else cookie = localAdminTestCookie();
  assert.match(cookie, /^__Host-kampusai-admin=/, "admin session cookie was issued");

  const list = await fetch(admin + "/ogretmenler", {
    headers: { Cookie: cookie }, signal: AbortSignal.timeout(10000),
  });
  assert.equal(list.status, 200, "authenticated admin can view applications");
  const listed = await list.text();
  assert.match(listed, /teacher@example\.test/);
  assert.doesNotMatch(listed, /Yerel Test Öğretmeni|Sentetik Test Okulu/, "the admin list omits applicant identity fields");

  const detail = await adminPost(cookie, { operation: "detail", id: applicationId });
  assert.match(detail, /teacher@example\.test/);
  assert.doesNotMatch(detail, /Yerel Test Öğretmeni|Sentetik Test Okulu/, "the admin detail omits applicant identity fields");
  assert.match(detail, /yalnızca öneri/i);
  const decided = await adminPost(cookie, {
    operation: "decide", id: applicationId, status: "approved", note: "Sentetik yerel onay testi.",
  });
  assert.match(decided, /Başvuru onaylandı/);
  const activationHtml = await adminPost(cookie, { operation: "issue-activation", id: applicationId });
  const token = activationHtml.match(/id="activationLink" readonly value="([a-f0-9]{64})"/)?.[1];
  assert.ok(token, "admin receives the one-time activation code");

  const teacherPassword = "LocalSyntheticTeacher2026!";
  const activated = await postJson("/teacher/activate", { activationToken: token, password: teacherPassword });
  assert.match(activated.session || "", /^[a-f0-9]{64}$/);
  const verified = await postJson("/teacher/session", { session: activated.session });
  assert.equal(verified.active, true, "server verifies the newly activated teacher session");
  const signedIn = await postJson("/teacher/login", { email: "teacher@example.test", password: teacherPassword });
  assert.match(signedIn.session || "", /^[a-f0-9]{64}$/);

  await adminPost(cookie, { operation: "delete", id: applicationId });
  applicationId = "";
  const afterDelete = await fetch(admin + "/ogretmenler", {
    headers: { Cookie: cookie }, signal: AbortSignal.timeout(10000),
  });
  assert.equal(afterDelete.status, 200);
  assert.doesNotMatch(await afterDelete.text(), /teacher@example\.test/);
  console.log("Local teacher E2E: apply → private status → admin login/review/approval → one-time activation → server session/login → cleanup passed using synthetic data.");
} finally {
  if (cookie && applicationId) {
    await adminPost(cookie, { operation: "delete", id: applicationId }).catch(() => {});
  }
}
