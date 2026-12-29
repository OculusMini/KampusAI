import assert from "node:assert/strict";
import { navigate, uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  const { page } = await h.device("konular/9");
  for (const grade of ["9", "10", "11", "12"]) {
    if (grade !== "9") await navigate(page, "konular/" + grade);
    assert.ok(await page.locator(".subj-tile.subj-matematik").count());
    assert.equal(await page.locator(".subj-tile:is(.subj-gorsel,.subj-muzik,.subj-almanca,.subj-saglik,.subj-beden)").count(), 0);
  }
  const coverage = await page.evaluate(async () => {
    await App.lazy.load(["lessonFigures"]);
    await App.content.ensureAll();
    return App.gorsel.kapsam();
  });
  console.log(JSON.stringify(coverage));
  assert.ok(coverage.toplam > 600);
  assert.deepEqual(coverage.hicbiri, []);
  assert.ok(coverage.diyagram > 100);
  assert.equal(coverage.okuma, coverage.toplam);
  assert.deepEqual(coverage.metinYok, []);
  const route = "konular/9/kimya/u1/k3";
  await navigate(page, route);
  assert.equal(await page.locator(".lesson-main :is(.gv-section,.gv-fig,.textbook-figure)").count(), 0);
  assert.ok(await page.locator(".lesson-main [data-read-scope]").count());
  assert.deepEqual(h.errors, []);
} finally {
  await h.close();
}
