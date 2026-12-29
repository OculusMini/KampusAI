"use strict";
// Only the host selects an upstream. Clients cannot pass URLs, ports or credentials.
function createStationBackend({device, ollamaBase = "http://127.0.0.1:11434"}) {
  async function query(url, data, signal) {
    const response = await fetch(url,{method:data == null ? "GET" : "POST",headers:{"Content-Type":"application/json"},body:data == null ? undefined : JSON.stringify(data),signal});
    if (!response.ok) throw new Error("local model unavailable");
    const reader=response.body.getReader(),parts=[];let bytes=0;
    try{while(true){const next=await reader.read();if(next.done)break;bytes+=next.value.length;if(bytes>2000000){await reader.cancel();throw new Error("local response too large");}parts.push(next.value);}}
    finally{reader.releaseLock();}
    const raw = Buffer.concat(parts).toString("utf8");
    return JSON.parse(raw);
  }
  return async (endpoint,data,signal) => {
    let state = device && device.bilgi();
    if (state && state.kurulu) {
      if (!state.calisiyor && ["chat","embed","embeddings"].includes(endpoint)) { await device.baslat(); state = device.bilgi(); }
      const model = state.modeller.sohbet;
      if (endpoint === "version") return {version:"kampusai-station-1"};
      if (endpoint === "tags") return {models:[{name:model},{name:state.modeller.hafiza}]};
      if (endpoint === "ps") return {models:[]};
      if (endpoint === "show") return {capabilities:["completion","vision"]};
      if (endpoint === "chat") {
        if (!Array.isArray(data.messages) || data.messages.length > 40) throw new Error("invalid messages");
        const messages = data.messages.map(m => ({role:m.role,content:Array.isArray(m.images) && m.images.length ? [{type:"text",text:String(m.content || "")},...m.images.slice(0,2).map(img => ({type:"image_url",image_url:{url:"data:image/jpeg;base64,"+img}}))] : m.content}));
        const result = await query(device.adres("sohbet")+"/v1/chat/completions",{model,messages,stream:false,temperature:Math.max(0,Math.min(1,Number(data.options?.temperature) || .2)),max_tokens:Math.min(4096,Math.max(128,Number(data.options?.num_predict) || 2048))},signal);
        return {model,done:true,message:{role:"assistant",content:result.choices?.[0]?.message?.content || ""},eval_count:result.usage?.completion_tokens || 0};
      }
      const input = data.input || data.prompt;
      const result = await query(device.adres("hafiza")+"/v1/embeddings",{model:state.modeller.hafiza,input},signal);
      return endpoint === "embeddings" ? {embedding:result.data?.[0]?.embedding} : {embeddings:(result.data || []).map(x=>x.embedding)};
    }
    const payload = data && {...data,stream:false};
    if(payload)delete payload.kampusTask;
    if(endpoint==="chat")payload.options={temperature:Math.max(0,Math.min(1,Number(data.options?.temperature)||.2)),num_ctx:8192,num_predict:Math.min(4096,Math.max(128,Number(data.options?.num_predict)||2048))};
    return query(ollamaBase+"/api/"+endpoint,payload,signal);
  };
}
module.exports = { createStationBackend };
