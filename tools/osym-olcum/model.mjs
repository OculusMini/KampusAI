/* Uygulamanın cihaz modelini (llama-server + Qwen3.5-4B) uygulamayla aynı ayarlarla açar,
   bellek kullanımını örnekler ve bilgisayarın donanımını yazar. */
import fs from "node:fs";
import os from "node:os";
import net from "node:net";
import path from "node:path";
import { spawn, execFile, execFileSync } from "node:child_process";

const var_ = (f) => { try { return fs.existsSync(f) && fs.statSync(f).isFile(); } catch { return false; } };
const EXE = process.platform === "win32" ? "llama-server.exe" : "llama-server";

function bul(klasor, ad, derinlik = 4) {
  let ls; try { ls = fs.readdirSync(klasor, { withFileTypes: true }); } catch { return ""; }
  const f = ls.find((x) => x.isFile() && x.name.toLowerCase() === ad);
  if (f) return path.join(klasor, f.name);
  if (derinlik) for (const x of ls) if (x.isDirectory()) { const r = bul(path.join(klasor, x.name), ad, derinlik - 1); if (r) return r; }
  return "";
}

/** Uygulamanın indirdiği dosyalar → yoksa Ollama'daki qwen3.5:4b */
export function modelBul(verilen = {}) {
  if (verilen.gguf || verilen.llama || verilen.mmproj) {
    for (const [ad, f] of Object.entries(verilen)) if (f && !var_(f)) throw new Error("--" + ad + " dosyası yok: " + f);
    if (verilen.gguf && verilen.llama && verilen.mmproj) return { ...verilen, kaynak: "elle verilen yol" };
    throw new Error("--llama, --gguf ve --mmproj birlikte verilmeli.");
  }
  const ev = os.homedir();
  const veri = process.platform === "win32" ? process.env.APPDATA || path.join(ev, "AppData/Roaming")
    : process.platform === "darwin" ? path.join(ev, "Library/Application Support") : process.env.XDG_CONFIG_HOME || path.join(ev, ".config");
  for (const ad of ["Ders Asistani", "KampusAI"]) {
    const kok = path.join(veri, ad, "yapay-zeka");
    const m = { llama: bul(path.join(kok, "llama"), EXE.toLowerCase()), gguf: path.join(kok, "modeller/Qwen3.5-4B-Q4_K_M.gguf"), mmproj: path.join(kok, "modeller/mmproj-Qwen3.5-4B-F16.gguf") };
    if (m.llama && var_(m.gguf) && var_(m.mmproj)) return { ...m, kaynak: "KampüsAI uygulamasının indirdiği model" };
  }
  const depo = process.env.OLLAMA_MODELS || path.join(ev, ".ollama/models");
  const liste = path.join(depo, "manifests/registry.ollama.ai/library/qwen3.5/4b");
  const llama = [process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Programs/Ollama/lib/ollama", EXE), "/usr/local/lib/ollama/llama-server", "/usr/lib/ollama/llama-server"].filter(Boolean).find(var_);
  if (llama && var_(liste)) {
    const k = JSON.parse(fs.readFileSync(liste, "utf8")).layers;
    const blob = (tur) => { const x = k.find((l) => l.mediaType.endsWith(tur)); return x ? path.join(depo, "blobs", x.digest.replace(":", "-")) : ""; };
    const m = { llama, gguf: blob(".model"), mmproj: blob(".projector") };
    if (var_(m.gguf) && var_(m.mmproj)) return { ...m, kaynak: "Ollama qwen3.5:4b" };
  }
  throw new Error("Qwen3.5-4B bulunamadı. KampüsAI uygulamasında Ayarlar → Yapay zekâ → \"Bu cihaza indir\" seçeneğini kullan\n" +
    "ya da --llama, --gguf ve --mmproj ile dosyaları göster.");
}

const bosPort = () => new Promise((r, j) => { const s = net.createServer(); s.once("error", j); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });

/** desktop/device.js ile aynı komut satırı (bağlam, -np 1, düşünme kapalı) */
export const komut = (m, port) => ["-m", m.gguf, "--mmproj", m.mmproj, "-c", os.totalmem() < 9e9 ? "4096" : "8192", "-np", "1", "-ngl", "99",
  "--jinja", "--reasoning", "off", "--host", "127.0.0.1", "--port", String(port)];

export async function modelAc(m, gunluk) {
  const port = await bosPort(), klasor = path.dirname(m.llama);
  // Ollama'nın motoru ekran kartı kitaplığını alt klasörde tutar
  const cuda = process.platform === "win32" && (calistir("nvidia-smi", ["-L"]) ? ["cuda_v13", "cuda_v12", "vulkan"] : ["vulkan"]).map((a) => path.join(klasor, a)).find((k) => bul(k, "ggml-cuda.dll", 0) || bul(k, "ggml-vulkan.dll", 0));
  const ortam = { ...process.env };
  if (cuda) {
    ortam.GGML_BACKEND_PATH = bul(cuda, "ggml-cuda.dll", 0) || bul(cuda, "ggml-vulkan.dll", 0);
    const p = Object.keys(ortam).find((k) => k.toUpperCase() === "PATH") || "PATH";
    ortam[p] = cuda + path.delimiter + klasor + path.delimiter + (ortam[p] || "");
  }
  const cikti = fs.openSync(gunluk, "w");
  const proc = spawn(m.llama, komut(m, port), { cwd: klasor, env: ortam, stdio: ["ignore", cikti, cikti], windowsHide: true });
  fs.closeSync(cikti);
  let bitti = false, sorun = null;
  proc.on("exit", () => { bitti = true; }); proc.on("error", (e) => { bitti = true; sorun = e; });
  const kapat = () => { if (!bitti) proc.kill(); };
  process.once("exit", kapat);
  const adres = "http://127.0.0.1:" + port, son = Date.now() + 180000;
  while (Date.now() < son) {
    if (bitti) throw new Error("Model motoru açılamadı" + (sorun ? ": " + sorun.message : "") + ". Ayrıntı: " + gunluk);
    try { if ((await fetch(adres + "/health")).ok) return { adres, pid: proc.pid, kapat, bittiMi: () => bitti }; } catch { /* henüz açılmadı */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  kapat(); throw new Error("Model motoru 3 dakikada hazır olmadı. Ayrıntı: " + gunluk);
}

/** Motorun o anda kullandığı bellek (MB) */
export function bellek(pid) {
  return new Promise((r) => {
    if (process.platform === "linux") {
      try { return r(Math.round(Number(fs.readFileSync(`/proc/${pid}/status`, "utf8").match(/VmRSS:\s+(\d+)/)[1]) / 1024)); } catch { return r(null); }
    }
    const win = process.platform === "win32";
    execFile(win ? "tasklist" : "ps", win ? ["/FI", "PID eq " + pid, "/FO", "CSV", "/NH"] : ["-o", "rss=", "-p", String(pid)], { windowsHide: true }, (e, out) => {
      if (e) return r(null);
      const kb = win ? (out.match(/"([^"]*)"\s*$/) || [])[1] : out;      // "14.203.944 K" (ayraç dile göre değişir)
      const n = Number(String(kb || "").replace(/\D/g, ""));
      r(n ? Math.round(n / 1024) : null);
    });
  });
}

export function bellekIzle(pid, araMs = 700) {
  let tepe = null, acik = true;
  const don = (async () => { while (acik) { const b = await bellek(pid); if (b && b > (tepe || 0)) tepe = b; await new Promise((r) => setTimeout(r, araMs)); } })();
  return { async al() { const b = await bellek(pid); const t = Math.max(tepe || 0, b || 0) || null; tepe = null; return t; }, async dur() { acik = false; await don; } };
}

const calistir = (k, a) => { try { return execFileSync(k, a, { encoding: "utf8", timeout: 20000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };

/** Rapora giren donanım bilgisi. Bilgisayar adı, kullanıcı adı ve dosya yolu yazılmaz. */
export function donanim() {
  const islemci = os.cpus();
  let kart = calistir("nvidia-smi", ["--query-gpu=name,memory.total", "--format=csv,noheader"]).split("\n")[0].trim();
  if (!kart && process.platform === "win32") kart = calistir("powershell", ["-NoProfile", "-Command", "(Get-CimInstance Win32_VideoController).Name -join ' + '"]);
  return { islemci: (islemci[0]?.model || "bilinmiyor").trim(), cekirdek: islemci.length, ramGB: Math.round(os.totalmem() / 2 ** 30), ekranKarti: kart || "bilinmiyor",
    sistem: (typeof os.version === "function" ? os.version() : os.type()) + " " + os.release() };
}
/** Başka işler süreyi bozar: ölçüm başındaki boş bellek ve ekran kartı yükü kaydedilir */
export function yuk() {
  const g = calistir("nvidia-smi", ["--query-gpu=memory.used,memory.free,utilization.gpu", "--format=csv,noheader,nounits"]).split("\n")[0].split(",").map(Number);
  return { bosRamGB: Math.round(os.freemem() / 2 ** 30 * 10) / 10, ...(g.length === 3 && g.every(Number.isFinite) ? { kartDoluMB: g[0], kartBosMB: g[1], kartYuzde: g[2] } : {}) };
}
