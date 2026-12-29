// @ts-nocheck — bu işlev metne çevrilip sayfanın içinde çalışır (main.js smokeTest)
// Executed only by DA_SMOKE_OUT inside an isolated packaged-app profile.
module.exports = async function auditRenderer() {
  const errors = [], results = [];
  const onError = (e) => errors.push(String(e.message || e.reason && e.reason.message || e.reason));
  window.addEventListener('error', onError); window.addEventListener('unhandledrejection', onError);
  const oldAI = App.ai.generate;
  App.ai.generate = async () => ({ model: 'audit-fixture', data: { questions: Array.from({ length: 30 }, (_, i) => ({ q: 'Audit ' + i + ': x + 1 = 2?', options: ['1','2','3','4','5'], answer: 0, difficulty: 1 + i % 3, explain: 'x = 1', reasonOptions: ['Subtract one from both sides.','Add one.','Multiply by two.'], reasonAnswer: 0, hints: ['Keep equality.','Use the inverse operation.','Subtract one.'] })) } });
  const navigate = (r) => new Promise((resolve) => {
    let timer; const done = () => { clearTimeout(timer); window.removeEventListener('da:route', done); resolve(); };
    window.addEventListener('da:route', done); timer = setTimeout(done, 10000); App.router.go(r);
  });
  try {
    App.modules.aiSettings.askPriority = () => {};
    if (App.tour.isActive()) App.tour.finish(true);
    App.prefs.set('tourDone', true);
    await new Promise((r) => setTimeout(r, 250));
    document.querySelectorAll('.modal-backdrop [data-close]').forEach((b) => b.click());
    // Enumerating the library requires its on-demand registries, just as visiting it does.
    // Keep production startup lazy; only this isolated packaged-app audit preloads them.
    if (App.lazy) await App.lazy.load(['labs', 'games']);
    const key = App.learnmap.allOutcomes().find((x) => x.outcome.content || x.outcome.curatedContent).key;
    const routes = [...new Set(App.hub.TOOLS.map((x) => x[0]).concat(Object.keys(App.labs.LABS).map((id) => 'lab/' + id), Object.keys(App.games.GAMES).map((id) => 'oyunlar/' + id), ['konusma/de', 'sensor/olcum', 'test/' + key, 'konular/' + key]))];
    for (const route of routes) {
      await navigate(route);
      await new Promise((r) => setTimeout(r, 20));
      const text = document.querySelector('#view').innerText;
      results.push({ route, resolved: App.router.current().path, ok: !!text.trim() && !/TypeError:|ReferenceError:|SyntaxError:|is not a function|Cannot read properties/.test(text) });
    }
    // A genuine persisted record through the packaged app:// bridge.
    const probe = { id: 'audit:kayit', kind: 'audit', value: 3 };
    await App.db.put('meta', probe);
    if ((await App.db.get('meta', probe.id))?.value !== 3) throw new Error('Native persistence failed');
    const source = 'Photosynthesis stores light energy as chemical energy.';
    await App.db.put('notes', { id: 'not:packaged-smoke', title: 'Packaged notebook', text: source });
    await App.db.put('meta', { id: 'homework:packaged-smoke', title: 'Review source', due: '2026-11-10', steps: ['Read', 'Practise'] });
    if (!(await App.db.get('notes', 'not:packaged-smoke')).text.includes('Photosynthesis')) throw new Error('Packaged notebook persistence failed');
    results.push({ route: 'workspace-native-integration', ok: true, persistence: ['notes', 'meta'] });
    await navigate('');
    return { width: innerWidth, engine: navigator.userAgent, mode: 'packaged renderer, AI fixture, no physical hardware certification', results, errors, ok: results.every((r) => r.ok) && errors.length === 0 };
  } finally {
    App.ai.generate = oldAI; window.removeEventListener('error', onError); window.removeEventListener('unhandledrejection', onError);
  }
};
