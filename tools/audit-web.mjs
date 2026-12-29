// Envanterden tüm tarayıcı senaryolarını çalıştırır ve her sonucu ayrı kaydeder.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const root = path.resolve(import.meta.dirname, "..");
const engine = process.env.UI_ENGINE || "chromium";
if (!["chromium", "firefox", "webkit"].includes(engine)) throw new Error("Unknown browser engine: " + engine);
const out = path.join(root, "dist", "qa", engine);
fs.mkdirSync(out, { recursive: true });
const args = process.argv.slice(2);
const full = fs.readdirSync(import.meta.dirname)
  .filter(file => file.endsWith("-ui-check.mjs"))
  .concat("audio-browser-check.mjs", "glass-platform-check.mjs", "navigation170-check.mjs")
  .sort();
const selected = args.filter(arg => !arg.startsWith("--")).map(name => name.replace(/\.mjs$/, "") + ".mjs");
if (selected.some(file => !full.includes(file))) throw new Error("Test not in the UI inventory.");
const suite = selected.length ? selected : args.includes("--full") ? full :
  ["all-features-ui-check.mjs", "storage-ui-check.mjs"];
const workers = Number(process.env.UI_AUDIT_JOBS || 1);
if (!Number.isInteger(workers) || workers < 1 || workers > 8) throw new Error("UI_AUDIT_JOBS must be an integer between 1 and 8.");

let next = 0;
const results = new Array(suite.length);
async function runTests() {
  while (next < suite.length) {
    const index = next++, file = suite[index], started = Date.now();
    const test = path.basename(file, ".mjs");
    let output, error = null, exit = 0;
    try {
      const result = await exec(process.execPath, [path.join("tools", file)], {
        cwd: root,
        env: { ...process.env, UI_ENGINE: engine },
        encoding: "utf8",
        timeout: 240000,
        maxBuffer: 8 * 1024 * 1024,
        windowsHide: true
      });
      output = result.stdout + result.stderr;
    } catch (failure) {
      output = (failure.stdout || "") + (failure.stderr || "");
      error = failure.message;
      exit = typeof failure.code === "number" ? failure.code : null;
    }
    const log = path.join(out, test + ".log");
    fs.writeFileSync(log, output + (error ? "\n" + error + "\n" : ""));
    results[index] = { test, passed: error === null, exit, elapsedMs: Date.now() - started, log: path.relative(root, log) };
    console.log(engine + " " + test + ": " + (error ? "FAIL" : "PASS"));
  }
}

await Promise.all(Array.from({ length: Math.min(workers, suite.length) }, runTests));
const summary = selected.length ? "audit-retry.json" : "audit-summary.json";
fs.writeFileSync(path.join(out, summary), JSON.stringify({
  engine,
  note: "Browser engines on this host. Live services and native or physical devices are verified separately.",
  results
}, null, 2) + "\n");
const count = results.filter(result => result.passed).length;
console.log(engine + " " + count + "/" + results.length + " passed");
if (count < results.length) process.exitCode = 1;
