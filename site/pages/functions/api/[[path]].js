export function onRequest({ request, env }) {
  const url = new URL(request.url);
  const path = url.pathname.slice('/api'.length);
  const read = /^\/(?:health|durum|v1beta\/models)$/.test(path);
  const generate = /^\/v1beta\/models\/[\w.-]+:(?:streamGenerateContent|generateContent|batchEmbedContents)$/.test(path);
  if (!(read && request.method === 'GET' || generate && request.method === 'POST' ||
    ((read || generate) && request.method === 'OPTIONS'))) return new Response('Not found', { status: 404 });
  url.pathname = path;
  return env.KAMPUSAI_AI.fetch(new Request(url, request));
}
