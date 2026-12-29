// Creates a short-lived admin session only for tests against the local Worker.
// It reads the local verifier from ignored .dev.vars; no credential is printed or saved.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export function localAdminTestCookie() {
  const varsPath = path.join(import.meta.dirname, "..", "site", "admin", ".dev.vars");
  const vars = fs.readFileSync(varsPath, "utf8");
  const row = vars.split(/\r?\n/).find(line => line.startsWith("ADMIN_LOGIN="));
  const value = row?.slice("ADMIN_LOGIN=".length).trim().replace(/^(?:"([^"]*)"|'([^']*)')$/, (_, a, b) => a ?? b) || "";
  const parts = value.split(".");
  if (!/^[a-f0-9]{32}$/.test(parts[0] || "") || !/^[a-f0-9]{64}$/.test(parts[1] || "") || !/^[a-f0-9]{64}$/.test(parts[2] || "")) {
    throw new Error("The local admin test verifier is missing or invalid.");
  }
  const expiry = Math.floor(Date.now() / 1000) + 1800;
  const payload = expiry + "." + crypto.randomBytes(16).toString("hex");
  const signature = crypto.createHmac("sha256", Buffer.from(parts[2], "hex")).update(payload).digest("hex");
  return "__Host-kampusai-admin=" + payload + "." + signature;
}
