/* Link a saved mistake to an authored curriculum experiment. No AI request is needed. */
(function () {
  const T=(tr,en)=>(App.i18n && App.i18n.pick ? App.i18n.pick(tr,en) : (App.i18n.lang==='en'?en:tr)), esc=App.utils.esc;
  function recommendations(m) {
    return (App.labs?.LINKS[m.key] || []).filter(([id])=>App.labs.LABS[id]).map(([id,options])=>({id,options}));
  }
  function button(id) {
    return '<a class="btn btn--sm btn--ghost" data-mistake-lab href="#/yanlistan-deneye/'+encodeURIComponent(id)+'">'+App.icon('lightbulb')+esc(T('Yanlıştan deneye','Learn through an experiment'))+'</a>';
  }
  async function render(view,params=[]) {
    let disposed=false, instance=null, stopGuide=null;
    const startedHash=location.hash;
    const id=typeof params[0]==='string' && params[0].trim() ? params[0] : null;
    const m=id ? await App.db.get('mistakes',id) : null;
    if(location.hash!==startedHash)return;
    if(!m){view.innerHTML='<div class="page"><p>'+esc(T('Bu yanlış kaydı bulunamadı.','This mistake is unavailable.'))+'</p><a class="btn" href="#/yanlislar">'+esc(T('Yanlış defteri','Mistakes'))+'</a></div>';return;}
    App.setTitle(T('Yanlıştan deneye','Learn through an experiment'));
    const choices=recommendations(m);
    let choice=params[1] && choices.find(c=>c.id===params[1]) || choices[0];
    view.innerHTML='<div class="page mistake-lab"><nav><a class="btn btn--ghost" href="#/yanlislar">'+esc(T('Yanlış defterine dön','Back to mistakes'))+'</a></nav><header><h1>'+esc(T('Yanlıştan deneye','Learn through an experiment'))+'</h1><p>'+esc(m.label||'')+'</p></header><section class="card"><h2>'+esc(T('Başladığın soru','Your starting question'))+'</h2><div class="md">'+App.markdown.render(m.q||'')+'</div><p>'+esc(T('Tahmin et → tek değişkeni değiştir → gözlemini kaydet → açıkla → soruyu yeniden çöz.','Predict → change one variable → record an observation → explain → revisit the question.'))+'</p></section><div id="mistakeLabChoices"></div><section class="card lab-inquiry" id="mistakeLabGuide"></section><section class="card" id="mistakeLabEngine"></section><section class="card" id="mistakeLabCheck" hidden></section><section class="card learning-studio" id="mistakeLabTransfer" hidden></section></div>';
    if(!choice){
      view.querySelector('#mistakeLabChoices').innerHTML='<section class="card"><h2>'+esc(T('Bu kazanım için henüz deney eşleştirmesi yok','No experiment is linked to this outcome yet'))+'</h2><p>'+esc(T('Konu anlatımından devam edebilir veya deney kataloğunu kendin inceleyebilirsin.','Continue the lesson or explore the experiment catalogue.'))+'</p><a class="btn" href="#/bilim-lab/deneyler">'+esc(T('Deney kataloğu','Experiment catalogue'))+'</a>'+(m.key?'<a class="btn" href="#/konular/'+esc(m.key)+'">'+esc(T('Konuya dön','Back to lesson'))+'</a>':'')+'</section>';
      view.querySelector('#mistakeLabGuide').hidden=true;view.querySelector('#mistakeLabEngine').hidden=true;
      return;
    }
    const lab=App.labs.LABS[choice.id], storeId='mistakeLab:'+m.id+':'+choice.id;
    const stored=await App.db.get('meta',storeId);
    if(location.hash!==startedHash)return;
    const row=stored || {id:storeId,kind:'mistake-lab',mistakeId:m.id,key:m.key,experiment:choice.id,attempts:[],startedAt:new Date().toISOString()};
    view.querySelector('#mistakeLabChoices').innerHTML='<section class="card"><h2>'+esc(T('Kazanımına bağlı deney','Experiment linked to your outcome'))+'</h2><p>'+esc(T('Eşleştirme, bu sorunun kazanımına göre yapılır; hatanın nedenini kesin olarak belirlemez.','The match uses the question’s curriculum outcome; it does not diagnose the cause of the mistake.'))+'</p><nav class="mis__actions">'+choices.map(c=>'<a class="btn'+(c.id===choice.id?' btn--primary':'')+'" href="#/yanlistan-deneye/'+encodeURIComponent(m.id)+'/'+encodeURIComponent(c.id)+'">'+esc(App.labs.LABS[c.id].title())+'</a>').join('')+'</nav><p class="notice">'+esc(T('SİMÜLASYON · Sonuçlar ideal bir modele dayanır.','SIMULATION · Results follow an ideal model.'))+'</p><p>'+esc(lab.desc())+'</p></section>';
    const host=view.querySelector('#mistakeLabEngine'), check=view.querySelector('#mistakeLabCheck');
    function retest(){
      check.hidden=false;
      check.innerHTML='<h2>'+esc(T('İlk soruya yeniden bak','Revisit the original question'))+'</h2><p>'+esc(T('Bu, başlangıçtaki sorunun tekrarıdır; farklı sorulara aktarımı tek başına ölçmez.','This repeats the original question; it does not by itself measure transfer to new questions.'))+'</p><div class="md">'+App.markdown.render(m.q||'')+'</div>'+ (Array.isArray(m.options)&&Number.isInteger(m.answer)?'<form id="mistakeLabRetest"><fieldset><legend>'+esc(T('Şimdi hangi seçeneği seçiyorsun?','Which option do you choose now?'))+'</legend>'+m.options.map((o,i)=>'<label class="mistake-lab-option"><input type="radio" name="choice" value="'+i+'" required><span>'+esc(String.fromCharCode(65+i)+') '+o)+'</span></label>').join('')+'</fieldset><button class="btn btn--primary">'+esc(T('Kontrol et ve kaydet','Check and save'))+'</button></form>':'<a class="btn" href="#/konular/'+esc(m.key||'')+'">'+esc(T('Konuya dön','Back to lesson'))+'</a>')+'<p id="mistakeLabFeedback" role="status"></p>';
      const form=check.querySelector('form');
      if(form) form.onsubmit=async e=>{
        e.preventDefault();if(disposed)return;
        const selected=Number(new FormData(form).get('choice')), btn=form.querySelector('button');btn.disabled=true;
        const attempt={choice:selected,correct:selected===m.answer,at:new Date().toISOString()};
        const next={...row,attempts:row.attempts.concat(attempt).slice(-20),completedAt:new Date().toISOString()};
        try{await App.db.put('meta',next);Object.assign(row,next);if(!disposed){const transfer=view.querySelector('#mistakeLabTransfer');transfer.hidden=false;await App.learningStudio.transfer(transfer,m,choice.id);}if(!disposed)check.querySelector('#mistakeLabFeedback').textContent=(attempt.correct?T('Bu soruyu doğru cevapladın.','You answered this question correctly.'):T('Cevabın anahtarla eşleşmedi. Deneyi ve açıklamayı yeniden incele.','Your choice differs from the answer key. Review the experiment and explanation.'))+' '+(m.explain||'');}
        catch(error){if(!disposed)check.querySelector('#mistakeLabFeedback').textContent=T('Kayıt tamamlanamadı. Yeniden deneyebilirsin.','Could not save. You can retry.');}
        finally{if(!disposed)btn.disabled=false;}
      };
    }
    instance=App.labs.mount(host,choice.id,choice.options);
    stopGuide=App.labInquiry.mount(view.querySelector('#mistakeLabGuide'),host,'mistake/'+m.id+'/'+choice.id,{onComplete:retest});
    App.hydrateIcons(view);
    return ()=>{disposed=true;stopGuide?.();instance?.destroy();};
  }
  App.mistakeLab={recommendations,button,render};
  App.router.register('yanlistan-deneye',render);
})();
