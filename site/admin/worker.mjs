import { dashboard, reportCsv, signIn } from "./dashboard.mjs";
import { AdminConnections, itchProject, releaseInfo } from "./providers.mjs";
import { clear, hasCredentials, login, readForm, sessionValid } from "./session.mjs";
import { TeacherApplications } from "./teacher-applications.mjs";
import { teacherApplicationsPage } from "./teacher-admin.mjs";

export { AdminConnections, TeacherApplications };
const security = {
  "cache-control": "private, no-store",
  "content-security-policy": "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  "x-content-type-options": "nosniff",
  // Native login and logout forms need their origin on same-origin POSTs.
  "referrer-policy": "same-origin",
  "x-robots-tag": "noindex, nofollow, noarchive",
};

function response(body, status, contentType, extra = {}) {
  return new Response(body, { status, headers: { ...security, ...extra, "content-type": contentType } });
}

async function readJson(response) {
  if (!response?.ok) throw new Error("Statistics unavailable");
  return response.json();
}

async function objectData(binding, name, path) {
  if (!binding) throw new Error("Statistics binding unavailable");
  return readJson(await binding.get(binding.idFromName(name)).fetch("https://statistics.internal" + path));
}

function connector(env) {
  return env.ADMIN_CONNECTIONS?.get(env.ADMIN_CONNECTIONS.idFromName("admin"));
}

async function downloadStats(env) {
  const service = connector(env);
  const found = service && await readJson(await service.fetch("https://connections.internal/itch"));
  if (found && found.status !== "missing") return found;
  return itchProject(env.ITCH_STATS_TOKEN);
}

const read = (result) => result.status === "fulfilled" ? result.value : null;

async function stats(env) {
  const [ai, contributions, itch, release] = await Promise.allSettled([
    objectData(env.KOTA, "genel", "/yonetim-ozet"),
    objectData(env.CONTRIBUTIONS, "review", "/yonetim-ozet"),
    downloadStats(env),
    releaseInfo(env),
  ]);
  const source = read(itch) ?? { status: "unavailable", data: null };
  return { ai: read(ai), contributions: read(contributions), downloads: source.data?.downloads ?? null, itch: source, release: read(release) };
}

async function connectItch(request, env) {
  const data = await readForm(request);
  const token = data?.get("apiKey")?.trim();
  const service = connector(env);
  if (!service) return "storage";
  if (!/^[!-~]{16,512}$/.test(token || "")) return "invalid";
  try {
    const result = await readJson(await service.fetch("https://connections.internal/itch", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }),
    }));
    return ["connected", "invalid", "permission", "project", "unavailable", "timeout", "limited", "storage"].includes(result.status)
      ? result.status : "storage";
  } catch {
    return "storage";
  }
}

async function teacherStore(env, path, data) {
  const binding = env.TEACHER_APPLICATIONS;
  if (!binding) throw new Error("Öğretmen başvuru deposu bağlı değil.");
  const stub = binding.get(binding.idFromName("registry"));
  const result = await stub.fetch("https://teacher-registry.internal" + path, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data),
  });
  const value = await result.json().catch(() => ({}));
  if (!result.ok) throw new Error(value.error || "Öğretmen başvurusu işlemi başarısız.");
  return value;
}

