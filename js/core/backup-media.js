(function () {
  const textFields = ["title", "body", "notes", "source"];
  function validSlide(slide) {
    return Boolean(slide && typeof slide.title === "string" &&
      textFields.every(key => slide[key] == null || typeof slide[key] === "string") &&
      (slide.image == null || typeof slide.image === "string"));
  }

  async function png(value) {
    const prefix = "data:image/png;base64,";
    if (typeof value !== "string" || !value.startsWith(prefix) || value.length > 8 * 1024 * 1024) return null;
    try {
      const bytes = Uint8Array.from(atob(value.slice(prefix.length)), c => c.charCodeAt(0));
      const signature = [137, 80, 78, 71, 13, 10, 26, 10];
      if (bytes.length < 45 || !signature.every((byte, i) => bytes[i] === byte)) return null;
      const data = new DataView(bytes.buffer);
      if (data.getUint32(8) !== 13 || data.getUint32(12) !== 0x49484452) return null;
      const w = data.getUint32(16), h = data.getUint32(20);
      if (!w || !h || w > 4096 || h > 4096 || w * h > 8_000_000) return null;
      let end = 8, imageData = false;
      while (end + 12 <= bytes.length) {
        const length = data.getUint32(end), type = data.getUint32(end + 4);
        end += 12 + length;
        if (end > bytes.length) return null;
        if (type === 0x49444154 && length) imageData = true;
        if (type === 0x49454e44) {
          if (length || end !== bytes.length || !imageData) return null;
          const image = new Image();
          image.src = value;
          await image.decode();
          return image.naturalWidth === w && image.naturalHeight === h ? value : null;
        }
      }
    } catch { /* Invalid or undecodable image. */ }
    return null;
  }

  function saveAndroid(blob, filename, write) {
    return new Promise((resolve, reject) => {
      if (window.__kampusOfficeSaved) { reject(new Error("Another file picker is open.")); return; }
      const reader = new FileReader();
      window.__kampusOfficeSaved = state => {
        delete window.__kampusOfficeSaved;
        if (state === "saved" || state === "cancelled") resolve(state);
        else reject(new Error("Could not write the file."));
      };
      reader.onerror = reader.onabort = () => window.__kampusOfficeSaved("error");
      reader.onload = () => {
        try { write(filename, String(reader.result).split(",")[1]); }
        catch { window.__kampusOfficeSaved("error"); }
      };
      try { reader.readAsDataURL(blob); }
      catch { window.__kampusOfficeSaved("error"); }
    });
  }

  App.backupMedia = { png, saveAndroid, validSlide, validSlides: slides => Array.isArray(slides) && slides.length <= 12 && slides.every(validSlide) };
})();
