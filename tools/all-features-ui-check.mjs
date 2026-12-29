// Tüm kayıtlı araç/rota açılışları. Donanım ve canlı servis doğrulaması değildir.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";
import { researchBank } from "./fixtures/research-bank.mjs";
const h = await uiHarness(), results = [];
try {
  const { page } = await h.device("", {modelCatalogFixture:true});
  const language=process.env.UI_LANGUAGE||'tr';
  assert.ok(['tr','en','de'].includes(language));
  if(language!=='tr')await page.evaluate(language=>App.i18n.setLang(language),language);
  await page.evaluate(() => App.lazy.load(["labs", "games"]));   // v1.64: deneyler ve oyunlar isteğe bağlı yüklenir
  // This is a local UI fixture: allow the catalogue's teacher routes to render so
  // the layout audit checks their screens instead of waiting on the auth redirect.
  await page.evaluate(() => {
    if (App.teacherAuth && App.workspaceNavigation) {
      App.teacherAuth.hasSession = () => true;
      App.teacherAuth.verify = async () => true;
      App.workspaceNavigation.setMode("educator");
    }
  });
  const info = await page.evaluate((bank) => {
    const first = App.learnmap.allOutcomes().find((it) => it.outcome.content || it.outcome.curatedContent);
    App.ai.generate = async () => ({ model: "smoke-fixture", data: { questions: bank } });
    return { key: first.key, tools: App.hub.TOOLS.map((x) => x[0]), labs: Object.keys(App.labs.LABS), games: Object.keys(App.games.GAMES) };
  }, researchBank(30));
  const routeNames = new Set(["", ...info.tools]);
  const modules = path.resolve(import.meta.dirname, "../js/modules");
  for (const file of fs.readdirSync(modules)) {
    if (!file.endsWith(".js")) continue;
    const source = fs.readFileSync(path.join(modules, file), "utf8");
    for (const match of source.matchAll(/App\.router\.register\(\s*["']([^"']*)["']/g)) routeNames.add(match[1]);
  }
  const routes = Array.from(routeNames).map((r) => r === "test" ? "test/" + info.key : r);
  routes.push(...info.labs.map((id) => "lab/" + id), ...info.games.map((id) => "oyunlar/" + id), "anlat/" + info.key, "kontrol/" + info.key, "konular/" + info.key, "yazili/9/matematik", "kartlar/incele", "program/benim", "denemeler/yeni");
  routes.push("bilim-lab/deneyler", "bilim-lab/deneyler/katalog", "bilim-lab/modeller", "hakkinda/kaynakca", "rehber/ai-settings");
  const widths = process.env.UI_LAYOUT_AUDIT ? [320, 390, 768, 1024, 1440] : [390, 1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const start = Date.now();
      let outcome;
      try {
        await navigate(page,route,route==='demo'?'bugun':route);
        if (route === 'atlas') await page.locator('#mpStage').waitFor();
        outcome=await page.evaluate(()=>{
          const view=document.querySelector('#view');
          const overflow=Math.max(view.scrollWidth-view.clientWidth,document.documentElement.scrollWidth-innerWidth);
          const offenders=overflow>2 ? Array.from(view.querySelectorAll('*')).filter(el=>{
            if (!el.getClientRects().length || el.closest('svg, canvas, .katex, [aria-hidden="true"]')) return false;
            let container=el.parentElement;
            while(container!==view){
              if (['auto','scroll','hidden','clip'].includes(getComputedStyle(container).overflowX)) return false;
              container=container.parentElement;
            }
            return el.getBoundingClientRect().right > view.getBoundingClientRect().right+2;
          }).slice(0,6).map(el=>el.id||el.getAttribute('class')||el.tagName) : [];
          return {text:view.innerText.slice(0,600),resolved:App.router.current().path,overflow,offenders};
        });
      } catch(e) { outcome={text:'NavigationError: '+e.message,resolved:route}; }
      const failed = !outcome.text.trim() || /NavigationError:|TypeError:|ReferenceError:|SyntaxError:|is not a function|Cannot read properties/.test(outcome.text);
      results.push({ route, width, resolved: outcome.resolved, status: failed ? "failure" : outcome.resolved !== route ? "redirect" : "opened", elapsedMs: Date.now() - start, text: outcome.text.slice(0, 180), overflow:outcome.overflow, offenders:outcome.offenders });
      if (failed) await page.screenshot({ path: path.join(h.qa, "failure-" + route.replace(/[^a-z0-9]/gi, "_") + "-" + width + ".png") });
    }
  }
  const report = { language, note: "Route opening smoke test with AI fixtures. Camera, microphone, live AI/network and physical devices require separate verification.", count: results.length, errors: h.errors, results };
  fs.writeFileSync(path.join(h.qa, language==='tr'?"all-features-report.json":"all-features-report-"+language+".json"), JSON.stringify(report, null, 2));
  const failures = results.filter((r) => r.status === "failure");
  assert.deepEqual(failures, []); assert.deepEqual(h.errors, []);
  if (process.env.UI_LAYOUT_AUDIT) {
    const overflows = results.filter(result => result.overflow > 2).map(({route,width,overflow,offenders})=>({route,width,overflow,offenders}));
    assert.ok(!overflows.length, `${overflows.length} overflowing layouts. First cases: ${JSON.stringify(overflows.slice(0,8))}`);
  }
  console.log("All-features UI: " + routes.length + " routes × " + widths.length + " viewport sizes = " + results.length + " checks passed (" + language + ").");
} finally { await h.close(); }