async function manageTeacherApplications(request, env) {
  if (request.method === "GET" || request.method === "HEAD") {
    const list = await teacherStore(env, "/admin/list", {});
    return { list, selected: null, query: "" };
  }
  if (request.method !== "POST") throw new Error("Bu işlem desteklenmiyor.");
  const form = await readForm(request);
  if (!form) throw new Error("Form geçersiz veya çok büyük.");
  const operation = form.get("operation") || "";
  const id = form.get("id") || "";
  let list, selected = null, activationLink = "", showActivationCode = false, query = "", message = "", draftLocation = "";
  if (operation === "search") {
    query = (form.get("query") || "").trim().slice(0, 100);
    list = await teacherStore(env, "/admin/list", { query });
  } else if (operation === "detail") {
    selected = await teacherStore(env, "/admin/get", { id });
    list = await teacherStore(env, "/admin/list", {});
  } else if (operation === "decide") {
    const status = form.get("status");
    await teacherStore(env, "/admin/decide", { id, status, note: form.get("note") || "" });
    message = status === "approved" ? "Başvuru onaylandı. Aktivasyon bağlantısını ayrıca üret." : status === "rejected" ? "Başvuru reddedildi." : "Ek bilgi istendi.";
    selected = await teacherStore(env, "/admin/get", { id });
    list = await teacherStore(env, "/admin/list", {});
  } else if (operation === "issue-activation") {
    const issued = await teacherStore(env, "/admin/issue-activation", { id });
    const selectedApp = await teacherStore(env, "/admin/get", { id });
    selected = { ...selectedApp, activationExpires: issued.expiresAt };
    list = await teacherStore(env, "/admin/list", {});
    activationLink = issued.token;
    showActivationCode = ["localhost", "127.0.0.1"].includes(new URL(request.url).hostname);
    message = "Tek kullanımlık kod üretildi. Gmail taslağını açıp bilgileri kontrol ettikten sonra Gönder’e bas.";
  } else if (operation === "open-mail-draft") {
    const token = form.get("token") || "";
    const current = await teacherStore(env, "/admin/verify-activation", { id, token });
    const subject = "KampüsAI öğretmen hesabı aktivasyon kodu";
    const body = "Merhaba,\n\nÖğretmen hesabınız için tek kullanımlık aktivasyon kodunuz aşağıdadır:\n\n" + token +
      "\n\nKodu KampüsAI uygulamasındaki Öğretmen Modu > Onaylı hesabı etkinleştir alanına girin. Kod " + current.hours +
      " saat içinde kullanılmalıdır.\n\nİyi günler,\nKampüsAI";
    const draft = new URL("https://mail.google.com/mail/");
    draft.searchParams.set("view", "cm");
    draft.searchParams.set("fs", "1");
    draft.searchParams.set("to", current.email);
    draft.searchParams.set("su", subject);
    draft.searchParams.set("body", body);
    draftLocation = draft.toString();
  } else if (operation === "suspend") {
    await teacherStore(env, "/admin/suspend", { id, note: form.get("note") || "" });
    selected = await teacherStore(env, "/admin/get", { id });
    list = await teacherStore(env, "/admin/list", {});
    message = "Öğretmen erişimi askıya alındı.";
  } else if (operation === "delete") {
    await teacherStore(env, "/admin/delete", { id });
    list = await teacherStore(env, "/admin/list", {});
    message = "Başvuru silindi; varsa öğretmen oturumları iptal edildi.";
  } else throw new Error("İşlem tanınmadı.");
  return { list, selected, query, activationLink, showActivationCode, message, draftLocation };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), method = request.method;
    if (url.pathname === "/giris.css" && (method === "GET" || method === "HEAD")) {
      const cssUrl = new URL("/panel.css", url);
      const css = await env.ASSETS.fetch(new Request(cssUrl, { method }));
      return response(css.body, css.status, "text/css; charset=utf-8");
    }
    if (method === "POST" && (url.pathname === "/giris" || url.pathname === "/cikis")) {
      if (request.headers.get("Origin") !== url.origin) return response("Geçersiz istek.", 403, "text/plain; charset=utf-8");
      if (url.pathname === "/cikis") return response(null, 303, "text/plain", { Location: "/", "Set-Cookie": clear });
      if (!env.LOGIN_RATE) return response("Giriş şu anda kullanılamıyor.", 503, "text/plain; charset=utf-8");
      const { success } = await env.LOGIN_RATE.limit({ key: request.headers.get("CF-Connecting-IP") || "login" });
      if (!success) return response(signIn("Çok fazla giriş denemesi. Bir dakika sonra tekrar dene."), 429, "text/html; charset=utf-8", { "Retry-After": "60" });
      const cookie = await login(request, env);
      if (!cookie) return response(signIn("Kullanıcı adı veya şifre yanlış."), 403, "text/html; charset=utf-8");
      return response(null, 303, "text/plain", { Location: "/", "Set-Cookie": cookie });
    }
    if (!(await sessionValid(request, env))) {
      if (url.pathname === "/" && hasCredentials(env) && (method === "GET" || method === "HEAD"))
        return response(method === "HEAD" ? null : signIn(), 200, "text/html; charset=utf-8");
      return response("Yönetici hesabıyla giriş gerekli.", 403, "text/plain; charset=utf-8");
    }
    if (method === "POST" && ["/baglantilar/itch", "/baglantilar/itch/kaldir"].includes(url.pathname)) {
      if (request.headers.get("Origin") !== url.origin) return response("Geçersiz istek.", 403, "text/plain; charset=utf-8");
      let result;
      if (url.pathname.endsWith("/kaldir")) {
        try {
          const reply = await readJson(await connector(env)?.fetch("https://connections.internal/itch", { method: "DELETE" }));
          result = reply.status === "removed" ? "removed" : "unavailable";
        } catch { result = "unavailable"; }
      } else result = await connectItch(request, env);
      return response(null, 303, "text/plain", { Location: "/?baglanti=" + result + "#baglantilar" });
    }
    if (url.pathname === "/ogretmenler") {
      if (request.headers.get("Origin") !== url.origin && method === "POST") return response("Geçersiz istek.", 403, "text/plain; charset=utf-8");
      try {
        const state = await manageTeacherApplications(request, env);
        if (state.draftLocation) return response(null, 303, "text/plain; charset=utf-8", {
          Location: state.draftLocation,
          "referrer-policy": "no-referrer",
          "content-security-policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self' https://mail.google.com",
        });
        return response(method === "HEAD" ? null : teacherApplicationsPage({
          applications: state.list.applications, selected: state.selected, query: state.query,
          retentionDays: state.list.retentionDays, activationLink: state.activationLink, showActivationCode: state.showActivationCode, message: state.message,
        }), 200, "text/html; charset=utf-8");
      } catch (error) {
        return response(teacherApplicationsPage({ message: error instanceof Error ? error.message : "İşlem tamamlanamadı." }),
          400, "text/html; charset=utf-8");
      }
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return response("Bu işlem desteklenmiyor.", 405, "text/plain; charset=utf-8", { Allow: "GET, HEAD" });
    }
    if (url.pathname === "/panel.css") {
      const css = await env.ASSETS.fetch(request);
      return response(css.body, css.status, "text/css; charset=utf-8");
    }
    if (url.pathname === "/rapor.csv") {
      const csv = method === "HEAD" ? null : reportCsv(await stats(env));
      return response(csv, 200, "text/csv; charset=utf-8", { "content-disposition": "attachment; filename=kampusai-istatistik.csv" });
    }
    if (url.pathname !== "/" && url.pathname !== "/veri") return response("Sayfa bulunamadı.", 404, "text/plain; charset=utf-8");
    if (url.pathname === "/veri") {
      return response(request.method === "HEAD" ? null : JSON.stringify(await stats(env)), 200, "application/json; charset=utf-8");
    }
    return response(request.method === "HEAD" ? null : dashboard(await stats(env), url.searchParams.get("baglanti")), 200, "text/html; charset=utf-8");
  },
};
