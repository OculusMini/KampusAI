/* Offline map dimensions: real ETOPO relief for Turkey; a globe for world layers.
   Rendering is demand-driven. Source map layers, selections and 2D quizzes remain authoritative. */
(function(){
  const E=App.utils.esc,T=(tr,en,de)=>App.i18n.pick(tr,en,de||en);
  let active=null,terrainPromise=null;
  const embedded=new Map();
  function terrain(){
    if(!terrainPromise)terrainPromise=Promise.all([
      fetch('assets/atlas-tr/terrain.json').then(r=>{if(!r.ok)throw Error('Terrain metadata');return r.json();}),
      fetch('assets/atlas-tr/terrain.bin').then(r=>{if(!r.ok)throw Error('Terrain data');return r.arrayBuffer();})
    ]).then(([meta,buffer])=>{
      if(buffer.byteLength!==meta.columns*meta.rows*2)throw Error('Terrain size');
      const view=new DataView(buffer),values=new Int16Array(meta.columns*meta.rows);
      for(let i=0;i<values.length;i++)values[i]=view.getInt16(i*2,true);
      return {meta,values};
    }).catch(e=>{terrainPromise=null;throw e;});
    return terrainPromise;
  }
  function elevation(data,lon,lat){
    const m=data.meta,x=Math.max(0,Math.min(m.columns-1,(lon-m.west)/(m.east-m.west)*(m.columns-1))),
      y=Math.max(0,Math.min(m.rows-1,(m.north-lat)/(m.north-m.south)*(m.rows-1))),
      a=Math.floor(x),b=Math.floor(y),c=Math.min(m.columns-1,a+1),d=Math.min(m.rows-1,b+1),u=x-a,v=y-b,
      z=(i,j)=>data.values[j*m.columns+i];
    return (z(a,b)*(1-u)+z(c,b)*u)*(1-v)+(z(a,d)*(1-u)+z(c,d)*u)*v;
  }
  function asData(url){
    if(embedded.has(url))return embedded.get(url);
    const promise=fetch(url).then(r=>{if(!r.ok)throw Error('Map image');return r.blob();}).then(blob=>new Promise((resolve,reject)=>{
      const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=reject;fr.readAsDataURL(blob);
    }));
    embedded.set(url,promise);promise.catch(()=>embedded.delete(url));return promise;
  }
  async function texture(svg,dims,world,low){
    const clone=svg.cloneNode(true),originals=[svg,...svg.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
    const props=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','opacity','font-family','font-size','font-weight','text-anchor','paint-order','display','visibility'];
    copies.forEach((node,i)=>{
      const cs=getComputedStyle(originals[i]);props.forEach(k=>node.style.setProperty(k,cs.getPropertyValue(k)));
      node.removeAttribute('tabindex');node.removeAttribute('role');
    });
    clone.style.removeProperty('display');clone.removeAttribute('hidden');clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
    clone.setAttribute('viewBox','0 0 '+dims.w+' '+dims.h);clone.setAttribute('width',dims.w*2);clone.setAttribute('height',dims.h*2);
    await Promise.all([...clone.querySelectorAll('image')].map(async node=>{
      const url=node.getAttribute('href')||node.getAttribute('xlink:href');if(url&&!url.startsWith('data:')){node.removeAttribute('xlink:href');node.setAttribute('href',await asData(new URL(url,document.baseURI).href));}
    }));
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'}));
    try{
      const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Map texture'));im.src=url;});
      const canvas=document.createElement('canvas');canvas.width=Math.round(dims.w*(low?1:2));canvas.height=Math.round(dims.h*(low?1:2));
      const cx=canvas.getContext('2d');cx.fillStyle='#194e68';cx.fillRect(0,0,canvas.width,canvas.height);cx.drawImage(img,0,0,canvas.width,canvas.height);
      if(!world)return canvas;
      // Equal Earth SVG -> equirectangular globe texture, preserving the selected layer.
      const globe=document.createElement('canvas');globe.width=low?1024:2048;globe.height=globe.width/2;
      const g=globe.getContext('2d');g.fillStyle='#194e68';g.fillRect(0,0,globe.width,globe.height);
      for(let row=0;row<globe.height;row++){
        const lat=90-(row+.5)/globe.height*180,left=App.harita.pworld(-180,lat),right=App.harita.pworld(180,lat);
        const sy=Math.max(0,Math.min(canvas.height-1,left[1]/dims.h*canvas.height));
        g.drawImage(canvas,left[0]/dims.w*canvas.width,sy,(right[0]-left[0])/dims.w*canvas.width,1,0,row,globe.width,1);
      }return globe;
    }finally{URL.revokeObjectURL(url);}
  }
  async function create(host,{svg,map,layer,pick}){
    const low=innerWidth<700||(navigator.deviceMemory&&navigator.deviceMemory<=4)||App.prefs.get('lab3dQuality')==='low';
    const [THREE,data]=await Promise.all([App.lab3d.load(),map==='tr'?terrain():null]);
    if(!host.isConnected)throw Error('Map closed');
    const world=map==='dunya',dims=world?App.data.mapWorld:App.data.mapTR;
    const canvasTexture=new THREE.CanvasTexture(await texture(svg,dims,world,low));
    canvasTexture.colorSpace=THREE.SRGBColorSpace;canvasTexture.encoding=THREE.sRGBEncoding;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:!low,alpha:false,powerPreference:low?'low-power':'default'});}
    catch(error){canvasTexture.dispose();throw error;}
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1.25:2));
    renderer.setClearColor('#0b202a',1);renderer.outputEncoding=THREE.sRGBEncoding;
    const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',T('Etkileşimli 3D harita; oklarla döndür, artı ve eksi ile yakınlaştır.','Interactive 3D map; arrow keys rotate, plus and minus zoom.','Interaktive 3D-Karte; Pfeiltasten drehen, Plus und Minus zoomen.'));
    host.append(canvas);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.1,1000);
    scene.add(new THREE.HemisphereLight(0xd7efff,0x344139,1.45));
    const light=new THREE.DirectionalLight(0xffffff,.9);light.position.set(-30,80,40);scene.add(light);
    const material=new THREE.MeshStandardMaterial({map:canvasTexture,roughness:.92,metalness:0,side:THREE.DoubleSide});
    let mesh,baseHeights=null,exaggeration=12,water=null;
    if(world)mesh=new THREE.Mesh(new THREE.SphereGeometry(25,low?64:128,low?40:80),material);
    else{
      const cols=low?248:496,rows=low?108:215,positions=new Float32Array(cols*rows*3),uv=new Float32Array(cols*rows*2),indices=[],p=App.data.mapTR.proj;
      baseHeights=new Float32Array(cols*rows);
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const k=j*cols+i,u=i/(cols-1),v=j/(rows-1),h=elevation(data,p[0]+u*dims.w/p[2],p[1]-v*dims.h/p[3]);
        baseHeights[k]=h*.000065;
        positions[k*3]=(u-.5)*100;positions[k*3+1]=baseHeights[k]*exaggeration;positions[k*3+2]=(v-.5)*100*dims.h/dims.w;
        uv[k*2]=u;uv[k*2+1]=1-v;
        if(i<cols-1&&j<rows-1){const a=k,b=k+1,c=k+cols,d=c+1;indices.push(a,c,b,b,c,d);}
      }
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
      geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
      mesh=new THREE.Mesh(geometry,material);
      water=new THREE.Mesh(new THREE.PlaneGeometry(100,100*dims.h/dims.w),new THREE.MeshPhongMaterial({color:0x3d9ebb,transparent:true,opacity:layer==='batimetri'?.18:.45,depthWrite:false,side:THREE.DoubleSide}));
      water.rotation.x=-Math.PI/2;water.position.y=.015;scene.add(water);
    }
    scene.add(mesh);
    let yaw=world?.35:0,pitch=world?.18:.85,distance=world?92:125,target=new THREE.Vector3(),frame=0,disposed=false;
    const events=new AbortController(),ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),pointers=new Map();
    let moving=false,last=null,pinch=null;
    const listen=(el,name,fn,options={})=>el.addEventListener(name,fn,{...options,signal:events.signal});
    function paint(){
      frame=0;if(disposed||document.hidden||!host.getClientRects().length)return;
      camera.position.set(target.x+distance*Math.sin(yaw)*Math.cos(pitch),target.y+distance*Math.sin(pitch),target.z+distance*Math.cos(yaw)*Math.cos(pitch));
      camera.lookAt(target);renderer.render(scene,camera);
    }
    function invalidate(){if(!disposed&&!frame)frame=requestAnimationFrame(paint);}
    function size(){const r=host.getBoundingClientRect();if(r.width<1||r.height<1)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();invalidate();}
    const resize=new ResizeObserver(size);resize.observe(host);
    function zoom(mult){distance=Math.max(world?36:22,Math.min(world?170:260,distance*mult));invalidate();}
    function reset(){target.set(0,0,0);yaw=world?.35:0;pitch=world?.18:.85;distance=world?92:125;invalidate();}
    const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
    function select(e){
      const r=canvas.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
      ray.setFromCamera(mouse,camera);const hit=ray.intersectObject(mesh)[0];if(!hit?.uv)return;
      const u=hit.uv.x,v=hit.uv.y;
      const xy=world?App.harita.pworld(u*360-180,v*180-90):[u*dims.w,(1-v)*dims.h];
      pick(...xy);
      if(data){const p=App.data.mapTR.proj,lon=p[0]+xy[0]/p[2],lat=p[1]-xy[1]/p[3],z=Math.round(elevation(data,lon,lat));
        host.parentElement.querySelector('[data-terrain-point]').textContent=lat.toFixed(2)+App.i18n.pick('° K · ','° N · ','° N · ')+lon.toFixed(2)+App.i18n.pick('° D · ≈ ','° E · ≈ ','° O · ≈ ')+z.toLocaleString(App.i18n.lang)+' m';
      }invalidate();
    }
    listen(canvas,'pointerdown',e=>{if(e.button>2)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});last={x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey};moving=false;if(pointers.size===2){pinch=gap();moving=true;}});
    listen(canvas,'pointermove',e=>{
      if(!pointers.has(e.pointerId))return;
      const prev=last;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===2){const d=gap();if(pinch&&d)zoom(pinch/d);pinch=d;moving=true;return;}
      if(!prev)return;const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
      if(Math.abs(dx)+Math.abs(dy)>2)moving=true;
      if(prev.pan&&!world){target.x-=dx*distance/900;target.z-=dy*distance/900;target.clamp(new THREE.Vector3(-45,-5,-20),new THREE.Vector3(45,5,20));}
      else{yaw-=dx*.007;pitch=Math.max(world?-1.3:.12,Math.min(1.48,pitch+dy*.007));}
      last={x:e.clientX,y:e.clientY,pan:prev.pan};invalidate();
    });
    const end=e=>{if(!pointers.has(e.pointerId))return;if(!moving&&pointers.size===1)select(e);pointers.delete(e.pointerId);pinch=null;last=null;};
    listen(canvas,'pointerup',end);listen(canvas,'pointercancel',()=>{pointers.clear();last=pinch=null;});
    listen(canvas,'lostpointercapture',e=>{pointers.delete(e.pointerId);last=pinch=null;});
    listen(canvas,'contextmenu',e=>e.preventDefault());listen(canvas,'wheel',e=>{e.preventDefault();zoom(e.deltaY<0?.9:1.1);},{passive:false});
    listen(canvas,'dblclick',reset);
    listen(canvas,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home','0'].includes(e.key))return;e.preventDefault();
      if(e.key==='+'||e.key==='=')zoom(.8);else if(e.key==='-')zoom(1.25);else if(e.key==='Home'||e.key==='0')reset();
      else{yaw+=e.key==='ArrowLeft'?.15:e.key==='ArrowRight'?-.15:0;pitch=Math.max(world?-1.3:.12,Math.min(1.48,pitch+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0)));invalidate();}
    });
    listen(document,'visibilitychange',invalidate);
    size();
    return {
      mesh,renderer,reset,zoom,invalidate,
      exaggerate(value){if(!baseHeights)return;exaggeration=value;const p=mesh.geometry.attributes.position;for(let i=0;i<baseHeights.length;i++)p.setY(i,baseHeights[i]*value);p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();invalidate();},
      wire(value){material.wireframe=value;invalidate();},
      destroy(){if(disposed)return;disposed=true;events.abort();resize.disconnect();cancelAnimationFrame(frame);scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of [].concat(o.material)){m.map?.dispose();m.dispose();}}});renderer.dispose();renderer.forceContextLoss();canvas.remove();},
      details:{vertices:mesh.geometry.attributes.position.count,source:data?.meta.source||'Existing world layer on a sphere'}
    };
  }
  function bind({view,svg,map,layer,tap}){
    active?.destroy();
    const stage=view.querySelector('#mpStage'),world=map==='dunya',dims=world?App.data.mapWorld:App.data.mapTR;
    const controls=document.createElement('section');controls.className='mp-dimensions';
    controls.innerHTML='<div class="mp-dimensions__choice" role="group" aria-label="'+E(T('Harita görünümü','Map dimension','Kartenansicht'))+'">'+
      '<button class="btn btn--primary" type="button" data-map-dimension="2d" aria-pressed="true">2D · '+E(T('Harita','Map','Karte'))+'</button>'+
      '<button class="btn" type="button" data-map-dimension="3d" aria-pressed="false">3D · '+E(world?T('Dünya küresi','Globe','Globus'):T('Yeryüzü','Terrain','Gelände'))+'</button></div>'+
      '<p class="hint" data-dimension-status aria-live="polite">'+E(T('Görünümü seç. Katmanların ve bilgi kartların korunur.','Choose a view. Layers and information cards are preserved.','Wähle eine Ansicht. Ebenen und Infokarten bleiben erhalten.'))+'</p>';
    stage.parentElement.before(controls);
    const panel=document.createElement('div');panel.className='mp-three-panel';panel.hidden=true;
    panel.innerHTML='<div class="mp-three-host"></div><div class="mp-three-tools"><div class="mp-three-zoom"><button class="btn" type="button" data-3d-zoom="in" aria-label="'+E(T('Yakınlaştır','Zoom in','Vergrößern'))+'">+</button><button class="btn" type="button" data-3d-zoom="out" aria-label="'+E(T('Uzaklaştır','Zoom out','Verkleinern'))+'">−</button><button class="btn" type="button" data-3d-zoom="reset">'+E(T('Görünümü sıfırla','Reset view','Ansicht zurücksetzen'))+'</button></div>'+
      (!world?'<label>'+E(T('Dikey büyütme','Vertical exaggeration','Höhenüberhöhung'))+' <output data-terrain-scale>12×</output><input type="range" min="1" max="24" value="12" step="1" aria-label="'+E(T('Dikey büyütme','Vertical exaggeration','Höhenüberhöhung'))+'"></label>':'')+
      '<label class="mp-three-wire"><input type="checkbox"> '+E(T('Üçgen ağını göster','Show mesh','Dreiecksnetz anzeigen'))+'</label></div><p class="hint mp-three-help">'+E(T('Sürükle: döndür · İki parmak / tekerlek: yakınlaştır · Dokun: bilgi · Klavye: oklar, + / −, Home.','Drag: rotate · Pinch / wheel: zoom · Tap: info · Keyboard: arrows, + / −, Home.','Ziehen: drehen · Zwei Finger / Mausrad: zoomen · Tippen: Infos · Tastatur: Pfeile, + / −, Pos1.'))+'</p>'+
      (!world?'<p class="hint mp-three-source">NOAA ETOPO 2022 · ≈ 3 km · '+E(T('Yükselti genelleştirilmiştir; dikey büyütme yalnız görünümü değiştirir. Ölçüm ve navigasyon için kullanılmaz.','Generalised elevations; exaggeration affects display only. Not for surveying or navigation.','Generalisierte Höhen; Überhöhung ändert nur die Darstellung. Nicht für Vermessung oder Navigation.'))+' <output data-terrain-point></output></p>':'');
    stage.after(panel);
    const host=panel.querySelector('.mp-three-host'),status=controls.querySelector('[data-dimension-status]'),abort=new AbortController();
    let instance=null,epoch=0,mode='2d',dead=false;
    const hitCanvas=document.createElement('canvas').getContext('2d');
    function pick(x,y){
      const nodes=[...svg.querySelectorAll('[data-k]')].reverse();let target=null;
      for(const n of nodes){try{
        if(n.tagName==='path'){const p=new Path2D(n.getAttribute('d'));hitCanvas.lineWidth=10;if(hitCanvas.isPointInPath(p,x,y)||hitCanvas.isPointInStroke(p,x,y)){target=n;break;}}
        else if(n.tagName==='circle'){if(Math.hypot(x-Number(n.getAttribute('cx')),y-Number(n.getAttribute('cy')))<Number(n.getAttribute('r'))+5){target=n;break;}}
      }catch(ignore){}}
      if(target)tap(target);
    }
    async function change(next){
      const token=++epoch;instance?.destroy();instance=null;
      mode=next;stage.hidden=false;panel.hidden=next!=='3d';
      controls.querySelectorAll('[data-map-dimension]').forEach(b=>{const on=b.dataset.mapDimension===next;b.setAttribute('aria-pressed',String(on));b.classList.toggle('btn--primary',on);});
      if(next==='2d'){App.prefs.set('mapDimension-'+map,'2d');status.textContent=T('2D harita açık.','2D map ready.','2D-Karte bereit.');return;}
      status.textContent=T('3D harita hazırlanıyor…','Preparing 3D map…','3D-Karte wird vorbereitet…');
      host.textContent='';const range=panel.querySelector('input[type=range]');if(range){range.value='12';panel.querySelector('[data-terrain-scale]').value='12×';}panel.querySelector('input[type=checkbox]').checked=false;
      try{
        const scene=await create(host,{svg,map,layer,pick});
        if(dead||epoch!==token){scene.destroy();return;}
        instance=scene;stage.hidden=true;App.prefs.set('mapDimension-'+map,'3d');
        status.textContent=world?T('Seçili katman kürenin üzerinde. Bir yere dokunarak incele.','Selected layer on the globe. Tap a location to inspect it.','Gewählte Ebene auf dem Globus. Tippe einen Ort an.'):T('Gerçek yükselti modeli hazır. Yüzeyi döndür, bir yere dokun ve yüksekliğini incele.','Real terrain ready. Rotate, tap a location and inspect its elevation.','Echtes Gelände bereit. Drehe die Karte und tippe einen Ort an.');
        controls.dataset.ready='true';
      }catch(error){if(dead||token!==epoch)return;await change('2d');status.textContent=T('Bu cihazda 3D açılamadı. 2D haritayla devam edebilirsin.','3D could not open on this device. The 2D map remains available.','3D konnte nicht geöffnet werden. Die 2D-Karte bleibt verfügbar.');}
    }
    controls.addEventListener('click',e=>{const b=e.target.closest('[data-map-dimension]');if(b)change(b.dataset.mapDimension);},{signal:abort.signal});
    panel.addEventListener('click',e=>{const z=e.target.closest('[data-3d-zoom]')?.dataset['3dZoom'];if(z==='reset')instance?.reset();else if(z)instance?.zoom(z==='in'?.8:1.25);},{signal:abort.signal});
    panel.querySelector('input[type=range]')?.addEventListener('input',e=>{panel.querySelector('[data-terrain-scale]').value=e.target.value+'×';instance?.exaggerate(+e.target.value);},{signal:abort.signal});
    panel.querySelector('input[type=checkbox]').addEventListener('change',e=>instance?.wire(e.target.checked),{signal:abort.signal});
    // Quizzes keep their exact 2D hit targets; switching to a quiz returns to 2D.
    view.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>change('2d'),{signal:abort.signal}));
    view.querySelectorAll('[data-sub]').forEach(b=>b.addEventListener('click',()=>{if(mode==='3d')change('3d');},{signal:abort.signal}));
    const observer=new MutationObserver(()=>{if(instance)instance.invalidate();});observer.observe(svg,{subtree:true,attributes:true,attributeFilter:['class']});
    function destroy(){if(dead)return;dead=true;++epoch;abort.abort();observer.disconnect();instance?.destroy();instance=null;window.removeEventListener('hashchange',destroy);if(active===api)active=null;}
    const api={destroy,change,get instance(){return instance;},get mode(){return mode;}};
    active=api;window.addEventListener('hashchange',destroy,{once:true});
    if(App.prefs.get('mapDimension-'+map,'2d')==='3d')change('3d');
    return api;
  }
  App.map3d={bind,terrain,elevation,get active(){return active;}};
})();