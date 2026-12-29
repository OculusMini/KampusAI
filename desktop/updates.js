"use strict";
// Manual download/install. electron-updater owns checksum/signature validation.
/** @param {{updater: any, version: string, enabled: boolean, publish?: (state: any) => void}} options */
function createUpdates({ updater, version, enabled, publish = () => {} }) {
  let state = { phase: enabled ? "idle" : "external", current: version, version: "", percent: 0 }, checking=null, downloading=null;
  const set = patch => { state={...state,...patch};publish({...state});return {...state}; };
  if(enabled){
    updater.autoDownload=false;updater.autoInstallOnAppQuit=false;updater.allowPrerelease=false;updater.allowDowngrade=false;
    updater.on('checking-for-update',()=>set({phase:'checking',error:''}));
    updater.on('update-available',info=>set({phase:'available',version:String(info.version||''),percent:0,error:''}));
    updater.on('update-not-available',()=>set({phase:'current',version:'',error:''}));
    updater.on('download-progress',p=>set({phase:'downloading',percent:Math.max(0,Math.min(100,Number(p.percent)||0))}));
    updater.on('update-downloaded',info=>set({phase:'ready',version:String(info.version||state.version),percent:100,error:''}));
    updater.on('error',()=>set({phase:'error',error:'update-failed'}));
  }
  const api={
    get:()=>({...state}),
    check(){
      if(!enabled || ['downloading','ready','installing'].includes(state.phase))return Promise.resolve(api.get());
      if(checking)return checking;
      set({phase:'checking',error:''});
      checking=Promise.resolve().then(()=>updater.checkForUpdates()).then(()=>api.get(),()=>set({phase:'error',error:'check-failed'})).finally(()=>{checking=null;});
      return checking;
    },
    download(){
      if(downloading)return downloading;
      if(!enabled || !['available','error'].includes(state.phase) || !state.version)return Promise.resolve(api.get());
      set({phase:'downloading',percent:0,error:''});
      downloading=Promise.resolve().then(()=>updater.downloadUpdate()).then(()=>api.get(),()=>set({phase:'error',error:'download-failed'})).finally(()=>{downloading=null;});
      return downloading;
    },
    install(){
      if(!enabled || state.phase!=='ready')return api.get();
      set({phase:'installing'});
      try{updater.quitAndInstall(false,true);}catch(error){set({phase:'error',error:'install-failed'});}
      return api.get();
    }
  };
  return api;
}
module.exports={createUpdates};
