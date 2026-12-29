import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { context, page } = await h.device("", { showTrainingIntro: true });
  await page.setViewportSize({ width: 390, height: 844 });
  const posts = [], items = [];
  await context.route("**/egitim-katkilari**", async route => {
    const request = route.request();
    if (request.method() === "POST") {
      const entry = request.postDataJSON();
      posts.push(entry);
      items.push({ id: entry.id, text: entry.text, status: "pending" });
    }
    if (request.method() === "DELETE") {
      const index = items.findIndex(item => request.url().endsWith(item.id));
      if (index !== -1) items.splice(index, 1);
    }
    await route.fulfill({ json: request.method() === "GET" ? { items } : { ok: true } });
  });

  const intro = page.getByRole("dialog", { name: "KampüsAI ile öğren" });
  const optIn = page.getByLabel("Sorularımla katkıda bulun");
  const photos = page.getByLabel("Soru fotoğraflarımı da paylaş");
  await intro.waitFor();
  assert.equal(await optIn.isChecked(), false);
  assert.equal(await photos.isDisabled(), true);
  await page.evaluate(() => App.trainingContributions.capture({ text: "İzin verilmeden yazılan soru" }));
  assert.equal(posts.length, 0);
  await optIn.check();
  await intro.getByRole("button", { name: "Devam et" }).click();
  await intro.waitFor({ state: "hidden" });

  await navigate(page, "sohbet");
  const received = page.waitForResponse(r => r.url().includes("/egitim-katkilari") && r.request().method() === "POST");
  await page.locator("#composerInput").fill("72 km/sa kaç m/s eder?");
  await page.locator("#composer").evaluate(form => form.requestSubmit());
  const chatPost = (await received).request().postDataJSON();
  assert.equal(chatPost.text, "72 km/sa kaç m/s eder?");
  assert.equal(chatPost.consent, "2026-11-16-auto-v2");
  assert.equal(chatPost.history, undefined);
  assert.equal(await page.locator('[data-act="contribute"]').count(), 0);

  await page.waitForFunction(() => !App.modules.assistant.isBusy());
  await page.evaluate(() => App.modules.assistant.startWith("Hazır istem: önceki denememin özel sonuçları"));
  await page.getByText("Hazır istem: önceki denememin özel sonuçları", { exact: true }).waitFor();
  assert.equal(posts.length, 1);
  
  function examplePhoto() {
    const canvas = document.createElement("canvas");
    canvas.width = 1050;
    canvas.height = 350;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = "#111";
    pen.font = "35px Arial";
    [
      "Ad Soyad: Test Kutusu",
      "Okul: Deneme Anadolu Lisesi",
      "T.C. No: 12345678901",
      "Bir cismin ivmesi nasıl hesaplanır?",
    ].forEach((line, index) => pen.fillText(line, 38, 75 + index * 70));
    return canvas.toDataURL("image/png");
  }
  const original = await page.evaluate(examplePhoto);
  await page.evaluate(image => App.trainingContributions.capture({ image }), original);
  await page.evaluate(() => App.trainingContributions.capture({ text: "test@kampus.invalid" }));
  const lesson = page.waitForResponse(r => r.url().includes("/egitim-katkilari") && r.request().method() === "POST");
  await page.evaluate(() => App.trainingContributions.capture({ text: "Düzgün çembersel hareketi açıkla.", kind: "lesson", grade: 12, subject: "Fizik" }));
  assert.equal((await lesson).request().postDataJSON().kind, "lesson");
  assert.equal(posts.length, 2);

  const maskedText = page.waitForResponse(r => r.url().includes("/egitim-katkilari") && r.request().method() === "POST");
  await page.evaluate(() => App.trainingContributions.capture({
    text: "Adı Soyadı: Test Kutusu\nOkul Adı: Deneme Anadolu Lisesi\nT.C. No: 12345678901\nSoru: 12 - 4 kaçtır?",
  }));
  assert.equal((await maskedText).request().postDataJSON().text,
    "Adı Soyadı: *****\nOkul Adı: *****\nT.C. No: *****\nSoru: 12 - 4 kaçtır?");

  await page.evaluate(() => App.modules.aiSettings.open());
  await page.locator(".ais-dialog summary").filter({ hasText: "Geri bildirim ve eğitim katkıları" }).click();
  assert.equal(await optIn.isChecked(), true);
  assert.equal(await photos.isChecked(), false);
  await photos.check();
  const photo = page.waitForResponse(r => r.url().includes("/egitim-katkilari") && r.request().method() === "POST", {timeout: 60000});
  await page.evaluate(image => App.trainingContributions.capture({ image }), original);
  const sent = (await photo).request().postDataJSON();
  assert.match(sent.image, /^data:image\/jpeg;base64,/);
  const maskedImage = await page.evaluate(async uri => {
    const image = new Image();
    image.src = uri;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const hasMasks = [62, 132, 202].every(y => ctx.getImageData(60, y, 1, 1).data[0] < 55);
    const {text} = await App.soruAsistani.recognize(App.soruAsistani.prepare(image));
    return {hasMasks, text};
  }, sent.image);
  assert(maskedImage.hasMasks, "Personal fields must be covered in the JPEG sent to the server");
  assert.match(maskedImage.text, /ivmesi/i);
  assert.doesNotMatch(maskedImage.text, /Test Kutusu|Anadolu Lisesi|12345678901/i);

  const fallback = page.waitForResponse(r => r.url().includes("/egitim-katkilari") && r.request().method() === "POST");
  await page.evaluate(() => {
    const blank = document.createElement("canvas");
    return App.trainingContributions.capture({text: "Metin olarak okunacak örnek soru", image: blank.toDataURL("image/png")});
  });
  const fallbackItem = (await fallback).request().postDataJSON();
  assert.equal(fallbackItem.kind, "text");
  assert.equal(fallbackItem.image, undefined);

  const legacy = page.waitForResponse(r => r.url().includes("/egitim-katkilari") && r.request().method() === "POST");
  await page.evaluate(async () => {
    const grant = JSON.parse(localStorage.getItem("kampusai-training-permission")).id;
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("kampusai-training-outbox", 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction("questions", "readwrite");
        const id = crypto.randomUUID();
        tx.objectStore("questions").put({id, grant, typed: true, data: {id, kind: "text", text: "Soyadı: Örneksoy\nEski çevrimdışı soru."}});
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } finally { db.close(); }
    window.dispatchEvent(new Event("online"));
  });
  assert.equal((await legacy).request().postDataJSON().text, "Soyadı: *****\nEski çevrimdışı soru.");
  await optIn.uncheck();
  await page.evaluate(() => App.trainingContributions.capture({ text: "İzin kapatıldıktan sonra" }));
  await page.keyboard.press("Escape");
  await navigate(page, "katkilarim");
  assert.equal(await page.getByText("İnceleme bekliyor").count(), 6);
  await page.getByRole("button", { name: "Sil", exact: true }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Sil", exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll("[data-delete-contribution]").length === 5);
  await page.reload();
  await page.waitForFunction(() => document.querySelectorAll("[data-delete-contribution]").length === 5);
  assert.equal(await intro.count(), 0);
  assert.equal(posts.length, 6);
  assert.deepEqual(h.errors, []);
  console.log("Consent, text redaction, OCR redaction before photo upload, unreadable-image fallback, offline queue migration, and deletion passed.");
} finally {
  await h.close();
}
