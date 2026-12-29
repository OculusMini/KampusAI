(function(){
  const esc=App.utils.esc,T=(tr,en)=>(App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang==="en"?en:tr)),M=App.diagnosticModel;
  const P=(tr,en,de)=>(App.i18n?.pick?App.i18n.pick(tr,en,de):tr);
  const LABELS={reading:["Soruyu okuma","Reading the question","Aufgabe lesen"],concept:["Kavram / yön","Concept / direction","Begriff / Richtung"],arithmetic:["Sayısal işlem","Calculation","Rechnung"],unit:["Birim dönüşümü","Unit conversion","Einheitenumrechnung"]};
  const label=k=>P(...(LABELS[k]||[String(k)]));
  const id=()=>"diag-"+Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,"0")).join("");
  async function start(question,context={}){
    const plan=M.infer(question),recordId=id();
    if(!plan){
      await App.db.put("research",{id:recordId,kind:"diagnostic-reflection",question:String(question.q).slice(0,3000),explanation:String(question.explain||"").slice(0,5000),sourceId:context.sourceId||null,at:new Date().toISOString()});
    }else{
      let state=M.create(plan.family,plan.params,{id:recordId,demo:false,sourceId:context.sourceId});
      state=M.respond(state,"unanswered-wrong");
      await App.db.put("research",{...state,kind:"diagnostic",measurementConsent:false,at:new Date().toISOString()});
    }
    App.router.go("tani-ogretmen/"+recordId);
  }
  async function render(view,params){
    App.setTitle(T("Tanısal öğretmen","Diagnostic teacher"));
    const recordId=params[0];
    let state=recordId?await App.db.get("research",recordId):null;
    const shell=(body)=>'<div class="page classroom-page classroom-page--narrow"><header class="classroom-head"><p class="classroom-kicker">KAMPÜSAI / LEARN</p><h1>'+T("Önce hangi adımda takıldığını bulalım","Find the step that needs support")+'</h1><p>'+T("Bir seferde tek soru. Sonuç bir hata hipotezidir; kesin tanı değildir.","One question at a time. The result is an error hypothesis, not a diagnosis.")+'</p></header>'+body+'</div>';
    if(!state){
      const rows=(await App.db.getAll("research")).filter(r=>r.kind==="diagnostic");
      view.innerHTML=shell('<section class="card"><h2>'+T("Kontrollü alıştırma","Controlled practice")+'</h2><p>'+T("Sayılar her alıştırmada değişir. Konu testindeki desteklenen yanlışlardan da bu akışa geçebilirsin. Desteklenmeyen sorularda öz değerlendirme açılır.","Values change between tasks. Supported quiz mistakes can open this flow. Other questions use self-reflection.")+'</p><form id="diagCreate"><label class="field">'+T("Soru ailesi","Question family")+'<select class="input" name="family"><option value="force">'+P("Net kuvvet","Net force","Resultierende Kraft")+'</option><option value="mole">'+P("Mol hesabı","Mole calculation","Molrechnung")+'</option><option value="conversion">'+P("Birim dönüşümü","Unit conversion","Einheitenumrechnung")+'</option></select></label><label class="field">'+T("Destek yöntemi","Support method")+'<select class="input" name="group"><option value="diagnostic">'+P("Önce ara sorular","Step questions first","Zuerst Zwischenfragen")+'</option><option value="standard">'+P("Önce standart açıklama","Standard explanation first","Zuerst die Standarderklärung")+'</option></select></label><label class="check-row"><input type="checkbox" name="measure">'+T("Bu alıştırmayı cihazımdaki karşılaştırma kayıtlarına ekle.","Include this practice in my local comparison records.")+'</label><button class="btn btn--primary" type="submit">'+T("Başla","Start")+'</button></form></section><section class="card"><h2>'+T("Hata tekrarları","Error recurrence")+'</h2><p class="hint">'+T("Gönüllü alıştırma kayıtlarıdır; rastgele atanmış araştırma sonucu değildir. Karşılaştırma yalnız sonraki farklı sorularda gözlenen aynı hata türünü sayar. Sıfır paydada oran gösterilmez.","Voluntary practice records, not randomized research results. Counts the same observed error type on subsequent different tasks. No percentage with a zero denominator.")+'</p>'+M.summary(rows).map(x=>'<p>'+esc(x.group)+': '+x.recurrences+'/'+x.opportunities+' · '+(x.rate==null?'—':Math.round(x.rate*100)+'%')+'</p>').join("")+'</section>');
      view.querySelector("#diagCreate").onsubmit=async e=>{e.preventDefault();const form=e.target,seed=crypto.getRandomValues(new Uint32Array(1))[0],family=form.elements.family.value;
        const p=family==="force"?{right:12+seed%20,left:2+seed%7}:family==="mole"?{M:18,mass:18*(1+seed%8)}:{kg:1+seed%9};
        const measured=form.elements.measure.checked;
        state=M.create(family,p,{id:id(),group:form.elements.group.value,demo:!measured});
        await App.db.put("research",{...state,kind:"diagnostic",measurementConsent:measured,at:new Date().toISOString()});App.router.go("tani-ogretmen/"+state.id);
      };return;
    }
    if(state.kind==="diagnostic-reflection"){
      view.innerHTML=shell('<section class="card"><p>'+esc(state.question)+'</p><p>'+T("Bu sorunun ara adımlarını otomatik doğrulayan bir plan henüz yok. En çok nerede zorlandığını sen işaretleyebilirsin; bu seçim otomatik tanı veya ölçülmüş hata olarak sayılmaz.","No validated step plan is available for this question. Select where you felt stuck; this is self-report, not a measured diagnosis.")+'</p><label class="field">'+T("Zorlandığım bölüm","Where I felt stuck")+'<select class="input" id="diagSelf">'+Object.keys(LABELS).map(k=>'<option value="'+k+'">'+esc(label(k))+'</option>').join("")+'</select></label><button class="btn" id="diagReflect">'+T("Seçimimi kaydet ve çözümü aç","Save my reflection and open solution")+'</button><div id="diagSolution" hidden class="md"></div></section>');
      view.querySelector("#diagReflect").onclick=async()=>{state.selfReport=view.querySelector("#diagSelf").value;await App.db.put("research",state);const out=view.querySelector("#diagSolution");out.hidden=false;out.innerHTML=App.markdown.render(state.explanation);};return;
    }
    function draw(){
      const phase=state.phase,step=state.steps[state.step];
      const history=state.events.filter(x=>x.kind==="probe").map(x=>'<li>'+esc(state.steps.find(s=>s.id===x.id).prompt)+' <span>'+T(x.correct?"Doğru":"Bu adımı tekrar çalışalım",x.correct?"Correct":"Review this step")+'</span></li>').join("");
      const prompt=phase==="initial"?state.question:phase==="probe"?step.prompt:"";
      view.innerHTML=shell('<section class="card"><p class="hint">'+(state.demo?T("Deneme alıştırması · ölçümlere dahil değil","Demo practice · excluded from metrics"):T("Yerel çalışma kaydı","Local practice record"))+'</p><p class="diagnostic-context">'+esc(state.question)+'</p><ol class="diagnostic-history">'+history+'</ol>'+
        (prompt?'<form id="diagAnswer"><h2 id="diagPrompt">'+esc(prompt)+'</h2><label class="field">'+T("Yanıtın","Your answer")+(phase==="probe"&&step.choices?'<select class="input" name="answer" required><option value="">'+T("Seç","Choose")+'</option>'+step.choices.map(x=>'<option>'+esc(x)+'</option>').join("")+'</select>':'<input class="input" name="answer" required inputmode="decimal" autocomplete="off" aria-labelledby="diagPrompt">')+'</label><button class="btn btn--primary" type="submit">'+T("Devam","Continue")+'</button></form>':"")+
        (phase==="standard"?'<h2>'+T("Standart açıklama","Standard explanation")+'</h2><p>'+esc(state.explanation)+'</p><button class="btn" id="diagNext">'+T("Ara adımları kontrol et","Check the steps")+'</button>':"")+
        (phase==="reflection"?'<h2>'+T("Bu adım üzerinde çalışalım","Focus on this step")+'</h2><p>'+esc(label(state.hypothesis))+P(" alanında bir güçlük işareti var. Tek yanıttan kesin sonuç çıkaramayız."," may need support. A single answer is not conclusive."," könnte Übung brauchen. Eine einzelne Antwort ist kein sicherer Beleg.")+'</p><p>'+esc(step.hint)+'</p><button class="btn" id="diagNext">'+T("Kaydet ve bitir","Save and finish")+'</button>':"")+
        (phase==="done"?'<h2>'+T("Kontrol tamamlandı","Check complete")+'</h2><p>'+T("Tam çözümü görmek ya da farklı bir soruyla tekrar denemek senin seçimin.","Choose whether to view the solution or try a different task.")+'</p><details><summary>'+T("Çözümü göster","Show solution")+'</summary><p>'+esc(state.explanation)+'</p></details><a class="btn" href="#/tani-ogretmen">'+T("Farklı bir soru","Different task")+'</a>':"")+'</section><p class="hint" role="status" id="diagMessage"></p>');
      const form=view.querySelector("#diagAnswer");if(form)form.onsubmit=async e=>{e.preventDefault();try{state={...M.respond(state,form.elements.answer.value),kind:state.kind,measurementConsent:state.measurementConsent,at:state.at};await App.db.put("research",state);draw();view.querySelector("h2")?.focus();}catch(err){view.querySelector("#diagMessage").textContent=err.message;}};
      const next=view.querySelector("#diagNext");if(next)next.onclick=async()=>{state={...M.follow(state),kind:state.kind,measurementConsent:state.measurementConsent,at:state.at};await App.db.put("research",state);draw();};
    }
    draw();
  }
  App.diagnosticTeacher={start};App.router.register("tani-ogretmen",render);
})();
