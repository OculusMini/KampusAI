import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("konular/9/edebiyat/u1/k1");
  await page.locator(".lesson-main").waitFor();
  await page.evaluate(() => App.startup?.dismiss());
  const coverage = await page.evaluate(async () => {
    await App.content.ensureAll();
    for (const grade of [9, 10, 11, 12]) await App.utils.loadScript("js/data/textbook-" + grade + ".js");
    const counts = {};
    const missing = [];
    const assets = new Set();
    for (const grade of App.data.curriculum.grades) {
      for (const subject of App.curriculumView.lessonSubjects(grade)) {
        for (const unit of subject.units) for (const outcome of unit.outcomes) {
          if (!outcome.content) continue;
          const key = [grade.id, subject.id, unit.id, outcome.id].join("/");
          const book = App.data["textbook" + grade.id];
          const topic = book?.topics[key];
          const visual = App.lessonVisuals.describe(key, outcome, subject.id, topic ? { book, topic } : null);
          // Görseli olmayan konuda yerine örnek soru konmaz; alan boş kalır.
          if (!visual) { missing.push(key); continue; }
          counts[visual.kind] = (counts[visual.kind] || 0) + 1;
          for (const match of visual.html.matchAll(/<img src="([^"]+)"/g)) assets.add(match[1]);
        }
      }
    }
    return { counts, missing, assets: [...assets] };
  });
  assert(Object.values(coverage.counts).reduce((a,b) => a+b, 0) + coverage.missing.length >= 868);
  assert.deepEqual(Object.keys(coverage.counts).sort(), ["archive", "model", "textbook"], "Example questions are never used as a lesson visual");
  assert(coverage.counts.textbook >= 200);
  assert(coverage.counts.archive >= 4);
  const missingAssets = await page.evaluate(async files => {
    const bad = [];
    for (let i = 0; i < files.length; i += 16) {
      await Promise.all(files.slice(i, i + 16).map(async file => {
        const response = await fetch(file, { method: "HEAD" });
        if (!response.ok) bad.push(file);
      }));
    }
    return bad;
  }, coverage.assets);
  assert.deepEqual(missingAssets, []);

  await page.setViewportSize({ width: 390, height: 844 });
  await navigate(page, "konular/9/cografya/u2/k5");
  const comparison = page.locator('[data-lesson-visual="archive"]');
  assert.equal(await comparison.locator("img").count(), 2);
  await comparison.locator(".lv-image").first().click();
  await page.locator(".lv-enlarged img").evaluate(img => img.decode());
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".lv-enlarged").count(), 0);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
  await navigate(page, "konular/9/matematik/t1/k2");
  // Konu sayfasında örnek soru ya da çözüm bölümü yok; anlatım, özet ve pekiştirme durur.
  assert.equal(await page.locator(".lesson-main :is(.example,.lv-example)").count(), 0);
  const lessonText = await page.locator(".lesson-main").innerText();
  assert(!/Örnek Sorular|Çözümü incele|Kontrol ederek öğren|Bir örneği incele/.test(lessonText));
  assert.equal(await page.locator(".lesson__section--summary, .lesson__section--reading, .practice-hub").count(), 3);
  assert.deepEqual(await page.evaluate(() => App.learnmap.allOutcomes().filter(row =>
    /### Kontrol ederek öğren|\*\*Çözüm yolu:/.test(App.L(row.outcome.content?.anlatim || ""))).map(row => row.key)), []);
  await navigate(page, "konular/10/matematik/t4/k1");
  const graph = page.locator('[data-lesson-visual="model"] .lv-interval');
  assert.equal(await graph.locator("circle").count(), 3);
  assert.match(await graph.textContent(), /\(-2, 0\).*\(0, -4\).*\(2, 0\)/);
  const topics = await page.evaluate(() => ["biyoloji", "fizik", "kimya", "matematik"].map(subject => {
    const topic = App.learnmap.allOutcomes().find(row => row.subject.id === subject &&
      (row.outcome.content || row.outcome.curatedContent));
    return topic?.key;
  }));
  assert(topics.every(Boolean));

  for (const key of topics) {
    await navigate(page, "konular/" + key);
    assert.equal(await page.locator(".lesson-main :is(.gv-section,.gv-fig,.textbook-figure,.hm-topic,.lesson__body img)").count(), 0, key);
    assert(await page.locator(".lesson-main [data-read-scope]").count(), key);
  }

  // Imported HTML lessons can contain their own images. Keep the formatted text.
  const key = "9/edebiyat/u1/k1";
  await page.evaluate(async key => {
    await App.content.ensure(key.split("/").slice(0, 2).join("/"));
    const outcome = App.learnmap.allOutcomes().find(row => row.key === key).outcome;
    outcome.content = {
      ...outcome.content,
      anlatim: '<p><strong>Metin korundu.</strong></p><figure><img src="assets/lesson-figures/placeholder.webp"><figcaption>Şekil</figcaption></figure>'
    };
  }, key);
  await navigate(page, "konular/" + key);
  assert.match(await page.locator(".lesson-main .lesson__section--reading").innerText(), /Metin korundu/);
  assert.equal(await page.locator(".lesson__body :is(figure:not(.ld-fig),img)").count(), 0);
  assert.deepEqual(h.errors, []);
  console.log(JSON.stringify({ kinds: coverage.counts, uniqueFiles: coverage.assets.length }));
  console.log("Lesson visuals, source images, enlargement, no example questions, mobile layout and imported text passed.");
} finally {
  await h.close();
}
