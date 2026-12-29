"""Build + smoke-test Linux artifacts on a preconfigured Debian 12 SSH runner.
Uses system OpenSSH, pinned known_hosts and key files, never passwords in argv.
"""
from pathlib import Path
import hashlib, ipaddress, json, os, re, shutil, subprocess, sys, tarfile
root = Path(__file__).resolve().parent.parent
version = sys.argv[1]
if not re.fullmatch(r'\d+\.\d+\.\d+', version): raise ValueError('Invalid version')
host = os.environ['KAMPUSAI_LINUX_HOST']
address = ipaddress.ip_address(host)
if not (address.is_private or address.is_loopback): raise ValueError('Use a private Linux runner address')
user = os.environ['KAMPUSAI_LINUX_USER']
if not re.fullmatch(r'[a-z_][a-z0-9_-]{0,30}', user): raise ValueError('Invalid runner user')
port = str(int(os.environ.get('KAMPUSAI_LINUX_PORT','22')))
identity = str(Path(os.environ['KAMPUSAI_LINUX_KEY']).resolve(strict=True))
known = str(Path(os.environ['KAMPUSAI_LINUX_KNOWN_HOSTS']).resolve(strict=True))
release = root/'releases'/version
release.mkdir(parents=True, exist_ok=True)
archive = release/'linux-source.tar.gz'
with tarfile.open(archive,'w:gz') as tar:
    for name in ['package.json','package-lock.json','main.js','preload.js','server.js','device.js','updates.js','audit.js','station.js','station-backend.js','build/icon.png','app']:
        tar.add(root/'desktop'/name,arcname='desktop/'+name)
    for name in ['build-linux.sh','llama-linux.sh']:
        tar.add(root/'tools'/name,arcname='tools/'+name)
opts = ['-i', identity, '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'UserKnownHostsFile='+known]
target = user+'@'+host
def ssh(command): subprocess.run(['ssh',*opts,'-p',port,target,command],check=True)
def scp(source,destination): subprocess.run(['scp',*opts,'-P',port,source,destination],check=True)
scp(str(archive),target+':/tmp/kampusai-source-'+version+'.tar.gz')
# Values interpolated below are strictly validated numeric versions, never free-form shell text.
command = f'''set -eu
export PATH="$HOME/node/bin:$PATH"
mkdir -p "$HOME/kampusai-release"
work=$(mktemp -d "$HOME/kampusai-release/build-{version}.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
tar -xzf /tmp/kampusai-source-{version}.tar.gz -C "$work"
if [ -d "$HOME/kampusai-release/llama-linux" ]; then
  cp -a "$HOME/kampusai-release/llama-linux" "$work/llama-linux"
fi
cd "$work"
sed -i 's/\r$//' tools/*.sh
bash tools/build-linux.sh "$HOME/kampusai-packages/{version}" b11707
cd "$HOME/kampusai-packages/{version}"
sudo -n env DEBIAN_FRONTEND=noninteractive apt-get install -y --reinstall ./KampusAI-{version}-pardus-amd64.deb
timeout 300s xvfb-run -a dbus-run-session -- env DA_SMOKE_OUT="$PWD/smoke-linux-deb.json" /opt/KampusAI/kampusai --disable-gpu --disable-webgl --disable-3d-apis --disable-software-rasterizer --disable-background-timer-throttling --disable-renderer-backgrounding
timeout 300s xvfb-run -a dbus-run-session -- env DA_SMOKE_OUT="$PWD/smoke-linux-appimage.json" ./KampusAI-{version}-x86_64.AppImage --disable-gpu --disable-webgl --disable-3d-apis --disable-software-rasterizer --disable-background-timer-throttling --disable-renderer-backgrounding
'''
ssh(command)
names=[f'KampusAI-{version}-pardus-amd64.deb',f'KampusAI-{version}-x86_64.AppImage','SHA256SUMS-linux.txt','smoke-linux-deb.json','smoke-linux-appimage.json']
for name in names: scp(target+':kampusai-packages/'+version+'/'+name,str(release/name))
for name in ['smoke-linux-deb.json','smoke-linux-appimage.json']:
    report=json.loads((release/name).read_text())
    if not report.get('ok') or not report.get('ocr',{}).get('ok') or report.get('version')!=version: raise RuntimeError('Linux smoke test failed: '+name)
expected=dict((name,digest) for digest,name in (line.split() for line in (release/'SHA256SUMS-linux.txt').read_text().splitlines()))
checks=json.loads((release/'checks.json').read_text(encoding='utf-8'))
for name in names[:2]:
    file=release/name
    digest=hashlib.file_digest(file.open('rb'),'sha256').hexdigest()
    if digest!=expected[name]: raise RuntimeError('Linux download hash mismatch')
    checks['files']=[item for item in checks['files'] if item['name']!=name]+[{'name':name,'bytes':file.stat().st_size,'sha256':digest}]
checks['checks'].update({'linuxDebInstallAndStartup':'passed on configured Debian 12 runner','linuxAppImageStartup':'passed on configured Debian 12 runner','linuxOfflineOcr':'passed','physicalPardusDeviceTest':'not performed'})
(release/'checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Linux/Pardus packages, smoke tests and hashes verified')
