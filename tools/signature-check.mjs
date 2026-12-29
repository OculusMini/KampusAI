/* Windows kurulum dosyasının dijital imza kapısı.
     node tools/signature-check.mjs <dosya.exe> [--zorunlu]
   İmza geçerliyse 0 ile çıkar. İmza yoksa uyarır; --zorunlu, KAMPUSAI_IMZA_ZORUNLU=1 veya WIN_CSC_LINK
   verildiyse 1 ile çıkar. Bozuk ya da güvenilmeyen imza her durumda 1 ile çıkar.
   Sertifika ve parola bu depoya yazılmaz: docs/DAGITIM.md */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/** @returns {{status: string, subject: string}} */
export function readSignature(file) {
  if (process.platform !== "win32") return { status: "Unknown", subject: "" };
  const script = "$s = Get-AuthenticodeSignature -LiteralPath $env:KAMPUSAI_SIGNATURE_FILE; " +
    "@{ status = [string]$s.Status; subject = [string]$s.SignerCertificate.Subject } | ConvertTo-Json -Compress";
  // PSModulePath: PowerShell 7 içinden çağrılınca Windows PowerShell yanlış modülü yüklemesin
  const env = { ...process.env, KAMPUSAI_SIGNATURE_FILE: path.resolve(file) };
  for (const k of Object.keys(env)) if (k.toLowerCase() === "psmodulepath") delete env[k];
  const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", env, timeout: 60000 });
  if (r.status !== 0) throw new Error("İmza okunamadı: " + String(r.stderr || r.error?.message || "").trim());
  return JSON.parse(r.stdout);
}

/** @param {string} status @param {boolean} required */
export const accept = (status, required) => status === "Valid" || (status === "NotSigned" && !required);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
  if (!file || !fs.existsSync(file)) { console.error("Kullanım: node tools/signature-check.mjs <dosya.exe> [--zorunlu]"); process.exit(1); }
  const required = process.argv.includes("--zorunlu") || process.env.KAMPUSAI_IMZA_ZORUNLU === "1" || !!process.env.WIN_CSC_LINK;
  const s = readSignature(file), ok = accept(s.status, required);
  console.log("İmza durumu: " + s.status + (s.subject ? " · " + s.subject : "") + (ok && s.status !== "Valid" ? " (imzasız: Windows ilk açılışta uyarı gösterebilir)" : ""));
  if (!ok) { console.error("DURDU: geçerli bir dijital imza gerekiyor. docs/DAGITIM.md"); process.exit(1); }
}
