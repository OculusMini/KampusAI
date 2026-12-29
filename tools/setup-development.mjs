// Restore dependencies after extracting KampusAI.zip; never deploy or sign packages.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=path.resolve(import.meta.dirname,'..');
for(const folder of ['.','desktop','mobile','site']){
  const cwd=path.resolve(root,folder);
  const action=fs.existsSync(path.join(cwd,'package-lock.json'))?'ci':'install';
  console.log('Installing development dependencies: '+folder);
  const command=process.platform==='win32'?'npm.cmd':'npm';
  const result=spawnSync(command,[action,'--no-audit','--no-fund'],{cwd,stdio:'inherit',shell:process.platform==='win32',windowsHide:true});
  if(result.status!==0)throw new Error('Dependency installation failed in '+folder);
}
console.log('Dependencies ready. Use Baslat.bat (Windows) or baslat.sh (Linux).');
console.log('UI tests use Microsoft Edge on Windows. Other platforms need: npx playwright install chromium');
console.log('Android builds require Android Studio/SDK and the existing signing key; Linux remote builds need their SSH environment variables.');
