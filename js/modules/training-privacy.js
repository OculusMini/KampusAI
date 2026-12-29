(function () {
  const MASK = "*****";
  const MAX_TEXT = 6000;
  const MAX_PHOTO = 500000;
  const MIN_READ_CONFIDENCE = 60;
  const fields = /(^|[^\p{L}\p{N}])((?:ad(?:[ıiİI](?:n[ıiİI]z)?|[ıiİI]m)?(?:[ \t/–-]+soyad(?:[ıiİI](?:n[ıiİI]z)?)?)?|soyad(?:[ıiİI](?:n[ıiİI]z)?|[ıiİI]m)?|[iıİI]s[iıİI]m|okul(?:unuz|[ \t]+(?:ad[ıiİI]|[iıİI]sm[iıİI]))?|t[. \t]*c\.?[ \t]*(?:k[iıİI]ml[iıİI]k[ \t]*)?(?:no(?:su)?|numaras[ıiİI])?)[ \t]*[:=][ \t]*)([^,;|\r\n]+)/gimu;
  const header = /(^|\n)([ \t]*(?:[öo][ğg]renc[iıİI][ \t]+)?(?:ad[ıiİI]?[ \t/–-]+soyad[ıiİI]?|okul[ \t]+ad[ıiİI]|(?:ben[iıİI]m[ \t]+)?(?:ad[ıiİI]m|soyad[ıiİI]m))(?:[ \t]+|[ \t]*:?[ \t]*\r?\n[ \t]*))([^,;|\r\n]+)/giu;
  const school = /(^|[^\p{L}\p{N}])((?:[\p{L}\p{N}'’.-]+[ \t]+){1,8}(?:l[iıİI]ses[iıİI]|ortaokulu|[iıİI]lkokulu|kolej[iıİI]))(?![\p{L}\p{N}])/giu;
  const identifiers = [
    /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu,
    /(?:\+?90[ \t.-]*)?0?[ \t]*\(?5\d{2}\)?[ \t.-]*\d{3}[ \t.-]*\d{2}[ \t.-]*\d{2}\b/gu,
    /\b(?:\d[ \t.-]?){10}\d\b/gu,
  ];
  const normalized = value => typeof value === "string"
    ? value.normalize("NFKC").replace(/[\u200B-\u200D\u2060\uFEFF]/g, "").trim()
    : "";

  function sensitiveRanges(value) {
    const spans = [];
    for (const pattern of [fields, header]) {
      for (const match of value.matchAll(pattern)) {
        const first = match.index + match[1].length + match[2].length;
        const followingQuestion = match[3].search(/[ \t]+soru[ \t]*:/i);
        const end = followingQuestion === -1 ? match[3].trimEnd().length : followingQuestion;
        if (end) spans.push([first, first + end]);
      }
    }
    for (const match of value.matchAll(school)) {
      const first = match.index + match[1].length;
      spans.push([first, first + match[2].length]);
    }
    for (const pattern of identifiers) {
      for (const match of value.matchAll(pattern)) spans.push([match.index, match.index + match[0].length]);
    }
    spans.sort((left, right) => left[0] - right[0]);
    const merged = [];
    for (const span of spans) {
      const last = merged[merged.length - 1];
      if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
      else merged.push(span);
    }
    return merged;
  }

  function text(input) {
    const value = normalized(input);
    if (value.length > MAX_TEXT) return null;
    const spans = sensitiveRanges(value);
    if (!spans.length) return value;
    let result = "", end = 0;
    for (const [first, after] of spans) {
      result += value.slice(end, first) + MASK;
      end = after;
    }
    result += value.slice(end);
    return result.replaceAll(MASK, "").trim() ? result : "";
  }

  function validBox(box, scan) {
    return box && [box.x0, box.x1, box.y0, box.y1].every(Number.isFinite) &&
      box.x0 >= 0 && box.y0 >= 0 && box.x1 <= scan.width && box.y1 <= scan.height &&
      box.x1 > box.x0 && box.y1 > box.y0;
  }

  async function photo(uri) {
    if (typeof uri !== "string" || !/^data:image\/(?:png|jpeg|webp);base64,/i.test(uri)) return;
    const image = new Image();
    image.src = uri;
    await image.decode();
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1100 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    await App.lazy.load("soruAsistani");
    const reader = App.soruAsistani;
    const scan = reader.prepare(canvas);
    const result = await reader.recognize(scan, null, { withLines: true });
    if (result.confidence < MIN_READ_CONFIDENCE || !result.lines.length || !result.text.trim()) return;

    const rows = result.lines.map(line => ({ text: normalized(line.text), box: line.bbox })).filter(line => line.text);
    if (!rows.every(row => validBox(row.box, scan))) return;
    const transcription = rows.map(row => row.text).join("\n");
    if (transcription.length > MAX_TEXT || transcription.replace(/\s/g, "") !== normalized(result.rawText).replace(/\s/g, "")) return;

    const spans = sensitiveRanges(transcription);
    let start = 0;
    ctx.fillStyle = "#202124";
    for (const row of rows) {
      const end = start + row.text.length;
      if (spans.some(([first, after]) => first < end && after > start)) {
        const { x0, x1, y0, y1 } = row.box;
        const x = Math.floor(x0 * canvas.width / scan.width) - 5;
        const y = Math.floor(y0 * canvas.height / scan.height) - 5;
        const right = Math.ceil(x1 * canvas.width / scan.width) + 5;
        const bottom = Math.ceil(y1 * canvas.height / scan.height) + 5;
        ctx.fillRect(x, y, right - x, bottom - y);
      }
      start = end + 1;
    }

    // Rasterizing the copy also removes the source picture's metadata.
    for (const quality of [0.82, 0.67, 0.51]) {
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= MAX_PHOTO) return data;
    }
  }

  App.trainingPrivacy = { text, photo };
})();
