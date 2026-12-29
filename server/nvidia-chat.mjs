export const NVIDIA_MODELS = Object.freeze([
  { name: "nvidia-nemotron-3-5-lightning-30b-a3b", upstream: "nvidia/nemotron-3.5-lightning-30b-a3b", label: "NVIDIA · Nemotron 3.5 Lightning 30B" }
]);

export const nvidiaCatalogEntries = NVIDIA_MODELS.map((model) => ({
  name: "models/" + model.name,
  displayName: model.label,
  supportedGenerationMethods: ["generateContent", "streamGenerateContent"]
}));

export const findNvidiaModel = (name) => NVIDIA_MODELS.find((model) => model.name === name) || null;
const DEFAULT_NVIDIA_CHAT_URL = "https://integrate.api.nvidia.com/v1/chat/completions";

export function nvidiaEndpoint(env) {
  if (!env.NVIDIA_API_KEY) return null;
  try {
    const url = new URL(env.NVIDIA_CHAT_URL || DEFAULT_NVIDIA_CHAT_URL);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash ? url : null;
  } catch {
    return null;
  }
}

const error = (code, status, message) => Response.json({ error: { code, status, message } }, { status: code });
const unavailable = () => error(503, "UNAVAILABLE", "NVIDIA modeli geçici olarak yanıt veremedi.");
const partsText = (parts) => parts.map((part) => part.text).join("\n");
const textOnly = (parts) => Array.isArray(parts) && parts.length > 0 &&
  parts.every((part) => typeof part?.text === "string" && Object.keys(part).every((key) => key === "text"));

function toNvidiaRequest(body, stream, model) {
  const contents = body?.contents;
  const instruction = body?.systemInstruction?.parts;
  if (!Array.isArray(contents) || !contents.length ||
      !contents.every((item) => textOnly(item?.parts) && [undefined, "user", "model"].includes(item.role)) ||
      (instruction !== undefined && !textOnly(instruction))) return null;

  const system = instruction ? partsText(instruction) : "";
  const messages = [];
  for (const turn of contents) {
    const role = turn.role === "model" ? "assistant" : "user";
    const text = partsText(turn.parts);
    const last = messages.at(-1);
    if (last?.role === role) last.content += "\n\n" + text;
    else messages.push({ role, content: text });
  }
  if (messages.at(-1)?.role !== "user") return null;
  const priorReply = messages[0]?.role === "assistant" ? messages.shift().content : "";
  const settings = body.generationConfig || {};
  const maxTokens = Number.isFinite(settings.maxOutputTokens) ? Math.max(1, Math.min(4096, Math.floor(settings.maxOutputTokens))) : 4096;
  const reasoning = { reasoning_budget: Math.floor(maxTokens / 4) };
  const json = settings.responseMimeType === "application/json";
  const format = json ? "Return only the requested valid JSON." : "";
  const context = [system, priorReply && "Earlier assistant reply for context:\n" + priorReply, format].filter(Boolean).join("\n\n");
  if (context) messages.unshift({ role: "system", content: context });

  return {
    model: model.upstream,
    messages,
    stream,
    ...(json ? { response_format: { type: "json_object" } } : {}),
    temperature: Number.isFinite(settings.temperature) ? Math.max(0, Math.min(1, settings.temperature)) : 0.4,
    max_tokens: maxTokens,
    ...reasoning
  };
}

const FINISH = { stop: "STOP", length: "MAX_TOKENS", content_filter: "SAFETY" };
function toGeminiPayload(data, stream) {
  const choice = data.choices?.[0];
  const text = (stream ? choice?.delta : choice?.message)?.content;
  const finishReason = choice?.finish_reason;
  const reason = Object.hasOwn(FINISH, finishReason) ? FINISH[finishReason] : undefined;
  return {
    ...(typeof text === "string" || reason ? {
      candidates: [{
        content: { role: "model", parts: typeof text === "string" && text ? [{ text }] : [] },
        ...(reason ? { finishReason: reason } : {})
      }]
    } : {}),
    ...(Number.isFinite(data.usage?.completion_tokens) ? {
      usageMetadata: { candidatesTokenCount: data.usage.completion_tokens }
    } : {})
  };
}

function translateStream(body) {
  let buffer = "";
  let finished = false;
  const event = (value, controller) => controller.enqueue("data: " + JSON.stringify(value) + "\n\n");
  const interrupted = { error: { code: 502, status: "UNAVAILABLE", message: "NVIDIA yanıtı yarıda kesildi." } };
  function frame(block, controller) {
    const data = block.split(/\r?\n/).filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart()).join("\n");
    if (!data) return;
    if (data === "[DONE]") { finished = true; return; }
    const value = JSON.parse(data);
    if (value.error) {
      event(interrupted, controller);
      finished = true;
      return;
    }
    if (value.choices?.[0]?.finish_reason) finished = true;
    const payload = toGeminiPayload(value, true);
    if (payload.candidates || payload.usageMetadata) event(payload, controller);
  }
  return body.pipeThrough(new TextDecoderStream()).pipeThrough(new TransformStream({
    transform(chunk, controller) {
      buffer += chunk;
      let boundary;
      while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
        frame(buffer.slice(0, boundary.index), controller);
        buffer = buffer.slice(boundary.index + boundary[0].length);
      }
    },
    flush(controller) {
      if (buffer.trim()) frame(buffer, controller);
      if (!finished) event(interrupted, controller);
    }
  })).pipeThrough(new TextEncoderStream());
}

export async function nvidiaChat(url, key, body, stream, signal, model) {
  const input = toNvidiaRequest(body, stream, model);
  if (!input) return error(400, "INVALID_ARGUMENT", "Bu NVIDIA modeli yalnızca metin destekler. Fotoğraf, ses veya video içeren sohbetlerde Gemini seç.");

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 13000);
  const headers = { "content-type": "application/json", accept: stream ? "text/event-stream" : "application/json",
    authorization: "Bearer " + key };
  let upstream;
  try {
    upstream = await fetch(url, { method: "POST", headers, body: JSON.stringify(input),
      redirect: "error", signal: AbortSignal.any([signal, timeout.signal]) });
  } catch {
    return unavailable();
  } finally {
    clearTimeout(timer);
  }

  if (!upstream.ok) {
    upstream.body?.cancel().catch(() => {});
    switch (upstream.status) {
      case 400: return error(400, "INVALID_ARGUMENT", "NVIDIA modeli bu isteği kabul etmedi.");
      case 401:
      case 403: return error(403, "PERMISSION_DENIED", "KampüsAI sunucusunun NVIDIA modeli için erişim yetkisini doğrulayamadı.");
      case 404: return error(404, "NOT_FOUND", "Seçili NVIDIA modeli bu sunucuda bulunamadı.");
      case 429: return error(429, "RESOURCE_EXHAUSTED", "NVIDIA sağlayıcısının kullanım sınırına ulaşıldı. Daha sonra tekrar dene veya başka bir model seç.");
      default: return unavailable();
    }
  }
  if (stream) {
    if (!upstream.body || !upstream.headers.get("content-type")?.includes("text/event-stream")) {
      upstream.body?.cancel().catch(() => {});
      return unavailable();
    }
    return new Response(translateStream(upstream.body), { headers: { "content-type": "text/event-stream" } });
  }
  try {
    const result = toGeminiPayload(await upstream.json(), false);
    return result.candidates ? Response.json(result) : unavailable();
  } catch {
    return unavailable();
  }
}
