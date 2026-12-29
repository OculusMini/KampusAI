/* preload.js — uygulama sayfasına güvenli, sınırlı bir köprü açar (window.desktopApp) */
"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopApp", {
  platform: process.platform,
  updates: {
    get:()=>ipcRenderer.invoke('update:get'),
    check:()=>ipcRenderer.invoke('update:check'),
    download:()=>ipcRenderer.invoke('update:download'),
    install:()=>ipcRenderer.invoke('update:install'),
    onProgress:fn=>{const handler=(event,value)=>fn(value);ipcRenderer.on('update:state',handler);return ()=>ipcRenderer.removeListener('update:state',handler);}
  },
  uiGpu: ipcRenderer.sendSync("gpu:get"),
  gpu: {
    set: (on) => ipcRenderer.invoke("gpu:set", !!on),
    status: () => ipcRenderer.invoke("gpu:status")
  },
  lan: {
    get: () => ipcRenderer.invoke("lan:get"),
    set: (on) => ipcRenderer.invoke("lan:set", !!on),
    regenerate: () => ipcRenderer.invoke("lan:regenerate")
  },
  /* Yapay zekayı bu bilgisayara indir (Qwen3.5-4B + bge-m3, Ollama gerekmez) */
  device: {
    status: () => ipcRenderer.invoke("cihaz:bilgi"),
    download: (v) => ipcRenderer.invoke("cihaz:indir", v),
    cancel: () => ipcRenderer.invoke("cihaz:vazgec"),
    start: () => ipcRenderer.invoke("cihaz:baslat"),
    remove: () => ipcRenderer.invoke("cihaz:sil"),
    onProgress: (fn) => {
      const h = (e, d) => fn(d);
      ipcRenderer.on("cihaz:ilerleme", h);
      return () => ipcRenderer.removeListener("cihaz:ilerleme", h);
    }
  }
});
