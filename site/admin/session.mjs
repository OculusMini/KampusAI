const encoder = new TextEncoder();
const sessionName = "__Host-kampusai-admin";
const lifetime = 8 * 3600;
const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
const bytes = value => Uint8Array.from(value.match(/../g), part => parseInt(part, 16));
const credentials = env => /^([a-f0-9]{32})\.([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(env.ADMIN_LOGIN || "");

function equalHex(expected, actual) {
  let difference = 0;
  for (let i = 0; i < 64; i++) difference |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  return difference === 0;
}

export const hasCredentials = env => !!credentials(env);
async function signingKey(secret) {
  return crypto.subtle.importKey("raw", bytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function sessionValid(request, env) {
  const account = credentials(env);
  if (!account) return false;
  const header = request.headers.get("Cookie") || "";
  const raw = header.split(";").map(value => value.trim()).find(value => value.startsWith(sessionName + "="))?.slice(sessionName.length + 1);
  const match = /^(\d{10}\.[a-f0-9]{32})\.([a-f0-9]{64})$/.exec(raw || "");
  if (!match) return false;
  const expires = Number(match[1].split(".")[0]), now = Math.floor(Date.now() / 1000);
  if (expires <= now || expires > now + lifetime) return false;
  return crypto.subtle.verify("HMAC", await signingKey(account[3]), bytes(match[2]), encoder.encode(match[1]));
}

export async function readForm(request) {
  if (!request.body || request.headers.get("content-type")?.split(";")[0].trim() !== "application/x-www-form-urlencoded") return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return new URLSearchParams(body + decoder.decode());
    size += value.byteLength;
    if (size > 2048) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
}

export async function login(request, env) {
  const account = credentials(env);
  if (!account) return null;
  const form = await readForm(request);
  const username = form?.get("username")?.trim() || "";
  const password = form?.get("password") || "";
  if (!/^[\p{L}\p{N}._-]{3,40}$/u.test(username) || password.length < 16 ||
      password.length > 128 || /[\x00-\x1f\x7f]/.test(password)) return null;
  const input = await crypto.subtle.importKey("raw", encoder.encode(username + "\0" + password), "PBKDF2", false, ["deriveBits"]);
  const candidate = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: bytes(account[1]), iterations: 100000, hash: "SHA-256" }, input, 256);
  if (!equalHex(account[2], hex(candidate))) return null;
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  const payload = expires + "." + hex(crypto.getRandomValues(new Uint8Array(16)));
  const signature = hex(await crypto.subtle.sign("HMAC", await signingKey(account[3]), encoder.encode(payload)));
  return sessionName + "=" + payload + "." + signature + "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" + lifetime;
}

export const clear = sessionName + "=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0";
