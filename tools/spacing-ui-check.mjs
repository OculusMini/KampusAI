// Görünüm taraması: birbirine yapışan kutular, alanına yapışan etiketler, başlığından kopan simgeler ve yatay taşma.
// node tools/spacing-ui-check.mjs            → sorun varsa hata verir
// SPACING_REPORT=1 node tools/spacing-ui-check.mjs → yalnız listeler
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {navigate,uiHarness} from './ui-harness.mjs';
const h=await uiHarness(),found=[];
const widths=(process.env.SPACING_WIDTHS||'390,1280').split(',').map(Number);
function scan(){
 const out=[],seen=new Set(),view=document.querySelector('#view');
 const add=(kind,el,extra='')=>{const id=kind+'|'+(el.id?'#'+el.id:el.tagName.toLowerCase()+'.'+[...el.classList].slice(0,3).join('.'))+(extra?' '+extra:'');if(!seen.has(id)){seen.add(id);out.push(id);}};
 const shown=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.opacity!=='0'&&!['absolute','fixed','sticky'].includes(s.position);};
 const boxed=el=>{const s=getComputedStyle(el);return parseFloat(s.borderTopWidth)>0&&s.borderTopStyle!=='none'&&parseFloat(s.borderBottomWidth)>0&&parseFloat(s.borderTopLeftRadius)>=8;};
 for(const el of view.querySelectorAll('*')){
  if(el.closest('svg,table,canvas,[role=radiogroup],[role=tablist],.katex')||!shown(el))continue;
  const next=el.nextElementSibling;
  if(next&&shown(next)&&!next.closest('svg')){
   const a=el.getBoundingClientRect(),b=next.getBoundingClientRect(),gap=b.top-a.bottom,over=Math.min(a.right,b.right)-Math.max(a.left,b.left);
   if(over>40&&gap>-2&&gap<5&&a.height>30&&b.height>30&&boxed(el)&&boxed(next))add('yapışık kutu',el,'→ '+(next.id?'#'+next.id:next.className).slice(0,50));
   if(over>40&&gap>-2&&gap<4&&el.matches('.input,.select,.field,.form-row,label:has(input,select)')&&next.matches('.field,.form-row,label'))add('yapışık alan',el,'→ '+(next.id?'#'+next.id:next.className).slice(0,50));
  }
  if(el.matches('.card__title,h2,h3')){
   const ico=el.querySelector(':scope > .ico, :scope > svg');
   if(ico&&shown(ico)){const range=document.createRange();let text=null;for(const n of el.childNodes)if((n.nodeType===3&&n.textContent.trim())||(n.nodeType===1&&n!==ico&&n.textContent.trim())){text=n;break;}
    if(text){range.selectNodeContents(text);const t=range.getClientRects()[0],i=ico.getBoundingClientRect();if(t&&t.top>=i.bottom-2)add('kopuk simge',el);}}
  }
 }
 if(document.documentElement.scrollWidth>innerWidth+1)add('yatay taşma',view);
 return out;
}
try{
 const first=await h.device();
 const routes=await first.page.evaluate(()=>[...new Set(['','araclar','ayarlar',...App.hub.TOOLS.map(t=>t[0]),...App.workspaceNavigation.sections.flatMap(s=>[s.id,...App.workspaceNavigation.members(s).map(c=>c[0])])])].filter(r=>r!=='sesli'&&App.workspaceNavigation.permitted(r)));
 await first.context.close();
 const queue=(process.env.SPACING_ROUTES?process.env.SPACING_ROUTES.split(','):routes).flatMap(r=>widths.map(w=>[r,w]));
 await Promise.all(Array.from({length:4},async()=>{
  const {page}=await h.device();await page.evaluate(()=>App.startup.dismiss());
  while(queue.length){const [route,width]=queue.shift();
   await page.setViewportSize({width,height:900});
   try{await navigate(page,route);await page.waitForTimeout(250);for(const id of await page.evaluate(scan))found.push({route:route||'(ana)',width,id});}
   catch(e){found.push({route,width,id:'açılmadı: '+e.message.split('\n')[0]});}
  }
 }));
 const by=new Map();for(const f of found){const k=f.id;by.set(k,[...(by.get(k)||[]),f.route+'@'+f.width]);}
 const lines=[...by].map(([k,v])=>k+'\n    '+v.join(', '));
 fs.writeFileSync(path.join(h.qa,'spacing.json'),JSON.stringify(Object.fromEntries(by),null,1));
 console.log(lines.join('\n')||'sorun yok');
 console.log(`Görünüm taraması: ${routes.length} sayfa × ${widths.join('/')} px, ${by.size} farklı bulgu.`);
 if(!process.env.SPACING_REPORT){assert.equal(by.size,0,'Yerleşim bulguları var');assert.deepEqual(h.errors,[]);}
}finally{await h.close();}
