// Requires the local app/Workers at 8765/8787/8788 and a local admin credential.
// Uses one synthetic application, checks real browser CORS, then deletes the record.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { localAdminTestCookie } from "./local-admin-test-session.mjs";

const app = process.env.LOCAL_APP_ORIGIN || "http://localhost:8765";
const admin = process.env.LOCAL_ADMIN_URL || "http://localhost:8788";
const username = process.env.LOCAL_ADMIN_USERNAME || "";
const password = process.env.LOCAL_ADMIN_PASSWORD || "";
const syntheticEmail = "ui-check@example.test";

let cookie = "";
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
assert.match(cookie, /^__Host-kampusai-admin=/);

async function adminPost(values) {
  return fetch(admin + "/ogretmenler", {
    method: "POST",
    headers: { Origin: admin, Cookie: cookie, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(values),
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
  });
}

async function cleanupSyntheticApplications() {
  const search = await adminPost({ operation: "search", query: syntheticEmail });
  assert.equal(search.status, 200, "admin can search synthetic test records");
  const html = await search.text();
  const tbody = html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] || "";
  const ids = [...tbody.matchAll(/<tr><th scope="row">([a-f0-9]{24})<\/th>([\s\S]*?)<\/tr>/g)]
    .filter((match) => match[2].includes(syntheticEmail))
    .map((match) => match[1]);
  for (const id of ids) {
    const deleted = await adminPost({ operation: "delete", id });
    assert.equal(deleted.status, 200, "synthetic test record cleanup succeeds");
  }
}

