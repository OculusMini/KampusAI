#!/usr/bin/env node
// Local CI/CD; no GitHub publishing and no implicit production change.
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import crypto from 'node:crypto';
import {downloadNames} from './download-names.mjs';
import {buildLinuxWsl} from './wsl-release.mjs';
const root=path.resolve(import.meta.dirname,'..'),args=process.argv.slice(2),flag=name=>args.includes('--'+name);
const opt=(name,fallback='')=>{const i=args.indexOf('--'+name);return i>=0?args[i+1]:fallback;};
const version=opt('version');if(!/^\d+\.\d+\.\d+$/.test(version||''))throw new Error('Use --version x.y.z [--build] [--publish].');
const release=path.resolve(root,'releases',version),receipt=path.join(release,'classroom-gate.json');
fs.mkdirSync(release,{recursive:true});
function run(command,argv,cwd=root){const result=spawnSync(command,argv,{cwd,stdio:'inherit',env:process.env,windowsHide:true});if(result.status!==0)throw new Error(path.basename(command)+' failed');}
const node=argv=>run(process.execPath,argv);
function localPowerShell(args,options={}){
  const result=spawnSync('powershell.exe',['-NoLogo','-NoProfile','-ExecutionPolicy','Bypass',...args],{
    cwd:root,encoding:'utf8',windowsHide:true,stdio:options.capture?['ignore','pipe','pipe']:'inherit'
  });
  if(result.status!==0)throw new Error((result.stderr||result.stdout||'PowerShell failed').trim());
  return result.stdout||'';
}
async function waitForLocalApp(url,timeoutMs=30000){
  const until=Date.now()+timeoutMs;
  while(Date.now()<until){
    const response=await fetch(url,{signal:AbortSignal.timeout(1500)}).catch(()=>null);
    if(response?.ok){
      const html=await response.text();
      if(/<title>\s*Kamp.sAI\s*<\/title>/i.test(html)&&html.includes('id="app"'))return true;
      throw new Error('8765 portu KampüsAI yerine başka bir sayfaya yanıt veriyor; mevcut süreci kapatmadım.');
    }
    await new Promise(resolve=>setTimeout(resolve,500));
  }
  return false;
}
async function prepareLocalTestStack(){
  const appUrl=process.env.LOCAL_APP_ORIGIN||'http://localhost:8765/';
  const workerScript=path.join(root,'tools','local-workers.ps1');
  const before=localPowerShell(['-File',workerScript,'-Action','Status'],{capture:true});
  const initiallyReady=new Set(['server','admin'].filter(name=>before.split(/\r?\n/).some(line=>line.startsWith(name+' (')&&/: hazır\s*$/i.test(line))));
  const stopWorkers=['server','admin'].filter(name=>!initiallyReady.has(name));
  let appProcessId=0;
  try{
    localPowerShell(['-File',workerScript,'-Action','Start']);
    if(!await waitForLocalApp(new URL('index.html',appUrl).toString())){
      const appScript=path.join(root,'tools','sunucu.ps1');
      const pidText=localPowerShell(['-Command',"$p=Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') -ArgumentList @('-NoLogo','-NoProfile','-ExecutionPolicy','Bypass','-File','"+appScript+"','-NoBrowser') -WorkingDirectory '"+root+"' -WindowStyle Hidden -PassThru; $p.Id"],{capture:true});
      appProcessId=Number(pidText.trim().split(/\s+/).at(-1));
      if(!Number.isInteger(appProcessId)||appProcessId<1)throw new Error('Yerel uygulama sunucusu için süreç kimliği alınamadı.');
      if(!await waitForLocalApp(new URL('index.html',appUrl).toString()))throw new Error('8765 yerel uygulama sunucusu zamanında başlamadı.');
      console.log('Jarvis kapalı olsa da yerel uygulama test sunucusu geçici olarak başlatıldı.');
    }
  }catch(error){
    if(appProcessId)stopLocalApp(appProcessId);
    for(const name of stopWorkers)spawnSync('powershell.exe',['-NoLogo','-NoProfile','-ExecutionPolicy','Bypass','-File',workerScript,'-Action','Stop','-Worker',name],{cwd:root,windowsHide:true,stdio:'ignore'});
    throw error;
  }
  return()=>{
    if(appProcessId)stopLocalApp(appProcessId);
    for(const name of stopWorkers)localPowerShell(['-File',workerScript,'-Action','Stop','-Worker',name]);
  };
}
function stopLocalApp(pid){
  localPowerShell(['-Command',"$p=Get-CimInstance Win32_Process -Filter 'ProcessId="+pid+"' -ErrorAction SilentlyContinue; if($p -and $p.Name -match '^powershell(\\.exe)?$' -and $p.CommandLine -match 'sunucu\\.ps1' -and $p.CommandLine -match 'NoBrowser'){Stop-Process -Id "+pid+" -Force}"]);
}
function requirePackageChecks(report, linux = true) {
  for (const name of ['windowsPackagedStartup', 'apkSignatureV2V3', ...(linux ? ['linuxDebInstallAndStartup', 'linuxAppImageStartup'] : [])]) {
    if (!String(report.checks[name] || '').startsWith('passed')) throw new Error('Missing packaged verification: ' + name);
  }
}
const sourceHash = () => {
  const sum = crypto.createHash('sha256');
  function include(name) {
    sum.update(name.replaceAll('\\', '/'));
    sum.update(fs.readFileSync(path.join(root, name)));
  }
  function walk(dir) {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = path.join(dir, entry.name);
      if (['node_modules', 'dist', 'app', 'smoke', 'www', '.git', '.wrangler', '__pycache__'].includes(entry.name)) continue;
      if (entry.isDirectory()) walk(name);
      else if (dir.startsWith('assets') || dir.startsWith('mobile') || /\.(?:js|mjs|css|html|json|sh|py|pem)$/.test(entry.name))
        include(name);
    }
  }
  for (const dir of ['js', 'css', 'desktop', 'tools', 'assets', 'mobile/native', 'site/admin']) walk(dir);
  for (const name of ['index.html', 'package.json', 'CHANGELOG.md', 'sw.js', 'manifest.webmanifest', 'mobile/capacitor.config.json',
    'mobile/android/app/build.gradle', 'mobile/android/app/src/main/AndroidManifest.xml', 'site/site.config.js', 'site/wrangler.toml', 'site/pages/wrangler.toml']) include(name);
  include('site/admin/wrangler.toml');
  for (const name of fs.readdirSync(path.join(root,'server')).filter(n=>/\.(?:m?js|toml)$/.test(n)).sort()) include('server/'+name);
  for (const file of ['site/public/.well-known/assetlinks.json','site/public/sinif-daveti/index.html','site/public/sinif-daveti/davet.js','site/content/gizlilik.md']) include(file);
  return sum.digest('hex');
};
if(flag('publish')){
  const gate=JSON.parse(fs.readFileSync(receipt,'utf8'));
  if(gate.version!==version||gate.sourceSHA256!==sourceHash()||gate.status!=='passed')throw new Error('Source changed or verification missing. Rebuild and recheck before publishing.');
  const report=JSON.parse(fs.readFileSync(path.join(release,'checks.json'),'utf8'));
  requirePackageChecks(report);
  const butler=process.env.KAMPUSAI_BUTLER;if(!butler||!fs.existsSync(butler))throw new Error('Set KAMPUSAI_BUTLER to the official authenticated butler executable.');
  const channels = [
    ['windows-installer', `KampusAI-Kurulum-${version}.exe`, downloadNames.windows, 'windows-indirilen'],
    ['android-apk', `KampusAI-${version}.apk`, downloadNames.android, 'android-indirilen'],
    ['linux-pardus-amd64', `KampusAI-${version}-pardus-amd64.deb`, downloadNames.deb, 'linux-deb-indirilen'],
    ['linux-appimage-x86_64', `KampusAI-${version}-x86_64.AppImage`, downloadNames.appimage, 'linux-appimage-indirilen']
  ];
  const publish=['tools/yayinla.mjs','--surum',version,'--sadece-site','--linux-link','https://alposquix.itch.io/kampusai#download','--evet'];
  for(const [,name] of channels){
    const src=path.join(release,name),expected=report.files.find(f=>f.name===name);
    if(!expected||fs.statSync(src).size!==expected.bytes||crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex')!==expected.sha256)
      throw new Error('Release artifact differs from verified manifest: '+name);
  }
  // Deploy the admin Worker first: it owns the TeacherApplications Durable Object class.
  const wrangler = path.join(root, 'site', 'node_modules', 'wrangler', 'bin', 'wrangler.js');
  run(process.execPath, [wrangler, 'deploy'], path.join(root, 'site', 'admin'));
  const adminOrigin = 'https://kampusai-yonetim.alperenayleon-67a.workers.dev';
  const login = await fetch(adminOrigin + '/', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  const loginHtml = await login.text();
  if (login.status !== 200 || !loginHtml.includes('Yönetim girişi') || !loginHtml.includes('name="username"'))
    throw new Error('The deployed admin Worker did not serve its protected login page.');
  const privateRoute = await fetch(adminOrigin + '/ogretmenler', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
  const privateBody = await privateRoute.text();
  if (privateRoute.status !== 403 || !privateBody.includes('Yönetici hesabıyla giriş gerekli.'))
    throw new Error('The deployed admin Worker does not protect teacher applications.');
  console.log('Admin Worker deployed: login page is ready and unauthenticated teacher-application access is denied.');

  // The web app and Android invite links depend on the existing class API.
  if (!flag('skip-class-deploy')) run(process.execPath,[wrangler,'deploy'],path.join(root,'server'));
  const healthUrl=JSON.parse(fs.readFileSync(path.join(root,'js/config.js'),'utf8').match(/App\.config\s*=\s*(\{[^\r\n]*\})/)[1]).serverUrl+'/health';
  let classesReady=false;
  for(let attempt=0;attempt<5&&!classesReady;attempt++){
    const health=await fetch(healthUrl,{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():null).catch(()=>null);
    classesReady=health?.classroom===1 && !!(health?.providers?.gemini || health?.providers?.nvidia);
    if(!classesReady&&attempt<4)await new Promise(resolve=>setTimeout(resolve,3000));
  }
  if(!classesReady)throw new Error('The class API or at least one configured AI provider is not ready.');
  for(const [channel,name,publicName,option]of channels){
    const src=path.join(release,name),expected=report.files.find(f=>f.name===name);
    const upload=path.join(release,'itch-upload',channel),download=path.join(release,'itch-download',channel);fs.mkdirSync(upload,{recursive:true});
    for(const extra of fs.readdirSync(upload))if(extra!==publicName)throw new Error('Upload channel contains an unexpected file. Use a clean release directory.');
    fs.copyFileSync(src,path.join(upload,publicName));run(butler,['push',upload,'alposquix/kampusai:'+channel,'--userversion',version,'--fix-permissions']);
    fs.mkdirSync(path.dirname(download), {recursive:true});
    let verifiedDownload='';
    for(let attempt=0;attempt<4;attempt++){
      const candidate=fs.mkdtempSync(download+'-');
      try {run(butler,['fetch','alposquix/kampusai:'+channel,candidate]);const file=path.join(candidate,publicName);if(fs.statSync(file).size===expected.bytes&&crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')===expected.sha256){verifiedDownload=file;break;}}catch(error){if(attempt===3)throw error;}
      if(attempt<3)await new Promise(resolve=>setTimeout(resolve,5000*(attempt+1)));
    }
    if(!verifiedDownload)throw new Error('Published channel is not yet serving the verified artifact: '+name);
    publish.push('--'+option,verifiedDownload);
  }
  node(publish);
}else{
  if(flag('build')){
    if(!process.env.KAMPUSAI_KEYSTORE||!process.env.KAMPUSAI_KEYSTORE_PASS)throw new Error('Android signing environment is required for a complete build; never place the secret in a script.');
    // Set version metadata before fingerprinting so any later source edit invalidates the build.
    node(['tools/yayinla.mjs','--surum',version,'--atla','testler,web,windows,android,site','--evet']);
  }
  const testedSource=sourceHash();
  // Main suite includes the three new unit/HTTP/pipeline checks.
  const testCommands=[...JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).scripts.test.split(' && ').map(x=>x.replace(/^node /,'').trim()),'tools/syntax-check.mjs','tools/compat-check.mjs','tools/build-config-check.mjs','tools/service-worker-check.mjs','tools/teacher-mode-check.mjs','tools/admin-panel-check.mjs','site/admin/session.test.mjs','site/admin/connections.test.mjs','tools/teacher-local-e2e-check.mjs'];
  const stopTestStack=await prepareLocalTestStack();
  try{
    console.log('Yerel öğretmen sunucuları ve uygulama, yayın testleri için hazır.');
    for(const file of testCommands)node(file.split(' '));
    node(['tools/online-classroom-ui-check.mjs']);
    node(['tools/calculator-ui-check.mjs']);
    node(['tools/trigonometry-ui-check.mjs']);
    for(const file of ['startup-ui-check','release180-ui-check','release190-ui-check','yks-learning-ui-check','experience-ui-check','classroom-ui-check','all-features-ui-check','ai-session-ui-check','progressive-ui-check','teacher-application-ui-check','navigation-consolidation-ui-check','nested-menu-ui-check','mobile-performance-ui-check','v181-ui-check','bundle-check','learning182-ui-check','study-method-ui-check','refinement183-ui-check','focused-workspace-ui-check','training-contributions-ui-check','polish-ui-check','science-lab-ui-check','learning-hubs-ui-check','focus-goal-ui-check','auto-plan-ui-check'])node(['tools/'+file+'.mjs']);
  }finally{stopTestStack();}
  if(sourceHash()!==testedSource)throw new Error('Source changed while tests were running. Run the gate again.');
  if(flag('build')){
    node(['tools/yayinla.mjs','--surum',version,'--atla','testler,site','--evet']);
    const distro = opt('wsl');
    if (flag('no-linux')) console.log('Linux packages skipped: Windows and Android only.');
    else if (distro) buildLinuxWsl(root,release,version,distro);
    else run(process.env.PYTHON || 'python',['tools/build-linux-remote.py',version]);
    const reportPath=path.join(release,'checks.json'),report=JSON.parse(fs.readFileSync(reportPath,'utf8'));
    requirePackageChecks(report,!flag('no-linux'));
    Object.assign(report.checks,{sourceTests:'passed',syntaxAndCompatibility:'passed',uiTests:'passed: startup, 3-language experience, classroom, all routes, chat session, progressive quiz, teacher application, teacher review and research'});
    fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
    fs.writeFileSync(path.join(release,'SHA256SUMS.txt'),report.files.map(f=>f.sha256+'  '+f.name).join('\n')+'\n');
  }else node(['tools/build-web.mjs',path.join(release,'web-preview'),'--version',version]);
  if(sourceHash()!==testedSource)throw new Error('Source changed while packaging. Rebuild before publishing.');
  fs.writeFileSync(receipt,JSON.stringify({version,status:'passed',sourceSHA256:testedSource,checkedAt:new Date().toISOString(),note:flag('build')?'Tests and '+(flag('no-linux')?'Windows and Android':'all four platform')+' package checks passed; production unchanged.':'Tests and source gate only. Packaged Linux verification is separately required for production.'},null,2)+'\n');
  console.log('Prepared release gate: '+receipt+'; production unchanged.');
}
