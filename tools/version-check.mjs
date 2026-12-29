/* Sürüm tek yerden gelir: package.json. Öteki dosyalar onunla aynı olmalı.
   Üretilen kopyalar (desktop/app, mobile/android) yalnız diskte varsa denetlenir. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const json = (file) => JSON.parse(read(file)).version;
const appVersion = (file) => read(file).match(/App\.version\s*=\s*"([^"]+)"/)?.[1];
const version = json("package.json");
assert.match(version, /^\d+\.\d+\.\d+$/, "package.json sürümü x.y.z biçiminde olmalı");

const found = { "js/version.js": appVersion("js/version.js"), "desktop/package.json": json("desktop/package.json"), "mobile/package.json": json("mobile/package.json") };
for (const file of ["desktop/package-lock.json", "mobile/package-lock.json", "package-lock.json"]) if (fs.existsSync(path.join(root, file))) found[file] = json(file);
const generated = process.argv.includes("--generated");
if (generated && fs.existsSync(path.join(root, "desktop/app/js/version.js"))) found["desktop/app/js/version.js"] = appVersion("desktop/app/js/version.js");
const gradle = "mobile/android/app/build.gradle";
if (generated && fs.existsSync(path.join(root, gradle))) {
  const [major, minor, patch] = version.split(".").map(Number), text = read(gradle);
  found[gradle] = text.match(/versionName "([^"]+)"/)?.[1];
  assert.equal(Number(text.match(/versionCode (\d+)/)?.[1]), major * 100000 + minor * 100 + patch, "Android versionCode sürümle uyuşmuyor");
}
const wrong = Object.entries(found).filter(([, value]) => value !== version);
assert.deepEqual(wrong, [], "Sürümü package.json (" + version + ") ile uyuşmayan dosyalar var");
console.log("Sürüm " + version + ": " + (Object.keys(found).length + 1) + " dosya aynı.");