// Clean only a leftover record with this dedicated test email from an interrupted run.
await cleanupSyntheticApplications();
let browser;
try {
  browser = await chromium.launch({ headless: true, channel: process.env.STUDY_BROWSER || "msedge" });
  const context = await browser.newContext();
  const page = await context.newPage();
  const response = await page.goto(app + "/#/ogretmen-modu", { waitUntil: "domcontentloaded", timeout: 15000 });
  assert.equal(response?.status(), 200, "local app page responds");
  await page.locator("#startupPreload").waitFor({ state: "detached", timeout: 15000 });
  await page.waitForFunction(() => !!document.querySelector(".modal--appearance-onboarding") || localStorage.getItem("kampusai:initial-appearance-configured:v1") === "1", null, { timeout: 10000 });
  const appearanceOnboarding = page.locator(".modal--appearance-onboarding");
  if (await appearanceOnboarding.count()) {
    // Bu testin konusu tanıtım turu değil; karşılama kapanınca başlayacak turu atla.
    await page.evaluate(() => App.prefs.set("tourDone", true));
    await appearanceOnboarding.locator("[data-onboarding-apply]").click();
    await appearanceOnboarding.waitFor({ state: "detached" }); // tercih kaydı bitince ikinci adım gelir
    // Karşılama aynı pencerede ikinci adıma (gönüllü katkı) geçer; "Geç" ile kapat.
    const contributionStep = page.locator('.modal-backdrop .modal .form-actions [data-close]');
    if (await contributionStep.count()) await contributionStep.first().click();
    await page.locator(".modal-backdrop").waitFor({ state: "detached" });
  }
  await page.locator('form[data-form="apply"]').waitFor({ timeout: 15000 });
  await page.goto(app + "/#/ogretmen-basvuru", { waitUntil: "domcontentloaded" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".teacher-mode__admin-entry a").waitFor({ timeout: 10000 });
  assert.equal(await page.locator(".teacher-mode__admin-entry a").getAttribute("href"), admin + "/",
    "mobile application page links to the protected local administrator login");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), true,
    "teacher application and admin entry fit a mobile viewport");
  await page.goto(app + "/#/ogretmen-modu", { waitUntil: "domcontentloaded" });
  await page.locator('form[data-form="apply"]').waitFor({ timeout: 15000 });
  await page.locator('[data-workspace-mode]').waitFor({ state: "attached", timeout: 10000 });
  assert.deepEqual(await page.locator('[data-workspace-mode] option').evaluateAll(items => items.map(item => item.value)), ["student"],
    "teacher menu mode stays hidden before an active approved account exists");
  assert.equal(await page.locator('form[data-form="apply"] input[name="name"]:visible').count(), 0,
    "application form does not request an applicant name");
  assert.equal(await page.locator('form[data-form="apply"] input[name="institution"]:visible').count(), 0,
    "application form does not request an institution");
  await page.locator('[name="role"]').fill("Physics");
  await page.locator('form[data-form="apply"] input[type="email"]').fill(syntheticEmail);
  await page.locator('[name="experience"]').fill("I have several years of experience explaining physics concepts to learners.");
  await page.locator('[name="useCase"]').fill("I will prepare clear physics lessons and class activities with KampüsAI.");
  await page.locator('[name="reason"]').fill("Synthetic browser test.");
  await page.locator('[name="consent"]').check();
  await page.locator('form[data-form="apply"] [type="submit"]').click();
  await page.locator(".teacher-mode__message").waitFor({ timeout: 15000 });
  assert.match(await page.locator(".teacher-mode__message").innerText(), /Başvurun alındı/i,
    "browser CORS submission succeeds instead of showing Failed to fetch");

  const codes = await page.locator(".teacher-mode__access code").allTextContents();
  assert.equal(codes.length, 2, "reference and one-time access key are shown");
  const [id, manageSecret] = codes.map((value) => value.trim());
  assert.match(id, /^[a-f0-9]{24}$/);
  assert.match(manageSecret, /^[a-f0-9]{64}$/);

  await page.locator('form[data-form="status"] [name="reference"]').fill(id.toUpperCase());
  await page.locator('form[data-form="status"] [name="manageSecret"]').fill(manageSecret.toUpperCase());
  await page.locator('form[data-form="status"] [type="submit"]').click();
  await page.locator(".teacher-mode__status").waitFor({ timeout: 15000 });
  assert.match(await page.locator(".teacher-mode__status").innerText(), /İnceleme bekliyor/i);
  assert.match(await page.locator(".teacher-mode__message").innerText(), /Durum doğrulandı/i);
  await page.locator('form[data-form="status"] [name="reference"]').fill(id);
  await page.locator('form[data-form="status"] [name="manageSecret"]').fill("0".repeat(64));
  const invalidStatusResponse = page.waitForResponse(response => response.url().endsWith("/teacher/application/status"));
  await page.locator('form[data-form="status"] [type="submit"]').click();
  assert.equal((await invalidStatusResponse).status(), 404, "a wrong access key does not reveal an application");
  await page.waitForFunction(() => /güvenlik nedeniyle sonradan görüntülenemez/i.test(document.querySelector(".teacher-mode__message")?.innerText || ""));
  const invalidKeyNotice = await page.locator(".teacher-mode__message").innerText();
  assert.match(invalidKeyNotice, /güvenlik nedeniyle sonradan görüntülenemez/i, "wrong or missing access keys are explained without exposing application existence");

  const adminPage = await context.newPage();
  await adminPage.goto(admin + "/", { waitUntil: "domcontentloaded", timeout: 15000 });
  await adminPage.setViewportSize({ width: 390, height: 844 });
  let activationToken = "", activationHtml = "";
  if (username && password) {
    await adminPage.locator('form[action="/giris"]').waitFor({ timeout: 10000 });
    await adminPage.locator('[name="username"]').fill(username);
    await adminPage.locator('[name="password"]').fill(password);
    await adminPage.locator('form[action="/giris"] [type="submit"]').click();
    await adminPage.getByRole("heading", { name: "Yönetim paneli" }).waitFor({ timeout: 15000 });
    await adminPage.locator('a[href="/ogretmenler"]').click();
    await adminPage.getByRole("heading", { name: "Öğretmen başvuruları" }).waitFor({ timeout: 10000 });
    await adminPage.locator("#teacherSearch").fill(syntheticEmail);
    const searchForm = adminPage.locator("form").filter({ has: adminPage.locator('input[name="operation"][value="search"]') });
    await searchForm.locator('button[type="submit"]').click();
    const applicantRow = adminPage.locator("tbody tr").filter({ hasText: syntheticEmail });
    await applicantRow.waitFor({ timeout: 10000 });
    await applicantRow.locator('form button[type="submit"]').click();
    await adminPage.getByRole("heading", { name: "Başvuru ayrıntısı" }).waitFor({ timeout: 10000 });
    await adminPage.locator("#decision").selectOption("approved");
    await adminPage.locator("#adminNote").fill("Sentetik yerel tarayıcı onay testi.");
    const decisionForm = adminPage.locator("form").filter({ has: adminPage.locator('input[name="operation"][value="decide"]') });
    await decisionForm.locator('button[type="submit"]').click();
    await adminPage.getByText("Başvuru onaylandı", { exact: false }).waitFor({ timeout: 10000 });
    const activationForm = adminPage.locator("form").filter({ has: adminPage.locator('input[name="operation"][value="issue-activation"]') });
    await activationForm.locator('button[type="submit"]').click();
    await adminPage.locator("#activationLink").waitFor({ timeout: 10000 });
    activationToken = await adminPage.locator("#activationLink").inputValue();
    activationHtml = await adminPage.content();
  } else {
    // Keep the browser on the real protected login page; the separately signed
    // local test session drives admin decisions through the actual Worker API.
    await adminPage.locator('form[action="/giris"]').waitFor({ timeout: 10000 });
    await adminPage.getByRole("heading", { name: "Yönetim girişi" }).waitFor({ timeout: 10000 });
    const detail = await adminPost({ operation: "detail", id });
    assert.equal(detail.status, 200);
    assert.match(await detail.text(), /Başvuru ayrıntısı/);
    const decision = await adminPost({ operation: "decide", id, status: "approved", note: "Sentetik yerel tarayıcı onay testi." });
    assert.equal(decision.status, 200);
    assert.match(await decision.text(), /Başvuru onaylandı/);
    const activation = await adminPost({ operation: "issue-activation", id });
    assert.equal(activation.status, 200);
    activationHtml = await activation.text();
    activationToken = activationHtml.match(/id="activationLink" readonly value="([a-f0-9]{64})"/)?.[1] || "";
  }
  assert.match(activationToken, /^[a-f0-9]{64}$/);

  const gmailHref = activationHtml.match(/class="action-link" href="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  assert.ok(gmailHref, "activation page renders the direct Gmail link");
  await context.route("https://mail.google.com/**", route => route.fulfill({ status: 200, contentType: "text/html", body: "Gmail test page" }));
  const draftProbe = await context.newPage();
  await draftProbe.setContent('<a href="' + gmailHref.replaceAll('"', '&quot;') + '" target="_blank" rel="noopener noreferrer">Gmail taslağını aç</a>');
  const gmailTabPromise = context.waitForEvent("page");
  await draftProbe.getByRole("link", { name: "Gmail taslağını aç" }).click();
  const gmailTab = await gmailTabPromise;
  await gmailTab.waitForLoadState("domcontentloaded");
  const gmailUrl = new URL(gmailTab.url());
  assert.equal(gmailUrl.origin, "https://mail.google.com", "Gmail draft opens in the click-created tab");
  assert.equal(gmailUrl.searchParams.get("to"), syntheticEmail, "draft recipient is prefilled");
  assert.ok(gmailUrl.searchParams.get("body")?.includes(activationToken), "draft includes the current activation token");
  await gmailTab.close();

  const teacherPassword = "LocalSyntheticTeacher2026!";
  await page.locator('form[data-form="activate"] [name="activationToken"]').fill(activationToken);
  await page.locator('form[data-form="activate"] [name="password"]').fill(teacherPassword);
  await page.locator('form[data-form="activate"] [type="submit"]').click();
  await page.locator(".teacher-mode__active h2").waitFor({ timeout: 15000 });
  await page.waitForFunction(() => !!document.querySelector('[data-workspace-mode] option[value="educator"]'), { timeout: 10000 });
  await page.locator('[data-action="logout"]').click();
  await page.locator('form[data-form="login"]').waitFor({ timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector('[data-workspace-mode] option[value="educator"]'), { timeout: 10000 });
  await page.locator('form[data-form="login"] [name="email"]').fill(syntheticEmail);
  await page.locator('form[data-form="login"] [name="password"]').fill(teacherPassword);
  await page.locator('form[data-form="login"] [type="submit"]').click();
  await page.locator(".teacher-mode__active h2").waitFor({ timeout: 15000 });
  await page.goto(app + "/#/", { waitUntil: "domcontentloaded" });
  const capabilityDismiss = page.locator("[data-dismiss-ai-capability]");
  await capabilityDismiss.waitFor({ timeout: 10000 });
  await capabilityDismiss.click();
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(await page.locator("[data-ai-capability]").count(), 0, "dismissed AI capability card stays hidden on later visits");
  console.log("Browser teacher workflow: CORS application/status, admin login/search/approval/activation issue, teacher activation/session/login passed.");
} finally {
  if (browser) await browser.close();
  await cleanupSyntheticApplications();
}
