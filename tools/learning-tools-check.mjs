import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const App={prefs:{get:(_,d)=>d},i18n:{lang:'tr'},data:{}};const c=vm.createContext({App,console});for(const f of ['js/data/elements.js','js/ai/calc.js','js/modules/learning-tools-model.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);const M=App.learningToolsModel;const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
near(M.convert(36,'speed','km/h','m/s'),10);near(M.convert(1,'area','m²','cm²'),10000);near(M.convert(1,'volume','L','cm³'),1000);near(M.convert(32,'temperature','°F','°C'),0);near(M.convert(0,'temperature','°C','K'),273.15);near(M.convert(-40,'temperature','°C','°F'),-40);assert.throws(()=>M.convert(-274,'temperature','°C','K'));assert.throws(()=>M.convert(1,'mass','kg','m'));assert.throws(()=>M.number(''));assert.throws(()=>M.number('1/0'));near(M.number('1,25'),1.25);
near(M.molarMass('H2O'),18.016);near(M.molarMass('NaCl'),58.44,.01);near(M.molarMass('Ca(OH)2'),74.096,.02);near(M.molarMass('CuSO4·5H2O'),249.69,.1);near(M.molarMass('H₂O'),18.016);for(const s of ['','Xx2','H0','2H2O','Ca(OH','()','H2O)'])assert.throws(()=>M.molarMass(s),s);
near(M.chemistry('mass-mol',{mass:36.032,M:18.016}),2);near(M.chemistry('mol-mass',{moles:2,M:18.016}),36.032);near(M.chemistry('molarity',{moles:.1,volume:.5}),.2);near(M.chemistry('dilution',{c1:1,v1:.1,v2:1}),.1);assert.throws(()=>M.chemistry('dilution',{c1:1,v1:1,v2:.1}));assert.throws(()=>M.chemistry('molarity',{moles:.1,volume:0}));
const stats=M.measure([9.8,10,10.2],9.5);near(stats.mean,10);assert.equal(M.measurementReport(stats).mean,"10.00");assert.equal(M.measurementReport(stats).sem,"0.12");assert.equal(M.measurementReport(M.measure([2,2])),null);near(stats.sd,.2);near(stats.sem,.2/Math.sqrt(3));near(stats.percentageError,100*.5/9.5);assert.throws(()=>M.measure([1]));assert.throws(()=>M.measure([1,2],0));assert.throws(()=>M.measure([1,Infinity]));near(M.measure([2,2]).sd,0);
const g=M.graph('x^2-4',-5,5,-10,10);assert.equal(g.points.length,401);near(g.yIntercept,-4);assert.ok(g.roots.some(x=>Math.abs(x-2)<1e-6));assert.ok(g.roots.some(x=>Math.abs(x+2)<1e-6));assert.equal(M.graph('1/x',-5,5,-10,10).roots.length,0);near(M.expression('sin(x)','deg')(90),1);near(M.expression('sin(x)')(Math.PI/2),1);near(App.calc.evaluate('sin(90)'),1);near(M.expression('1e3*x')(2),2000);assert.throws(()=>App.calc.evaluate('constructor(1)'));assert.throws(()=>M.expression('constructor(x)'));assert.throws(()=>M.graph('x+',-5,5,-10,10));assert.throws(()=>M.graph('x',2,1,-10,10));
const f=(sid,name)=>({subject:{id:sid},unit:{name},outcome:{title:name}});assert.ok(M.lessonTools(f('kimya','Çözeltiler ve derişim')).includes('mol'));assert.ok(M.lessonTools(f('fizik','Ölçme ve belirsizlik')).includes('olcum'));assert.ok(M.lessonTools(f('matematik','Fonksiyon grafikleri')).includes('grafik'));assert.equal(M.lessonTools(f('edebiyat','Şiir')).length,0);
assert.equal(App.calc.evaluate('(2,5)+1'), 3.5);
assert.equal(App.calc.evaluate('sqrt(2,25)'), 1.5);
assert.equal(App.calc.evaluate('sqrt(2,25e+2)'), 15);
assert.equal(App.calc.evaluate('comb((5,0),2)'), 10);
assert.equal(App.calc.evaluate('min(2,5,3)'), 2);
assert.equal(App.calc.evaluate('max((2,5),1)'), 2.5);
assert.equal(App.calc.evaluate('sqrt(4)!'), 2);
assert.equal(App.calc.evaluate('2^3!'), 64);
assert.throws(() => App.calc.evaluate('log(8,2,1)'), /log 1 veya 2 argüman bekler/);
assert.throws(() => App.calc.evaluate('factorial(4, 1)'), /factorial 1 argüman bekler/);
assert.throws(() => App.calc.evaluate('max()'), /max en az 1 argüman bekler/);
for (const angle of [90, -90, 270]) {
 assert.throws(() => App.calc.evaluate('tan('+angle+')'), /tanımsız/);
 assert.ok(Number.isNaN(M.expression('tan(x)','deg')(angle)));
 const plot=M.graph('tan(x)',angle-10,angle+10,-1e8,1e8,'deg');
 assert.ok(Number.isNaN(plot.points[200].y));
 assert.equal(plot.roots.length,0);
}
for (const angle of [Math.PI/2,-Math.PI/2,3*Math.PI/2]) {
 assert.throws(() => App.calc.evaluate('tan('+angle+')',{radians:true}), /tanımsız/);
 assert.ok(Number.isNaN(M.expression('tan(x)','rad')(angle)));
}
assert.throws(() => App.calc.evaluate('0*tan(90)'), /tanımsız/);
for (const x of [89.99,90.01,90-1e-9,90+1e-9]) {
 const actual=M.expression('tan(x)','deg')(x);
 assert.ok(Number.isFinite(actual));
 assert.ok(Math.abs((actual-Math.tan(x*Math.PI/180))/actual)<1e-5);
}
assert.ok(Number.isFinite(M.expression('tan(x)','rad')(Math.PI/2+1e-10)));
const between=M.graph('tan(x)',80.01,100.01,-1e8,1e8,'deg');
const crossing=between.points.findIndex(p=>p.x>90);
assert.ok(between.points[crossing].breakBefore);
assert.ok(Number.isFinite(between.points[crossing-1].y)&&Number.isFinite(between.points[crossing].y));
const transformed=M.graph('tan(2*x)',40.01,50.01,-1e8,1e8,'deg');
assert.ok(transformed.points.find(p=>p.x>45).breakBefore);
assert.equal(M.graph('sin(x)',80,100,-2,2,'deg').points.some(p=>p.breakBefore),false);
console.log('Learning tools: calculations, plots, safe parsing, tangent poles, finite neighbors and disconnected segments passed.');
