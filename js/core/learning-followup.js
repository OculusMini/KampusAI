/* Separate transfer/retention records; never modifies quiz or mastery scores. */
(function(){
  const WEEK=7*86400000, prefix='learningFollowup:';
  const idFor=(mistakeId,topic)=>prefix+encodeURIComponent(mistakeId)+':'+topic;
  const due=(row,now=Date.now())=>row?.kind==='learning-followup'&&!row.completedAt&&Number.isFinite(row.dueAt)&&row.dueAt<=now;
  async function schedule(mistakeId,topic,question,attempt,now=Date.now()){
    if(!mistakeId||!topic||!question?.q||!Array.isArray(question.options)||!Number.isInteger(question.answer)||question.answer<0||question.answer>=question.options.length||!Number.isFinite(now))throw Error('followup');
    const id=idFor(mistakeId,topic),previous=await App.db.get('meta',id);
    if(previous)return previous;
    const row={id,kind:'learning-followup',mistakeId,topic,question:JSON.parse(JSON.stringify(question)),createdAt:now,dueAt:now+WEEK,immediate:attempt,attempts:[]};
    await App.db.put('meta',row);return row;
  }
  async function answer(id,choice,now=Date.now()){
    const row=typeof id==='string'?await App.db.get('meta',id):null;
    if(!due(row,now)||!Number.isInteger(choice)||choice<0||choice>=row.question.options.length)throw Error('not-due');
    const next={...row,attempts:[...(row.attempts||[]),{choice,correct:choice===row.question.answer,at:now}].slice(-20),completedAt:now};
    await App.db.put('meta',next);return next;
  }
  const list=async(now=Date.now())=>(await App.db.getAll('meta')).filter(r=>due(r,now)).sort((a,b)=>a.dueAt-b.dueAt);
  App.learningFollowup={WEEK,idFor,due,schedule,answer,list};
})();
