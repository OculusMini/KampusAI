import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { SITE } from "../site/site.config.js";

const root = path.resolve(import.meta.dirname, "..");
const devtools = path.join(root, ".devtools");
const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
const args = process.argv.slice(2);
const gate = path.join(root, "tools", "release-classroom.mjs");
const wrangler = path.join(root, "site", "node_modules", "wrangler", "bin", "wrangler.js");
const tools = name => path.join(devtools, name);
const pathKey = Object.keys(process.env).find(name => name.toLowerCase() === "path") || "Path";
const env = {
  ...process.env,
  [pathKey]: [path.dirname(process.execPath), tools("jdk-21.0.13.1+2/bin"),
    tools("android-sdk/platform-tools"), tools("gradle-8.11.1/bin"), process.env.PATH].join(path.delimiter),
  NODE_PATH: path.join(root, "node_modules"),
  JAVA_HOME: tools("jdk-21.0.13.1+2"),
  ANDROID_HOME: tools("android-sdk"),
  ANDROID_SDK_ROOT: tools("android-sdk"),
  ANDROID_USER_HOME: tools("android-settings"),
  GRADLE_USER_HOME: tools("gradle-cache"),
  ELECTRON_BUILDER_CACHE: tools("electron-builder-cache"),
  npm_config_cache: tools("npm-cache"),
  KAMPUSAI_BUTLER: tools("butler/butler.exe"),
  STUDY_BROWSER: process.env.STUDY_BROWSER || "chrome",
  WRANGLER_SEND_METRICS: "false"
};

function run(command, argv, label, childEnv = env, allowFailure = false) {
  const result = spawnSync(command, argv, { cwd: root, env: childEnv, stdio: "inherit", windowsHide: true });
  if (result.status !== 0 && !allowFailure) throw new Error(label + " (" + (result.error?.code || result.status) + ").");
  return result.status === 0;
}

function readPowerShell(script, childEnv = env) {
  const shellEnv = { ...childEnv };
  for (const name of Object.keys(shellEnv)) if (name.toLowerCase() === "psmodulepath") delete shellEnv[name];
  const windowsRoot = process.env.SystemRoot || "C:\\Windows";
  shellEnv.PSModulePath = [
    path.join(process.env.ProgramFiles || "C:\\Program Files", "WindowsPowerShell", "Modules"),
    path.join(windowsRoot, "System32", "WindowsPowerShell", "v1.0", "Modules"),
  ].join(path.delimiter);
  return spawnSync("powershell.exe", ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command",
    "[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); " + script], {
    cwd: root, env: shellEnv, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], windowsHide: true
  });
}

function selectDistro() {
  const supplied = args.indexOf("--wsl");
  if (supplied >= 0) {
    if (!args[supplied + 1] || args[supplied + 1].startsWith("-")) throw new Error("--wsl için Debian 12 dağıtım adını gir.");
    return args[supplied + 1];
  }
  const expected = path.resolve(tools("wsl-debian12/instance")).toLowerCase();
  const registered = readPowerShell("Get-ChildItem HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Lxss -ErrorAction SilentlyContinue | Get-ItemProperty | Select-Object DistributionName,BasePath | ConvertTo-Json -Compress");
  const found = registered.status === 0 && registered.stdout.trim() ? JSON.parse(registered.stdout) : [];
  const entries = Array.isArray(found) ? found : [found];
  const named = entries.find(entry => {
    const base = entry.BasePath && path.resolve(entry.BasePath).toLowerCase();
    return base === expected || base === path.toNamespacedPath(expected);
  });
  if (named?.DistributionName) return named.DistributionName;
  throw new Error("KampüsAI'nin Debian 12 derleme ortamı bulunamadı. wsl -l -q çıktısındaki ayrılmış test dağıtımını --wsl \"DAĞITIM ADI\" ile seç.");
}

