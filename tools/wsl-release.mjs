import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

export function buildLinuxWsl(root, release, version, distro) {
  const qa = path.join(root, "dist", "qa");
  fs.mkdirSync(qa, { recursive: true });
  const output = fs.mkdtempSync(path.join(qa, "linux-release-"));
  const invoke = (args, capture = false) => {
    const run = spawnSync("wsl.exe", ["--distribution", distro, "--user", "root", "--exec", ...args], {
      cwd: root,
      encoding: "utf8",
      stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
      windowsHide: true
    });
    if (run.status !== 0) throw new Error("WSL " + args[0] + " başarısız (" + (run.error?.code || run.status) + ").");
    return run.stdout?.trim();
  };
  const linuxRoot = invoke(["wslpath", "-a", root], true);
  const linuxOutput = invoke(["wslpath", "-a", output], true);
  invoke(["bash", linuxRoot + "/tools/build-linux-wsl.sh", linuxRoot, linuxOutput, version]);

  const reports = ["smoke-linux-deb.json", "smoke-linux-appimage.json"];
  for (const name of reports) {
    const smoke = JSON.parse(fs.readFileSync(path.join(output, name), "utf8"));
    if (!smoke.ok || !smoke.ocr?.ok || smoke.version !== version || smoke.idb !== "indexeddb" ||
        smoke.origin !== "app://local" || !smoke.cihaz?.gomuluMotor) throw new Error("Linux açılış testi başarısız: " + name);
  }
  const checksumFile = "SHA256SUMS-linux.txt";
  const checksums = new Map(fs.readFileSync(path.join(output, checksumFile), "utf8").trim().split(/\r?\n/).map(line => {
    const [, sha256, name] = /^([0-9a-f]{64})\s+([^/\\]+)$/.exec(line) || [];
    return [name, sha256];
  }));
  const artifacts = [`KampusAI-${version}-pardus-amd64.deb`, `KampusAI-${version}-x86_64.AppImage`].map(name => {
    const file = path.join(output, name);
    const sha256 = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
    if (sha256 !== checksums.get(name)) throw new Error("Linux paketi SHA256 doğrulamasını geçemedi: " + name);
    return { name, bytes: fs.statSync(file).size, sha256 };
  });
  const reportPath = path.join(release, "checks.json");
  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
  if (report.version !== version) throw new Error("Windows ve Android doğrulama raporu farklı bir sürüme ait.");
  for (const name of [...artifacts.map(item => item.name), ...reports, checksumFile]) {
    fs.copyFileSync(path.join(output, name), path.join(release, name));
  }
  const names = new Set(artifacts.map(item => item.name));
  report.files = report.files.filter(item => !names.has(item.name)).concat(artifacts);
  Object.assign(report.checks, {
    linuxDebInstallAndStartup: "passed on Debian 12 WSL",
    linuxAppImageStartup: "passed on Debian 12 WSL",
    linuxOfflineOcr: "passed",
    physicalPardusDeviceTest: "not performed"
  });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
  console.log("Pardus ve Linux kurulum, açılış, çevrimdışı OCR ve SHA256 kontrolleri geçti.");
}
