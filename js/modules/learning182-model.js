/* Deterministic learning helpers. No model calls, invented scores or causal claims. */
(function(){
 const valid=q=>q && !q.demo && !String(q.id||'').startsWith('demo_') && !q.research && Number.isFinite(Date.parse(q.date)) && Array.isArray(q.questions);
 const answered=q=>Number.isInteger(q.chosen)&&q.chosen>=0;
 function observations(rows){return rows.filter(valid).flatMap(r=>r.questions.map(q=>({key:r.key,date:r.date,question:String(q.q||''),correct:q.chosen===q.answer,answered:answered(q),hints:Number(q.observation?.hintLevel)||0,phase:q.supportPhase||'standard',error:q.observation?.errorType||null})));}
 function support(rows,key){const recent=observations(rows.filter(x=>x.key===key)).filter(x=>x.answered).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);const independent=recent.filter(x=>x.correct&&!x.hints).length;return independent>=4?'independent':independent>=2?'light':'guided';}
 function report(rows){
  const items=observations(rows),attempts=items.filter(x=>x.answered),independent=attempts.filter(x=>!x.hints),assisted=attempts.filter(x=>x.hints>0);
  const rate=xs=>({n:xs.length,correct:xs.filter(x=>x.correct).length,rate:xs.length?xs.filter(x=>x.correct).length/xs.length:null});
  const delayed=[];
  const ordered=items.slice().sort((a,b)=>a.date.localeCompare(b.date));
  for(const row of ordered){if(!row.answered)continue;const previous=ordered.filter(x=>x.key===row.key && x.answered && x.question!==row.question && Date.parse(row.date)-Date.parse(x.date)>=7*86400000);if(previous.length)delayed.push(row);}
  const phases={};for(const phase of ['standard','guided','light','independent'])phases[phase]=rate(attempts.filter(x=>x.phase===phase));
  const recurrence={};
  for(let i=0;i<ordered.length;i++){const row=ordered[i];if(!row.error||row.correct)continue;const next=ordered.slice(i+1).find(x=>x.key===row.key&&x.question!==row.question&&x.error&&x.answered);if(!next)continue;const stat=recurrence[row.error] ||= {n:0,repeated:0};stat.n++;if(!next.correct&&next.error===row.error)stat.repeated++;}
  return {recurrence,quizzes:rows.filter(valid).length,total:rate(attempts),independent:rate(independent),assisted:rate(assisted),delayed:rate(delayed),phases};
 }
 function plan({minutes=40,recommendation,mistakes=[],quizzes=[],now=Date.now(),lessonLabel,examTopics=[],studyMethod}){
  minutes=[20,40,60].includes(+minutes)?+minutes:40;const tasks=[];
  const add=(id,title,href,reason)=>{if(!tasks.some(t=>t.href===href))tasks.push({id,title,href,reason});};
  const due=mistakes.filter(m=>!m.demo&&!m.mastered&&Number.isFinite(Date.parse(m.nextAt))&&Date.parse(m.nextAt)<=now);
  if(due.length)add('review','review','tekrar','due:'+due.length);
  if(recommendation&&!recommendation.complete&&recommendation.key){const key=recommendation.key;add('lesson','lesson','konular/'+key,recommendation.reason||'measured');add('practice','practice','test/'+key,'new-question');}
  for(const topic of examTopics){if(!topic.key||(!topic.wrong&&!topic.blank))continue;add('exam-'+topic.key,'lesson','konular/'+topic.key,'exam');if(tasks.length>=3)break;}
  if(tasks.length<3)add('learn','choose','konular','choose');if(tasks.length<3)add('plan','schedule','program/benim','schedule');if(tasks.length<3)add('reflect','mistakes','yanlislar','reflection');
  const chosen=tasks.slice(0,3),weights=chosen.length===3?[.25,.5,.25]:chosen.map(()=>1/chosen.length);let used=0;
  const planned=chosen.map((t,i)=>{const n=i===chosen.length-1?minutes-used:Math.floor(minutes*weights[i]);used+=n;return {...t,minutes:n,label:t.href.includes('/')?lessonLabel?.(t.href.split('/').slice(1).join('/'))||'':''};});
  const lesson=planned.findIndex(t=>t.id==='lesson'),practice=planned.findIndex(t=>t.id==='practice');
  if(studyMethod==='problem-first'&&lesson>=0&&practice>lesson)
    [planned[lesson],planned[practice]]=[planned[practice],planned[lesson]];
  return planned;
 }
 function connection(error,online=true){if(!online||error?.code==='offline')return 'offline';const code=error?.code;return ['quota','auth','no-key','model-missing','busy','timeout','device','net','aborted'].includes(code)?code:code?'unknown':'ready';}
 function validDraft(d,key){return d?.schema===1&&d.key===key&&Array.isArray(d.pool)&&d.pool.length>0&&d.pool.length<=40&&Array.isArray(d.questions)&&d.questions.every(q=>q&&typeof q.q==='string'&&Array.isArray(q.options)&&q.options.length>=2)&&d.questions.length>0&&d.questions.length<=10&&Array.isArray(d.answers)&&d.answers.length===d.questions.length&&d.answers.every((x,i)=>Number.isInteger(x)&&x>=-1&&x<d.questions[i].options.length)&&Number.isInteger(d.current)&&d.current>=0&&d.current<d.questions.length&&Array.isArray(d.observations)&&d.observations.length===d.questions.length&&d.observations.every(o=>o&&Number.isInteger(o.hintLevel)&&o.hintLevel>=0&&o.hintLevel<=3&&Array.isArray(o.hintEvents))&&Array.isArray(d.indices)&&d.indices.length===d.questions.length&&d.indices.every(i=>Number.isInteger(i)&&i>=0&&i<d.pool.length)&&Array.isArray(d.used)&&d.indices.every(i=>d.used.includes(i))&&d.used.every(i=>Number.isInteger(i)&&i>=0&&i<d.pool.length)&&typeof d.quizId==='string'&&Number.isFinite(d.ability)&&Number.isFinite(d.startAbility)&&Number.isFinite(Date.parse(d.at));}
 App.learning182Model={support,report,plan,connection,validDraft};
})();
