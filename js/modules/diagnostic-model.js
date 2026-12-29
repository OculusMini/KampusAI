(function(root){
  // Metinler alıştırma oluşturulurken seçili dilde yazılır; Node testlerinde Türkçedir.
  const say=(tr,en,de)=>root.App&&root.App.i18n&&root.App.i18n.pick?root.App.i18n.pick(tr,en,de):tr;
  const numeric=value=>{const s=String(value).trim().replace(/,/g,".");return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;};
  const families={
    force(p){const {right,left}=p;return {question:say(`Cisme sağa ${right} N, sola ${left} N kuvvet etki ediyor. Sağı pozitif alırsak net kuvvet kaç N olur?`,`A force of ${right} N to the right and ${left} N to the left act on an object. Taking right as positive, what is the net force in N?`,`Auf einen Körper wirken ${right} N nach rechts und ${left} N nach links. Rechts ist positiv: Wie groß ist die resultierende Kraft in N?`),answer:right-left,explanation:say(`Zıt yönlü kuvvetler işaretleriyle toplanır: ${right} + (-${left}) = ${right-left} N.`,`Opposite forces are added with their signs: ${right} + (-${left}) = ${right-left} N.`,`Entgegengesetzte Kräfte werden mit Vorzeichen addiert: ${right} + (-${left}) = ${right-left} N.`),steps:[
      {id:"reading",category:"reading",prompt:say("Sağa etki eden kuvvetin büyüklüğü kaç N?","How large is the force to the right, in N?","Wie groß ist die Kraft nach rechts in N?"),expected:right,hint:say("Sorudaki sağa yönelen kuvveti bul.","Find the force pointing right in the question.","Suche in der Aufgabe die Kraft nach rechts.")},
      {id:"direction",category:"concept",prompt:say("Sağı pozitif seçtik. Sola yönelen kuvvetin işareti + mı - mi?","We chose right as positive. Is the sign of the force to the left + or -?","Rechts ist positiv. Hat die Kraft nach links das Vorzeichen + oder -?"),choices:["+","-"],expected:"-",hint:say("Seçtiğin pozitif yönün tersi negatif olur.","The direction opposite to the positive one is negative.","Die Gegenrichtung zur positiven Richtung ist negativ.")},
      {id:"sum",category:"arithmetic",prompt:say(`${right} - ${left} işleminin sonucu nedir?`,`What is ${right} - ${left}?`,`Wie viel ist ${right} - ${left}?`),expected:right-left,hint:say("Yönleri belirledikten sonra yalnız çıkarma işlemini yap.","Once the directions are set, just subtract.","Wenn die Richtungen klar sind, musst du nur noch subtrahieren.")},
      {id:"unit",category:"unit",prompt:say("Net kuvvetin SI birimi hangisidir?","Which is the SI unit of net force?","Welche SI-Einheit hat die resultierende Kraft?"),choices:["N","kg","m/s"],expected:"N",hint:say("Kuvvet newton ile ifade edilir.","Force is expressed in newtons.","Kraft wird in Newton angegeben.")}
    ]};},
    mole(p){const {mass,M}=p;return {question:say(`m = ${mass} g, M = ${M} g/mol. Madde miktarı kaç moldür?`,`m = ${mass} g, M = ${M} g/mol. What is the amount of substance in mol?`,`m = ${mass} g, M = ${M} g/mol. Wie groß ist die Stoffmenge in mol?`),answer:mass/M,explanation:`n = m/M = ${mass}/${M} = ${mass/M} mol.`,steps:[
      {id:"reading",category:"reading",prompt:say("Verilen kütle kaç gram?","What is the given mass in grams?","Wie viel Gramm beträgt die gegebene Masse?"),expected:mass,hint:say("m, örneğin kütlesidir.","m is the mass of the sample.","m ist die Masse der Probe.")},
      {id:"relation",category:"concept",prompt:say("Madde miktarı için hangi ilişkiyi kullanırsın?","Which relation gives the amount of substance?","Welche Beziehung ergibt die Stoffmenge?"),choices:["n=m/M","n=m*M","n=M/m"],expected:"n=m/M",hint:say("Gramı, gram/mol birimine böldüğünde mol kalır.","Dividing grams by grams per mole leaves moles.","Gramm geteilt durch Gramm pro Mol ergibt Mol.")},
      {id:"division",category:"arithmetic",prompt:say(`${mass}/${M} işleminin sonucu nedir?`,`What is ${mass}/${M}?`,`Wie viel ist ${mass}/${M}?`),expected:mass/M,hint:say("Kütleyi molar kütleye böl.","Divide the mass by the molar mass.","Teile die Masse durch die molare Masse.")},
      {id:"conversion",category:"unit",prompt:say("1 mol kaç mmol eder?","How many mmol are in 1 mol?","Wie viele mmol sind 1 mol?"),expected:1000,hint:say("Mili, birimin binde biridir; bir mol bin mmol eder.","Milli means one thousandth; one mole is a thousand mmol.","Milli bedeutet ein Tausendstel; ein Mol sind tausend mmol.")}
    ]};},
    conversion(p){return {question:say(`${p.kg} kg kaç gramdır?`,`How many grams are in ${p.kg} kg?`,`Wie viel Gramm sind ${p.kg} kg?`),answer:p.kg*1000,explanation:`1 kg = 1000 g. ${p.kg} × 1000 = ${p.kg*1000} g.`,steps:[
      {id:"reading",category:"reading",prompt:say("Sorunun istediği son birim hangisi?","Which final unit does the question ask for?","Welche Einheit soll das Ergebnis haben?"),choices:["kg","g","mg"],expected:"g",hint:say("Sonucu gram olarak yazman isteniyor.","The result is wanted in grams.","Das Ergebnis soll in Gramm stehen.")},
      {id:"factor",category:"unit",prompt:say("1 kg kaç gramdır?","How many grams are in 1 kg?","Wie viel Gramm sind 1 kg?"),expected:1000,hint:say("Kilo, bin katı demektir.","Kilo means a thousand times.","Kilo bedeutet das Tausendfache.")},
      {id:"multiply",category:"arithmetic",prompt:say(`${p.kg} × 1000 kaç eder?`,`What is ${p.kg} × 1000?`,`Wie viel ist ${p.kg} × 1000?`),expected:p.kg*1000,hint:say("Doğru dönüşüm katsayısıyla çarp.","Multiply by the correct conversion factor.","Multipliziere mit dem richtigen Umrechnungsfaktor.")}
    ]};}
  };
  function valid(f,p){return f==="force"&&Number.isInteger(p.right)&&Number.isInteger(p.left)&&p.right>p.left&&p.left>0&&p.right<=1000 || f==="mole"&&Number.isInteger(p.mass)&&Number.isInteger(p.M)&&p.mass>0&&p.M>0&&p.mass<=10000&&p.M<=1000 || f==="conversion"&&Number.isFinite(p.kg)&&p.kg>0&&p.kg<=100;}
  /** @param {string} family @param {any} params @param {{id?: string, group?: string, demo?: boolean, sourceId?: string|null}} [options] */
  function create(family,params,{id,group="diagnostic",demo=true,sourceId=null}={}){
    if(!Object.hasOwn(families,family)||!valid(family,params)||!["diagnostic","standard"].includes(group))throw new Error("invalid diagnostic plan");
    const plan=families[family](params);
    return {v:1,id:id||"d-"+Date.now(),family,params:{...params},group,demo,sourceId,question:plan.question,answer:plan.answer,steps:plan.steps,explanation:plan.explanation,phase:"initial",step:0,events:[],hypothesis:null,finished:false};
  }
  function matches(expected,value){return typeof expected==="number"?Number.isFinite(numeric(value))&&Math.abs(expected-numeric(value))<=1e-6*Math.max(1,Math.abs(expected)):String(value).trim()===expected;}
  function respond(state,value){
    if(!state||state.v!==1||state.finished)throw new Error("inactive diagnostic session");
    const s=JSON.parse(JSON.stringify(state));
    if(s.phase==="initial"){
      const ok=matches(s.answer,value);s.initialCorrect=ok;
      s.events.push({kind:"initial",correct:ok});
      if(ok){s.phase="done";s.finished=true;}else s.phase=s.group==="standard"?"standard":"probe";
      return s;
    }
    if(s.phase!=="probe")throw new Error("probe not active");
    const step=s.steps[s.step],ok=matches(step.expected,value);
    if(String(value).trim()==="")throw new Error("answer required");
    s.events.push({kind:"probe",id:step.id,category:step.category,correct:ok});
    if(!ok){s.hypothesis=step.category;s.phase="reflection";}else if(++s.step>=s.steps.length){s.phase="done";s.finished=true;}
    return s;
  }
  function follow(state){const s=JSON.parse(JSON.stringify(state));if(s.phase!=="reflection"&&s.phase!=="standard")throw new Error("not awaiting continuation");if(s.phase==="standard"){s.phase="probe";return s;}s.phase="done";s.finished=true;return s;}
  function infer(q){const text=String(q.q||"");const r=text.match(/sağa\s+(\d+)\s*N\b/i),l=text.match(/sola\s+(\d+)\s*N\b/i);if(r&&l&&/net kuvvet/i.test(text)&&/pozitif/i.test(text)){const p={right:Number(r[1]),left:Number(l[1])};if(q.options){const answer=String(q.options[q.answer]||"").trim().match(/^([+-]?\d+(?:[.,]\d+)?)\s*(?:N)?$/);if(!answer||numeric(answer[1])!==p.right-p.left)return null;}if(valid("force",p))return {family:"force",params:p};}return null;}
  function summary(records){
    const eligible=records.filter(r=>r.kind==="diagnostic"&&!r.demo&&r.finished&&r.measurementConsent===true).sort((a,b)=>a.at.localeCompare(b.at));
    return ["diagnostic","standard"].map(group=>{
      const rows=eligible.filter(r=>r.group===group),last=new Map();let opportunities=0,recurrences=0;
      const seen=new Set();
      rows.forEach(r=>{if(seen.has(r.id))return;seen.add(r.id);const prev=last.get(r.family);if(prev&&JSON.stringify(prev.params)!==JSON.stringify(r.params)){opportunities++;if(r.events.some(e=>e.kind==="probe"&&e.category===prev.hypothesis&&!e.correct))recurrences++;}if(r.hypothesis)last.set(r.family,r);});
      return {group,sessions:rows.length,opportunities,recurrences,rate:opportunities?recurrences/opportunities:null};
    });
  }
  const api={create,respond,follow,infer,summary,matches,families:Object.keys(families)};
  if(typeof module==="object"&&module.exports)module.exports=api;else root.App.diagnosticModel=api;
})(typeof window==="object"?window:globalThis);