function signingEnvironment() {
  if (env.KAMPUSAI_KEYSTORE && env.KAMPUSAI_KEYSTORE_PASS) return env;
  const secureDir = path.join(os.homedir(), ".kampusai-android-recovery");
  const keystore = path.join(secureDir, "kampusai-android-release.p12");
  const recovery = path.join(secureDir, "kampusai-android-release.dpapi");
  if (!fs.existsSync(keystore) || !fs.existsSync(recovery)) throw new Error("Bu Windows hesabında kayıtlı Android yayın anahtarı bulunamadı.");
  const result = readPowerShell(
    "$sealed=(Get-Content -LiteralPath $env:KAMPUSAI_DPAPI_FILE -Raw).Trim(); " +
    "$secret=ConvertTo-SecureString -String $sealed -ErrorAction Stop; " +
    "[Console]::Write([System.Net.NetworkCredential]::new('', $secret).Password)",
    { ...env, KAMPUSAI_DPAPI_FILE: recovery });
  if (result.status !== 0 || !result.stdout) throw new Error("Android imza parolası bu Windows oturumunda çözülemedi. Anahtarın kaydedildiği Windows hesabıyla aç.");
  return { ...env, KAMPUSAI_KEYSTORE: keystore, KAMPUSAI_KEYSTORE_PASS: result.stdout };
}

async function verifySite() {
  const endpoint = new URL("surum.json", SITE.url);
  const report = JSON.parse(fs.readFileSync(path.join(root, "releases", version, "checks.json"), "utf8"));
  for (let attempt = 0; attempt < 6; attempt++) {
    endpoint.searchParams.set("dogrula", Date.now().toString());
    const live = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(10000) })
      .then(res => res.ok ? res.json() : null).catch(() => null);
    if (live?.version === version && report.files.every(expected =>
      live.files?.some(file => file.sha256 === expected.sha256 && file.bytes === expected.bytes))) {
      console.log("Canlı sitede KampüsAI " + version + " ve paketlerin sağlama toplamları doğrulandı.");
      return;
    }
    if (attempt < 5) await new Promise(resolve => setTimeout(resolve, 4000));
  }
  throw new Error("Yayın komutu tamamlandı ancak canlı site henüz " + version + " sürümünü göstermedi.");
}

try {
  if (process.platform !== "win32") throw new Error("Bu başlatıcı Windows geliştirme ortamı içindir.");
  if (args.includes("--help")) {
    console.log('Yayinla-KampusAI.cmd [--wsl "Debian 12 test dağıtımı"] [--publish-only | --build-only [--no-linux]] [--downloads-only]');
    process.exit(0);
  }
  const resume = args.includes("--publish-only");
  const buildOnly = args.includes("--build-only");
  if (resume && buildOnly) throw new Error("--build-only and --publish-only cannot be combined.");
  if (!resume) {
    const linux = [];
    if (args.includes("--no-linux")) {
      if (!buildOnly) throw new Error("--no-linux yalnız --build-only ile kullanılır.");
      linux.push("--no-linux");
    } else {
      const distro = selectDistro();
      console.log(distro + " içinde Linux ve Pardus paketlerinin kurulum testi çalışacak.");
      linux.push("--wsl", distro);
    }
    run(process.execPath, [gate, "--version", version, "--build", ...linux],
      "Paket derleme ve doğrulama tamamlanamadı", signingEnvironment());
  }
  if (buildOnly) process.exit(0);
  if (!run(process.execPath, [wrangler, "whoami"], "Cloudflare oturum denetimi başarısız", env, true)) {
    console.log("Açılan tarayıcıda KampüsAI'ın Cloudflare hesabıyla giriş yap.");
    run(process.execPath, [wrangler, "login"], "Cloudflare girişi tamamlanamadı");
  }
  console.log("itch.io giriş isterse açılan tarayıcıda alposquix hesabına giriş yap.");
  run(env.KAMPUSAI_BUTLER, ["login"], "itch.io girişi tamamlanamadı");
  run(process.execPath, [gate, "--version", version, "--publish", ...(args.includes("--downloads-only") ? ["--skip-class-deploy"] : [])], "Paketlerin ve sitenin yayını tamamlanamadı");
  await verifySite();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
