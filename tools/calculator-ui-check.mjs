import assert from "node:assert/strict";
import { uiHarness } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  for (const width of [1280, 390]) {
    const mobile = width === 390;
    const { page } = await h.device("hesap", {
      context: { viewport: { width, height: 850 }, isMobile: mobile, hasTouch: mobile }
    });
    const expression = page.locator("#cExpr");
    const result = page.locator("#cRes");
    const key = label => page.locator('.calc-key[data-k="' + label + '"]');
    await expression.waitFor();

    async function calculate(input, expected, keys) {
      if (keys) {
        await key("C").click();
        for (const label of keys) await key(label).click();
      } else await expression.fill(input);
      assert.equal(await expression.inputValue(), input);
      await key("=").click();
      const text = await result.innerText();
      if (expected instanceof RegExp) assert.match(text, expected, width + "px · " + input);
      else assert.equal(text, expected, width + "px · " + input);
    }

    await calculate("(2,5)+1", "= 7/2 (≈ 3.5)", ["(", "2", ",", "5", ")", "+", "1"]);
    await calculate("sqrt(2,25)", "= 3/2 (≈ 1.5)", ["sqrt(", "2", ",", "2", "5", ")"]);
    await calculate("sqrt(2.25)", "= 3/2 (≈ 1.5)");
    await calculate("comb(5,2)", "= 10");
    await calculate("perm(5,2)", "= 20");
    await calculate("log(8,2)", "= 3");
    await calculate("1,25e+3", "= 1250");
    await calculate("2.5e-1*4", "= 1");
    await calculate("comb(5,2,1)", /^Hata: comb 2 argüman bekler/);
    await calculate("sqrt(2, 25)", /^Hata: sqrt 1 argüman bekler.*Ondalık virgülü/);
    await calculate("sqrt(2,25,1)", /^Hata: sqrt 1 argüman bekler/);
    await calculate("sqrt(2,)", /^Hata: sqrt için virgülden sonra argüman eksik/);
    await calculate("(2, 5)+1", /^Hata: parantez içinde tek ifade gerekir/);
    await calculate("(3,0)!", "= 6");
    assert.equal(await result.getAttribute("class"), "calc-result");
    assert.equal(await page.locator(".calc-hist__row").count(), 9, "Errors do not enter calculation history");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), true);
    console.log(width + "px: keypad, decimal notation, scientific notation and argument errors passed.");

    await page.locator('[data-tab="eq"]').click();
    const fields = ["l1a", "l1b", "l1c", "l2a", "l2b", "l2c"].map(id => page.locator("#" + id));
    const systemResult = page.locator("#lOut");
    const systems = [
      { label: "contradiction and identity", inputs: [0, 0, 1, 0, 0, 0], answer: "Çözüm yok", reason: /0 = 1 çelişkisi/ },
      { label: "contradiction in second row", inputs: [1, 1, 3, 0, 0, -2], answer: "Çözüm yok", reason: /0 = -2 çelişkisi/ },
      { label: "one constraint in first row", inputs: [1, -2, 3, 0, 0, 0], answer: "Sonsuz çözüm", reason: /0 = 0 özdeşliğidir.*Tek kısıt/ },
      { label: "one constraint in second row", inputs: [0, 0, 0, 0, 3, 6], answer: "Sonsuz çözüm", reason: /0 = 0 özdeşliğidir.*Tek kısıt/ },
      { label: "two identities", inputs: [0, 0, 0, 0, 0, 0], answer: "Sonsuz çözüm", reason: /İki denklem de 0 = 0.*Her \(x, y\) çifti/ },
      { label: "parallel lines", inputs: [1, 1, 3, 2, 2, 8], answer: "Çözüm yok", reason: /farklı paralel doğruları/ },
      { label: "coincident lines", inputs: [1, 1, 3, 2, 2, 6], answer: "Sonsuz çözüm", reason: /aynı doğruyu/ },
      { label: "unique intersection", inputs: [1, 1, 3, 1, -1, 1], answer: "Tek çözüm · (x, y) = (2, 1)", reason: /tek noktada kesişir/ },
      { label: "axis-aligned lines", inputs: [0, 2, 4, 3, 0, 9], answer: "Tek çözüm · (x, y) = (3, 2)", reason: /tek noktada kesişir/ }
    ];
    for (const { label, inputs, answer, reason } of systems) {
      for (const [i, value] of inputs.entries()) await fields[i].fill(String(value));
      assert.equal(await systemResult.locator("strong").innerText(), answer, width + "px · " + label);
      assert.match(await systemResult.locator(".hint").innerText(), reason, width + "px · " + label);
    }
    await fields[5].fill("");
    assert.equal(await systemResult.innerText(), "", "An incomplete system clears the last result");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), true);
    console.log(width + "px: contradictions, identities, one constraint, parallel lines, coincident lines and unique intersections passed.");

    const examsBefore = await page.evaluate(async () => JSON.stringify(await App.db.getAll("exams")));
    await page.locator('[data-tab="net"]').click();
    const netFields = [0, 1, 2].map(i => page.locator("#n" + i));
    const netResult = page.locator("#nOut");
    assert.equal(await netResult.innerText(), "", "An untouched form has no score");
    async function netInput(values) {
      for (const [i, value] of values.entries()) await netFields[i].fill(value);
    }
    async function validNet(values, expected) {
      await netInput(values);
      assert.match(await netResult.innerText(), expected, width + "px · net " + values.join("/"));
      assert.equal(await page.locator('#cBody [aria-invalid="true"]').count(), 0);
      assert.equal(await page.locator('#cBody .is-err:not([hidden])').count(), 0);
    }
    async function invalidNet(values, errorFields, expected) {
      // Start from a displayed score to check that invalid edits clear stale results.
      await validNet(["40", "25", "4"], /Net: 24 · Boş: 11/);
      await netInput(values);
      assert.equal(await netResult.innerText(), "", values.join("/") + " clears score");
      for (const i of errorFields) {
        assert.equal(await netFields[i].getAttribute("aria-invalid"), "true");
        const error = page.locator("#n" + i + "Error");
        assert.equal(await error.isVisible(), true);
        assert.match(await error.innerText(), expected);
        assert.equal(await netFields[i].evaluate(field => field.validity.valid), false);
      }
    }
    await invalidNet(["40", "2,5", "1"], [1], /tam sayı/);
    await invalidNet(["40", "−1", "2"], [1], /tam sayı/);
    await invalidNet(["40", "-1", "2"], [1], /tam sayı/);
    await invalidNet(["0", "5", "0"], [1, 2], /toplam soru sayısını aşamaz/);
    await invalidNet(["-1", "0", "0"], [0], /tam sayı/);
    await invalidNet(["2.5", "0", "0"], [0], /tam sayı/);
    await invalidNet(["40", "2", "1.5"], [2], /tam sayı/);
    await invalidNet(["40", "2", "2foo"], [2], /tam sayı/);
    await invalidNet(["40", "2", "1e2"], [2], /tam sayı/);
    await invalidNet(["9007199254740992", "0", "0"], [0], /çok büyük/);
    await invalidNet(["40", "", "0"], [1], /Adedi gir/);
    await invalidNet(["40", "0", ""], [2], /Adedi gir/);
    await validNet(["40", "25", "4"], /Net: 24 · Boş: 11/);
    await validNet(["40", "0", "2"], /Net: -0,5 · Boş: 38/);
    await validNet(["", "25", "4"], /^Net: 24$/);
    await validNet(["", "0", "0"], /^Net: 0$/);
    await validNet(["0", "0", "0"], /^Net: 0 · Boş: 0$/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), true);
    assert.equal(await page.evaluate(async () => JSON.stringify(await App.db.getAll("exams"))), examsBefore,
      "Calculator input leaves exam records intact");
    console.log(width + "px: whole counts, inline errors, empty and zero totals, negative nets and preserved exams passed.");
    await page.context().close();
  }
  assert.deepEqual(h.errors, []);
} finally {
  await h.close();
}
