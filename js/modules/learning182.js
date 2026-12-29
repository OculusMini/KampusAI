/* Additive 1.82 learning workflow; preserve the current theme and existing research protocols. */
(function(){
 const M=App.learning182Model,E=App.utils.esc,T=(tr,en,de)=>App.i18n.pick(tr,en,de);
 const route=()=>App.router.current().path;
 const label=key=>{const f=App.lessons.find(key);return f?App.L(f.outcome.title):'';};
 let lastError=null,lastMetrics=null;
 const messages={
 ready:['Bağlantı hazır; modelden yanıt alınması ayrıca sınanabilir.','Connection configured; model response can be tested separately.','Verbindung eingerichtet; Modellantwort separat testen.'],
 offline:['İnternet bağlantısı yok. İndirilmiş yerel modeli veya çevrimdışı dersleri kullanabilirsin.','No internet. Use an installed model or offline lessons.','Kein Internet. Nutze ein installiertes Modell oder Offline-Lerntexte.'],
 quota:['İnternet servisi kullanım sınırına ulaştı. Yenilenmesini bekle veya kurulu yerel modeli seç.','Online service quota reached. Wait for reset or select an installed local model.','Kontingent erreicht. Warte auf die Freigabe oder nutze ein installiertes Modell.'],
 auth:['Sağlayıcı erişimi reddetti. Seçili servis ve anahtarını bağlantı ayarlarından kontrol et.','Provider rejected access. Check the selected service and key.','Zugriff abgelehnt. Dienst und Schlüssel prüfen.'],
 'no-key':['Seçili servis için erişim bilgisi eksik. Hazır sunucuyu seçebilir veya kendi anahtarını girebilirsin.','Access details missing. Select the hosted service or enter your own key.','Zugangsdaten fehlen. Gehosteten Dienst wählen oder eigenen Schlüssel eingeben.'],
 'model-missing':['Seçili model artık bulunamıyor. Ayarlardan model listesini yenile.','Selected model no longer exists. Refresh the model list in settings.','Modell nicht verfügbar. Modellliste in den Einstellungen aktualisieren.'],
 busy:['Servis yoğun. Kısa süre sonra tekrar dene; soru taslağın korunur.','Service busy. Retry shortly; your question draft is preserved.','Dienst ausgelastet. Später erneut versuchen; dein Entwurf bleibt erhalten.'],
 timeout:['Yanıt süre sınırını aştı. Tekrar deneyebilir veya kurulu başka bir bağlantıyı seçebilirsin.','Response deadline exceeded. Retry or choose another configured connection.','Zeitlimit überschritten. Erneut versuchen oder eine andere Verbindung wählen.'],
 device:['Yerel motor hazır değil. Model indirmesini ve cihaz bağlantısını kontrol et.','Local engine not ready. Check the model download and device connection.','Lokales Modell nicht bereit. Download und Geräteverbindung prüfen.'],
 net:['Sunucuya ulaşılamadı. Ağını ve seçili servis adresini kontrol et.','Could not reach server. Check your network and service address.','Server nicht erreichbar. Netzwerk und Dienstadresse prüfen.'],
 aborted:['İstek durduruldu. Hazır olduğunda yeniden gönderebilirsin.','Request stopped. Send again when ready.','Anfrage gestoppt. Du kannst sie erneut senden.'],
 unknown:['İstek tamamlanamadı. Bağlantıyı test et veya ayarları kontrol et.','Request failed. Test the connection or inspect settings.','Anfrage fehlgeschlagen. Verbindung testen oder Einstellungen prüfen.']};
 const statusText=code=>T(...(messages[code]||messages.unknown));
 function recordConnection(error,metrics){lastError=error?{code:error.code||'unknown',at:Date.now()}:null;if(metrics)lastMetrics=metrics;}
 async function connection(view){
  App.setTitle(T('AI bağlantı merkezi','AI connection centre','KI-Verbindungszentrale'));
  let controller,disposed=false;
  const draw=(status)=>{if(disposed||!view.isConnected||route()!=='ai-baglanti')return;const code=status||M.connection(lastError,navigator.onLine!==false);const engine=App.engine.cloud();
   view.innerHTML='<div class="page page--narrow"><header class="page-head"><div><h1>'+E(T('AI bağlantı merkezi','AI connection centre','KI-Verbindungszentrale'))+'</h1><p>'+E(T('Bağlantıyı ve son isteği anlaşılır biçimde kontrol et.','Understand your connection and last request.','Verbindung und letzte Anfrage prüfen.'))+'</p></div></header><section class="card"><h2>'+E(engine.name||engine.id)+'</h2><p id="connectionStatus" role="status">'+E(statusText(code))+'</p><p class="hint">'+E(T('Bu ekran sorularını, fotoğraflarını veya anahtarlarını rapora eklemez. Test, seçili internet servisine yalnız küçük bir deneme sorusu gönderir.','No prompts, photos or keys are included in diagnostics. The test sends only a small sample question to your selected online service.','Keine Fragen, Fotos oder Schlüssel werden protokolliert. Der Test sendet nur eine kleine Beispielfrage an deinen Onlinedienst.'))+'</p><div class="mis__actions"><button class="btn btn--primary" id="connectionTest">'+E(T('Yanıt almayı test et','Test a response','Antwort testen'))+'</button><button class="btn" id="connectionSettings">'+E(T('Bağlantı ayarları','Connection settings','Verbindungseinstellungen'))+'</button><a class="btn" href="#/konular">'+E(T('Çevrimdışı dersler','Offline lessons','Offline-Lerntexte'))+'</a></div><div id="connectionMetrics" role="status"></div></section></div>';
   view.querySelector('#connectionSettings').onclick=()=>App.modules.aiSettings.open();
   const metric=view.querySelector('#connectionMetrics');if(lastMetrics)metric.textContent=T('Son deneme: ','Last test: ','Letzter Test: ')+lastMetrics.ms+' ms';
   view.querySelector('#connectionTest').onclick=async e=>{
    if(navigator.onLine===false){draw('offline');return;}
    e.target.disabled=true;controller?.abort();controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000),started=performance.now();
    view.querySelector('#connectionStatus').textContent=T('Yanıt bekleniyor…','Waiting for a response…','Warte auf Antwort…');
    try{await engine.prepare(controller.signal);const r=await engine.chat({model:engine.config().chatModel,sessionModel:true,messages:[{role:'user',content:'Reply only with the number: 2+3'}],options:{temperature:0},signal:controller.signal});if(disposed)return;if(!r.text?.trim())throw {code:'unknown'};recordConnection(null,{ms:Math.round(performance.now()-started)});draw('ready');view.querySelector('#connectionStatus').textContent=T('Sunucudan gerçek yanıt alındı.','A real response was received.','Echte Serverantwort erhalten.');}
    catch(err){if(disposed)return;recordConnection(controller.signal.aborted?{code:'timeout'}:err);draw();}finally{clearTimeout(timer);}
   };
  };draw();return ()=>{disposed=true;controller?.abort();};
 }
 function pct(v){return v.rate==null?T('Henüz ölçülmedi','Not measured','Noch nicht gemessen'):Math.round(v.rate*100)+'% ('+v.correct+'/'+v.n+')';}
 async function evidence(view){
  App.setTitle(T('Öğrenme kanıtı','Learning evidence','Lernnachweise'));
  const [rows,allMistakes,research]=await Promise.all([App.db.getAll('quizzes'),App.db.getAll('mistakes'),App.db.getAll('research')]);
  if(route()!=='ogrenme-kaniti')return;
  const mistakes=allMistakes.filter(x=>!x.demo),tags=new Map(mistakes.filter(x=>x.errType).map(x=>[x.key+'\n'+x.q,x.errType]));
  const enriched=rows.map(row=>({...row,questions:row.questions?.map(q=>({...q,observation:{...q.observation,errorType:tags.get(row.key+'\n'+q.q)||null}}))}));
  const r=M.report(enriched),hypotheses=research.filter(x=>!x.demo&&x.kind==='diagnostic'&&x.hypothesis).length,errors={};
  for(const x of mistakes)if(x.errType)errors[x.errType]=(errors[x.errType]||0)+1;
  const empty=T('Henüz ölçülmedi','Not measured yet','Noch nicht gemessen');
  const ratio=v=>v.rate==null?'<span>'+E(empty)+'</span>':'<span>'+Math.round(v.rate*100)+'%</span><small>'+v.correct+' / '+v.n+' '+E(T('doğru','correct','richtig'))+'</small>';
  const names={standard:T('Standart','Standard','Standard'),guided:T('Rehberli','Guided','Geführt'),light:T('Hafif destek','Light support','Leichte Hilfe'),independent:T('Bağımsız','Independent','Selbstständig'),concept:T('Kavram yanılgısı','Conceptual error','Begriffsfehler'),conceptual:T('Kavram yanılgısı','Conceptual error','Begriffsfehler'),arithmetic:T('İşlem hatası','Arithmetic error','Rechenfehler'),unit:T('Birim dönüşümü','Unit conversion','Einheitenumrechnung'),reading:T('Soruyu okuma','Reading the question','Aufgabenverständnis')};
  const kpi=(title,v,description)=>'<section class="card evidence-kpi"><h2>'+E(title)+'</h2><div class="evidence-kpi__value'+(v.rate==null?' is-empty':'')+'">'+E(v.rate==null?empty:Math.round(v.rate*100)+'%')+'</div><p>'+E(v.n?v.correct+' / '+v.n+' '+T('soruda doğru','questions correct','Aufgaben richtig'):T('Uygun bir test kaydı oluşunca burada görünür.','Appears when a qualifying test is recorded.','Erscheint nach einem passenden Testergebnis.'))+'</p><p>'+E(description)+'</p></section>';
  const repeats=Object.entries(r.recurrence);
  view.innerHTML='<div class="page evidence-page"><header class="page-head"><div><h1>'+E(T('Öğrenme kanıtı','Learning evidence','Lernnachweise'))+'</h1><p class="evidence-lead">'+E(T('Nasıl ilerlediğini gerçek çalışma kayıtlarından izle. Bu özeti öğretmeninle paylaşabilirsin.','Follow your progress using actual study records. You can share this summary with your teacher.','Verfolge deinen Fortschritt mit echten Lerndaten und teile diese Übersicht mit deiner Lehrkraft.'))+'</p></div></header>'+
   '<div class="evidence-actions"><button class="btn btn--primary" id="evidenceExport">'+App.icon('download')+E(T('Kimliksiz özeti indir','Download anonymous summary','Zusammenfassung ohne Namen herunterladen'))+'</button><a class="btn" href="#/ogretmen-modu">'+E(T('Öğretmen araçları','Teacher tools','Lehrkraft-Werkzeuge'))+App.icon('chevron-right')+'</a></div>'+
   '<div class="evidence-kpis">'+kpi(T('İpucusuz başarı','Without hints','Ohne Hinweise'),r.independent,T('Uygulamada ipucu açmadan çözdüğün sorular.','Questions solved without opening in-app hints.','Aufgaben ohne Hinweise in der App.'))+
   kpi(T('İpucuyla başarı','With hints','Mit Hinweisen'),r.assisted,T('En az bir ipucu kullandığın sorular.','Questions where you used at least one hint.','Aufgaben mit mindestens einem Hinweis.'))+
   kpi(T('Kalıcı öğrenme','Delayed recall','Langfristiges Lernen'),r.delayed,T('En az 7 gün sonra aynı kazanımdaki farklı soru.','A different question on the same outcome after at least 7 days.','Eine andere Aufgabe zum gleichen Lernziel nach mindestens 7 Tagen.'))+'</div>'+
   '<div class="evidence-columns"><section class="card evidence-section"><h2>'+E(T('Destek düzeyine göre','By support level','Nach Unterstützungsstufe'))+'</h2><p>'+E(T('Her düzeydeki doğru sayısı ve ölçülen soru sayısı.','Correct answers and measured questions at each level.','Richtige Antworten und gemessene Aufgaben je Stufe.'))+'</p><dl class="evidence-rows">'+Object.entries(r.phases).map(([key,v])=>'<div class="evidence-row"><dt>'+E(names[key]||key)+'</dt><dd>'+ratio(v)+'</dd></div>').join('')+'</dl></section>'+
   '<section class="card evidence-section"><h2>'+E(T('Hatalar tekrar ediyor mu?','Are errors recurring?','Wiederholen sich Fehler?'))+'</h2>'+
   (repeats.length?'<dl class="evidence-rows">'+repeats.map(([key,v])=>'<div class="evidence-row"><dt>'+E(names[key]||key)+'</dt><dd>'+v.repeated+' / '+v.n+'<small>'+E(T('tekrar / izlem','repeated / follow-ups','wiederholt / Folgeaufgaben'))+'</small></dd></div>').join('')+'</dl>':'<p class="evidence-empty">'+E(T('Henüz karşılaştırılabilir tekrar yok. Aynı kazanımda farklı ve etiketlenmiş bir soru çözdüğünde izlem başlayacak.','No comparable follow-up yet. Solve a different labelled question on the same outcome to begin tracking.','Noch keine vergleichbare Folgeaufgabe. Löse eine andere markierte Aufgabe zum gleichen Lernziel.'))+'</p>')+
   '<h2>'+E(T('Kayıtlı hata türleri','Recorded error types','Erfasste Fehlertypen'))+'</h2>'+
   (Object.keys(errors).length?'<dl class="evidence-rows">'+Object.entries(errors).map(([key,n])=>'<div class="evidence-row"><dt>'+E(names[key]||key)+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>':'<p>'+E(T('Henüz etiket yok.','No labels yet.','Noch keine Kategorien.'))+'</p>')+
   '<p class="hint">'+hypotheses+' '+E(T('tanısal hipotez kaydedildi.','diagnostic hypotheses recorded.','diagnostische Hypothesen erfasst.'))+'</p></section></div>'+
   '<details class="card evidence-notes"><summary>'+E(T('Bu rapor nasıl okunmalı?','How to read this report','So liest du diesen Bericht'))+'</summary><p>'+E(T('Yalnız bu profildeki gerçek kayıtlar kullanılır; demo ve araştırma verileri dışarıda tutulur. İpucusuz başarı yalnız uygulamadaki ipucu kullanımını ifade eder; dış yardım ölçülemez.','Only real records in this profile are used; demo and research data are excluded. Without hints only refers to in-app hints; outside help cannot be measured.','Nur echte Daten dieses Profils zählen; Demo- und Forschungsdaten sind ausgeschlossen. Ohne Hinweise bezieht sich nur auf die App; externe Hilfe wird nicht gemessen.'))+'</p><p>'+E(T('Destek grupları rastgele atanmadığından oranlar doğrudan yöntem karşılaştırması veya etki kanıtı değildir. Hata tekrarı aynı kazanımdaki sonraki farklı ve etiketli soruya göre hesaplanır. Öğrenci veya AI etiketleri ve tanısal hipotezler öğretmen doğrulaması sayılmaz.','Support groups are not randomly assigned, so rates do not prove an intervention effect. Recurrence uses the next different labelled question on the same outcome. Student or AI labels and diagnostic hypotheses are not teacher verification.','Die Gruppen sind nicht zufällig zugewiesen; Quoten belegen keine Wirkung. Wiederholung bezieht sich auf die nächste andere markierte Aufgabe zum gleichen Lernziel. Lernenden- und KI-Kategorien sowie Hypothesen sind nicht lehrkraftbestätigt.'))+'</p></details></div>';
  App.hydrateIcons(view);
  view.querySelector('#evidenceExport').onclick=()=>App.utils.downloadText('ogrenme-kaniti.json',JSON.stringify({schema:'kampusai.learning-evidence.v1',generatedAt:new Date().toISOString(),metrics:r,errorTypes:errors,diagnosticHypotheses:hypotheses,caveat:'Descriptive local profile metrics, not a causal comparison; no names or question texts.'},null,2),'application/json');
 }
 let serial=0;
 async function daily(page,token){
  const [recommendation,mistakes,exams,meta]=await Promise.all([App.study.recommend(),App.db.getAll('mistakes'),App.db.getAll('exams'),App.db.getAll('meta')]);if(token!==serial||!page.isConnected)return;
  const section=document.createElement('section');section.className='card upgrade180';section.id='daily182';
  const methodModel=App.studyMethodModel, method=methodModel.report(meta), dueMethod=methodModel.nextCheck(meta);
  page.querySelector('#today180')?.remove();(page.querySelector('#guided20')||page.querySelector('.page-head'))?.after(section);
  const titles={review:['Yanlışlarını tekrar et','Review your mistakes','Fehler wiederholen'],lesson:['Konuyu hatırla','Review the topic','Thema wiederholen'],practice:['Yeni sorularla çalış','Practise new questions','Neue Aufgaben üben'],choose:['Bir konu seç','Choose a topic','Thema auswählen'],schedule:['Çalışmanı planla','Plan your study','Lernen planen'],mistakes:['Yanlış defterini incele','Inspect mistake book','Fehlerheft ansehen']};
  function paint(){const minutes=App.prefs.get('dailyMinutes',40),tasks=M.plan({minutes,recommendation,mistakes,lessonLabel:label,examTopics:exams.filter(x=>!x.demo).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3).flatMap(x=>x.topics||[]),studyMethod:recommendation?.key?.split('/')[1]==='matematik'?method.preferred:null});
   section.innerHTML='<h2>'+E(T('Günlük çalışma planı','Daily study plan','Täglicher Lernplan'))+'</h2><div class="mis__actions">'+[20,40,60].map(n=>'<button class="btn'+(minutes===n?' btn--primary':'')+'" data-daily-minutes="'+n+'" aria-pressed="'+(minutes===n)+'">'+n+' '+E(T('dk','min','Min.'))+'</button>').join('')+'</div><ol>'+tasks.map(t=>'<li><a href="#/'+E(t.href)+'"><span>'+E(T(...titles[t.title]))+(t.label?' · '+E(t.label):'')+'</span> <small>'+t.minutes+' '+E(T('dk','min','Min.'))+' '+App.icon('chevron')+'</small></a><p class="hint">'+E(t.reason.startsWith('due:')?T('Zamanı gelen tekrarın var.','You have reviews due.','Wiederholungen sind fällig.'):t.reason.startsWith('study.')?App.t(t.reason,{pct:Math.round((recommendation?.accuracy||0)*100)}):t.reason==='exam'?T('Son denemendeki kazanım eşleştirmesine göre.','Based on outcome links in your recent exam.','Laut Lernzielen deiner letzten Prüfung.'):t.reason==='new-question'?T('Hatırladığını yeni bir soruyla kontrol et.','Check recall with a new question.','Erinnerung mit neuer Aufgabe prüfen.'):T('Mevcut kayıtlara göre önerilen başlangıç.','Suggested starting point from existing records.','Vorgeschlagener Einstieg anhand vorhandener Daten.'))+'</p></li>').join('')+'</ol><a class="btn" href="#/'+E(tasks[0].href)+'">'+E(T('İlk çalışmaya başla','Start first activity','Erste Aktivität starten'))+'</a><p class="hint">'+E(T('Süreler öneridir; tamamlandı sayılması için gerçek çalışma kaydı gerekir.','Durations are suggestions; actual records are needed to mark work complete.','Zeiten sind Vorschläge; nur echte Ergebnisse zählen als abgeschlossen.'))+'</p>';
   const methodAction=dueMethod?T('Bir hafta sonraki yöntemi ölç','Take your study-method follow-up','Lernmethode nach einer Woche prüfen'):T('Çalışma yöntemim','My study method','Meine Lernmethode');
   const methodLink=methodModel.route+(dueMethod?'/'+dueMethod:'');
   section.insertAdjacentHTML('beforeend','<div class="page-head__actions"><a class="btn" href="#/'+E(methodLink)+'">'+E(methodAction)+'</a>'+
    (method.preferred?'<span class="hint">'+E(T('Matematik çalışma sırası','Maths study order','Lernreihenfolge für Mathematik')+' · '+T(...methodModel.labels[method.preferred]))+'</span>':'')+'</div>');
   section.querySelectorAll('[data-daily-minutes]').forEach(b=>b.onclick=()=>{App.prefs.set('dailyMinutes',+b.dataset.dailyMinutes);paint();});
  }paint();
 }
 function resumeCard(page){const recent=App.prefs.get('learningLastActivity',null);if(!recent || !safeRoute(recent.path)||recent.path===route())return;const section=document.createElement('section');section.className='card upgrade180';section.id='resume182';section.innerHTML='<h2>'+E(T('Kaldığın yerden devam et','Continue where you left off','Weiterlernen'))+'</h2><p>'+E(recent.title||recent.path)+'</p><a class="btn" href="#/'+E(recent.path)+'">'+E(T('Devam et','Continue','Weiter'))+'</a>';(page.querySelector('#guided20')||page.querySelector('.page-head'))?.after(section);}
 const safeRoute=p=>typeof p==='string'&&/^(?:test|konular|bilim-lab)\/[\w/-]+$/.test(p)&&!p.includes('arastirma');
 let pendingSave=0,lastPath="",restoring=false;
 function savePosition(path=lastPath||route()){try{if(restoring)return;if(!safeRoute(path))return;const view=document.querySelector('#view'),fields=[];
  if(path.startsWith('bilim-lab/'))view?.querySelectorAll('input[type=number],input[type=range],select,textarea').forEach((el,i)=>{if(el.type==='password'||el.type==='file'||el.id==='scienceLabSection'||el.id==='virtualExperiment')return;fields.push({id:el.id,name:el.name,index:i,tag:el.tagName,type:el.type,value:el.value.slice(0,2000)});});
  const positions=App.prefs.get('learningPositions',{});positions[path]={scroll:document.querySelector('#main')?.scrollTop||view?.scrollTop||window.scrollY,fields,at:Date.now()};const keys=Object.keys(positions).sort((a,b)=>positions[b].at-positions[a].at);keys.slice(20).forEach(k=>delete positions[k]);App.prefs.set('learningPositions',positions);App.prefs.set('learningLastActivity',{path,title:document.title.split(' · ')[0],at:Date.now()});
 }catch(error){console.warn('Resume position unavailable');}}
 function restorePosition(path) {
  const rec=App.prefs.get('learningPositions',{})[path],view=document.querySelector('#view');
  if(!rec||!view)return;
  // Restore controls during the route event, before the page accepts the student's next input.
  if(path.startsWith('bilim-lab/')) {
   restoring=true;
   try {
    const controls=[...view.querySelectorAll('input[type=number],input[type=range],select,textarea')];
    for(const field of rec.fields||[]) {
     const el=field.id?document.getElementById(field.id):controls[field.index];
     if(!el||!view.contains(el)||el.tagName!==field.tag||el.type!==field.type||el.name!==field.name||
        el.id==='scienceLabSection'||el.id==='virtualExperiment'||el.value===field.value)continue;
     el.value=field.value;
     el.dispatchEvent(new Event('input',{bubbles:true}));
     el.dispatchEvent(new Event('change',{bubbles:true}));
    }
   } finally {restoring=false;}
  }
  if(rec.scroll>0) {
   const token=serial;
   requestAnimationFrame(()=>{
    if(token!==serial||route()!==path)return;
    const main=document.querySelector('#main');
    if(main)main.scrollTop=rec.scroll;
    view.scrollTop=rec.scroll;
    window.scrollTo(0,rec.scroll);
   });
  }
 }
 async function decorate(){const token=++serial,p=route();lastPath=p;const page=document.querySelector('#view .page');if(!page)return;
  if(p===''||p==='bugun')resumeCard(page);
  if(p==='bugun')await daily(page,token).catch(()=>{});
  if(token!==serial)return;
  if(p==='hakkinda') {const links=document.createElement('div');links.className='mis__actions';links.innerHTML='<a class="btn" href="#/ogrenme-kaniti">'+E(T('Öğrenme kanıtı raporu','Learning evidence report','Lernnachweise'))+'</a><a class="btn" href="#/ai-baglanti">'+E(T('AI bağlantı merkezi','AI connection centre','KI-Verbindungszentrale'))+'</a>';page.append(links);}
  restorePosition(p);
 }
 document.addEventListener('input',()=>{if(restoring)return;clearTimeout(pendingSave);const path=route();pendingSave=setTimeout(()=>{if(route()===path)savePosition(path);},350);});
 document.addEventListener('change',()=>{if(restoring)return;clearTimeout(pendingSave);savePosition();});
 document.addEventListener('scroll',()=>{clearTimeout(pendingSave);pendingSave=setTimeout(()=>savePosition(),250);},{capture:true,passive:true});
 window.addEventListener('pagehide',()=>savePosition());document.addEventListener('visibilitychange',()=>{if(document.hidden)savePosition();});
 window.addEventListener('da:route',decorate);
 App.router.register('ai-baglanti',connection);App.router.register('ogrenme-kaniti',evidence);
 App.learning182={recordConnection,safeRoute,savePosition,decorate,lastPath:()=>lastPath};
})();
