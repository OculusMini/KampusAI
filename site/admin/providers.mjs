const projectUrl = "https://alposquix.itch.io/kampusai";
const manifestUrl = "https://kampusai.alperenayleon-67a.workers.dev/surum.json";
const ttl = 5 * 60 * 1000;
const formatKey = /^[!-~]{16,512}$/;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const context = encoder.encode("KampüsAI itch.io analytics");
const hex = data => Array.from(new Uint8Array(data), byte => byte.toString(16).padStart(2, "0")).join("");
const bytes = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16));
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;

export async function itchProject(token) {
  if (!formatKey.test(token || "")) return { status: "missing", data: null };
  const signal = AbortSignal.timeout(8000);
  try {
    const response = await fetch("https://api.itch.io/profile/games", {
      headers: { authorization: "Bearer " + token, accept: "application/json" },
      redirect: "manual",
      signal,
    });
    if (response.status === 429) return { status: "limited", data: null };
    const json = response.headers.get("content-type")?.split(";")[0].trim() === "application/json";
    if (!json) return { status: "unavailable", data: null };
    const result = await response.json();
    if (Array.isArray(result?.errors) && result.errors.some(message => message === "invalid key"))
      return { status: "invalid", data: null };
    if (response.status === 401 || response.status === 403) return { status: "permission", data: null };
    if (!response.ok) return { status: "unavailable", data: null };
    if (!Array.isArray(result?.games)) return { status: "unavailable", data: null };
    const game = result.games.find(row => typeof row?.url === "string" &&
      row.url.replace(/^http:/, "https:").replace(/\/$/, "").toLowerCase() === projectUrl);
    if (!game) return { status: "project", data: null };
    const downloads = count(game.downloads_count);
    if (downloads === null) return { status: "unavailable", data: null };
    return {
      status: "connected",
      data: { downloads, views: count(game.views_count), checkedAt: new Date().toISOString() },
    };
  } catch {
    return { status: signal.aborted ? "timeout" : "unavailable", data: null };
  }
}

export async function releaseInfo(env) {
  const sources = env.SITE_RELEASE
    ? [() => env.SITE_RELEASE.fetch(manifestUrl), () => fetch("https://kampusai-tanitim.pages.dev/surum.json", { signal: AbortSignal.timeout(4000) })]
    : [() => fetch(manifestUrl, { signal: AbortSignal.timeout(4000) })];
  for (const load of sources) {
    try {
      const response = await load();
      if (!response.ok) continue;
      const parsed = await response.json();
      if (parsed.app !== "kampusai" || !/^\d+\.\d+\.\d+$/.test(parsed.version) || !Array.isArray(parsed.files)) continue;
      return {
        version: parsed.version, date: /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : null,
        files: parsed.files.slice(0, 8).filter(file => file && typeof file.name === "string" && /^[\w.-]{1,100}$/.test(file.name))
          .map(file => ({ name: file.name, bytes: count(file.bytes), sha256: /^[a-f0-9]{64}$/.test(file.sha256) ? file.sha256 : null })),
      };
    } catch { /* Reuse the same published manifest from the backup site. */ }
  }
  return null;
}

export class AdminConnections {
  constructor(state, env) {
    this.storage = state.storage;
    this.secret = env.ADMIN_CONNECTION_KEY;
  }

  async key() {
    return crypto.subtle.importKey("raw", bytes(this.secret), "AES-GCM", false, ["encrypt", "decrypt"]);
  }

  async save(token) {
    const result = await itchProject(token);
    if (result.status !== "connected") return result.status;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: context }, await this.key(), encoder.encode(token));
    await this.storage.put("itch", { iv: hex(iv), ciphertext: hex(encrypted), result, checked: Date.now() });
    return "connected";
  }

  async refresh(link) {
    let result;
    try {
      const token = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(link.iv), additionalData: context }, await this.key(), bytes(link.ciphertext));
      result = await itchProject(decoder.decode(token));
    } catch {
      result = { status: "permission", data: null };
    }
    if (!result.data && link.result.data) result = { status: result.status, data: link.result.data };
    return this.storage.transaction(async tx => {
      const latest = await tx.get("itch");
      if (!latest || latest.ciphertext !== link.ciphertext) return latest?.result ?? { status: "missing", data: null };
      await tx.put("itch", { ...link, result, checked: Date.now() });
      return result;
    });
  }

  async fetch(request) {
    const route = new URL(request.url).pathname;
    if (!/^[a-f0-9]{64}$/.test(this.secret || "")) return Response.json({ status: "storage", data: null });
    if (route === "/itch" && request.method === "GET") {
      const stored = await this.storage.get("itch");
      if (!stored) return Response.json({ status: "missing", data: null });
      if (Date.now() - stored.checked < ttl) return Response.json(stored.result);
      if (!this.refreshing) this.refreshing = this.refresh(stored).finally(() => { this.refreshing = null; });
      return Response.json(await this.refreshing);
    }
    if (route === "/itch" && request.method === "POST") {
      const input = await request.json();
      return Response.json({ status: await this.save(input.token) });
    }
    if (route === "/itch" && request.method === "DELETE") {
      await this.storage.delete("itch");
      return Response.json({ status: "removed" });
    }
    return new Response(null, { status: 404 });
  }
}
