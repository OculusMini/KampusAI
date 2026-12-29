/* =========================================================
   calc.js — yapay zekanın "hesapla" aracı (güvenli hesap makinesi)

   Cihazdaki küçük model (Gemma 4 E4B) uzun matematik çözümlerinde işlemi kafadan
   yapınca hata yapabiliyor. Bu araçla model işlemi gönderir, sonucu biz hesaplarız:
     hesapla("(3/4 + 2/3) * 12") → "17"
   Kod çalıştırılmaz (eval yok): ifade ayrıştırılır, yalnızca izin verilen işlemler uygulanır.
   Aynı değerlendirici uygulamadaki bilimsel hesap makinesini de çalıştırır.
   ========================================================= */
(function () {
  const rad = (x) => (x * Math.PI) / 180;
  const deg = (x) => (x * 180) / Math.PI;
  function tangent(x, period = 180) {
    const distance = Math.abs(Math.abs(x % period) - period / 2);
    // Only allow a few floating-point rounding units for radian constants such as 3*pi/2.
    const rounding = period === Math.PI ? Number.EPSILON * Math.PI : 0;
    if (distance <= rounding) throw new Error("tanjant bu açıda tanımsız");
    return Math.tan(period === 180 ? rad(x % period) : x % period);
  }
  const intArg = (x) => {
    if (!Number.isInteger(x) || x < 0 || x > 500) throw new Error("tam sayı (0–500) gerekir");
    return x;
  };
  const fact = (n) => { intArg(n); let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const perm = (n, r) => { intArg(n); intArg(r); if (r > n) return 0; let p = 1; for (let i = 0; i < r; i++) p *= n - i; return p; };
  const comb = (n, r) => { intArg(n); intArg(r); if (r > n) return 0; r = Math.min(r, n - r); let c = 1; for (let i = 1; i <= r; i++) c = (c * (n - r + i)) / i; return Math.round(c); };
  const gcd = (a, b) => { intArg(Math.abs(a)); intArg(Math.abs(b)); a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const FN = {
    sqrt: Math.sqrt, kok: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil,
    sin: (x) => Math.sin(rad(x)), cos: (x) => Math.cos(rad(x)), tan: tangent,
    asin: (x) => deg(Math.asin(x)), acos: (x) => deg(Math.acos(x)), atan: (x) => deg(Math.atan(x)),
    log: (x, b) => (b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b)), ln: Math.log, log2: Math.log2,
    factorial: fact, fakt: fact, comb, perm, gcd, ebob: gcd,
    lcm: (a, b) => Math.abs(a * b) / gcd(a, b), ekok: (a, b) => Math.abs(a * b) / gcd(a, b),
    min: Math.min, max: Math.max
  };
  const CONST = { pi: Math.PI, "π": Math.PI, e: Math.E };

  function evaluate(src, options = {}) {
    const functions = {
      ...FN,
      ...(options.radians ? { sin: Math.sin, cos: Math.cos, asin: Math.asin, acos: Math.acos, atan: Math.atan } : {}),
      tan: x => {
        const period = options.radians ? Math.PI : 180;
        if (options.onTangent) options.onTangent(x / period);
        return tangent(x, period);
      }
    };
    const s = String(src).replace(/×/g, "*").replace(/÷/g, "/").replace(/√/g, "sqrt").replace(/\*\*/g, "^");
    if (s.length > 300) throw new Error("ifade çok uzun");
    let i = 0;
    const peek = () => { while (s[i] === " ") i++; return s[i]; };
    const eat = (c) => { if (peek() === c) { i++; return true; } return false; };
    function number(decimalComma) {
      const pattern = decimalComma
        ? /^(?:\d+(?:\.\d*|,\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?/
        : /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/;
      const m = pattern.exec(s.slice(i));
      if (!m) return null;
      i += m[0].length;
      return Number(m[0].replace(",", "."));
    }
    function callFunction(name) {
      if (!Object.hasOwn(functions, name)) throw new Error("bilinmeyen işlev: " + name);
      const fn = functions[name];
      const max = name === "min" || name === "max" ? Infinity : fn.length;
      const min = max === Infinity || name === "log" ? 1 : max;
      const wrongArity = () => {
        const expected = min === max ? String(min) : max === Infinity ? "en az " + min : min + " veya " + max;
        const guidance = max === 1 ? " Ondalık virgülü boşluksuz yazın (ör. 2,25)." : "";
        return new Error(name + " " + expected + " argüman bekler." + guidance);
      };
      const args = [];
      if (!eat(")")) {
        do {
          if (args.length === max) throw wrongArity();
          // Multi-argument calls reserve ungrouped commas as separators, including log(x, base).
          args.push(expr(max === 1));
          if (!eat(",")) break;
          if (peek() === ")" || peek() === undefined) throw new Error(name + " için virgülden sonra argüman eksik.");
        } while (true);
        if (!eat(")")) throw new Error("')' eksik");
      }
      if (args.length < min) throw wrongArity();
      return fn(...args);
    }
    function primary(decimalComma) {
      peek();
      if (eat("(")) {
        const v = expr();
        if (peek() === ",") throw new Error("parantez içinde tek ifade gerekir. Ondalık virgülü boşluksuz yazın (ör. 2,5).");
        if (!eat(")")) throw new Error("')' eksik");
        return v;
      }
      const n = number(decimalComma);
      if (n !== null) return n;
      const m = /^[A-Za-zπ][A-Za-z0-9_]*/.exec(s.slice(i));
      if (!m) throw new Error("beklenmeyen karakter: " + (s[i] || "son"));
      i += m[0].length;
      const name = m[0];
      if (eat("(")) return callFunction(name);
      if (name in CONST) return CONST[name];
      throw new Error("bilinmeyen ad: " + name);
    }
    function power(decimalComma) {            // !, üs ve tekli eksiden önce gelir: -3!^2 = -36
      let base = primary(decimalComma);
      while (eat("!")) base = fact(base);
      if (eat("^")) {
        const ex = unary(decimalComma);
        if (Math.abs(ex) > 1000) throw new Error("üs çok büyük");
        if (base < 0 && !Number.isInteger(ex)) throw new Error("negatif sayının kesirli kuvveti gerçek sayı değil (küp kök için cbrt kullan)");
        return Math.pow(base, ex);
      }
      return base;
    }
    function unary(decimalComma) {
      if (eat("-")) return -unary(decimalComma);
      if (eat("+")) return unary(decimalComma);
      return power(decimalComma);
    }
    function term(decimalComma) {
      let v = unary(decimalComma);
      for (;;) {
        if (eat("*")) v *= unary(decimalComma);
        else if (eat("/")) { const d = unary(decimalComma); if (d === 0) throw new Error("sıfıra bölme"); v /= d; }
        else if (eat("%")) v %= unary(decimalComma);
        else return v;
      }
    }
    function expr(decimalComma = true) {
      let v = term(decimalComma);
      for (;;) { if (eat("+")) v += term(decimalComma); else if (eat("-")) v -= term(decimalComma); else return v; }
    }
    const v = expr();
    if (peek() === ",") throw new Error("bir sayı için tek ondalık virgül kullanın ve boşluk bırakmayın (ör. 2,5).");
    if (peek() !== undefined) throw new Error("fazla karakter: " + s.slice(i));
    if (!Number.isFinite(v)) throw new Error("sonuç tanımsız");
    return v;
  }

  /** Sonucu okunur yaz: tam sayı, basit kesir (≈ ondalık) ya da 10 anlamlı basamak */
  function format(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9 && Math.abs(v) < 1e15) return String(Math.round(v));
    for (let d = 2; d <= 1000; d++) {
      const n = v * d;
      if (Math.abs(n - Math.round(n)) < 1e-9) return Math.round(n) + "/" + d + " (≈ " + Number(v.toPrecision(6)) + ")";
    }
    return String(Number(v.toPrecision(10)));
  }

  function run(ifade) {
    try { return format(evaluate(ifade)); } catch (e) { return "Hata: " + (e && e.message); }
  }

  const TOOL = {
    type: "function",
    function: {
      name: "hesapla",
      description: "Bir matematik ifadesini kesin olarak hesaplar. Toplama, çarpma, kesir, üs, kök gibi her sayısal işlemde kafadan hesaplamak yerine bunu kullan. Desteklenenler: + - * / ^ % ( ), sqrt, cbrt, abs, sin/cos/tan (derece), log(x) (10 tabanı), log(x, b), ln, factorial, comb(n,r), perm(n,r), gcd, lcm, pi, e.",
      parameters: { type: "object", properties: { ifade: { type: "string", description: "Ör. (3/4 + 2/3) * 12" } }, required: ["ifade"] }
    }
  };
  const INSTRUCTION_TR = "Bir hesap gerektiğinde (toplama, çarpma, kesir, üs, kök, trigonometri) sonucu kafadan bulma; hesapla aracını çağır ve aracın verdiği sonucu kullan.";
  const INSTRUCTION_EN = "Whenever a calculation is needed (arithmetic, fractions, powers, roots, trigonometry), don't compute it in your head; call the hesapla tool and use its result.";

  /** Bir araç çağrısını çalıştır: { name, args } → sonuç metni */
  function call(name, args) {
    if (name !== "hesapla") return "Bilinmeyen araç: " + name;
    if (typeof args === "string") { try { args = JSON.parse(args); } catch (e) { args = { ifade: args }; } }
    return run((args && args.ifade) || "");
  }

  App.calc = {
    TOOL, call, run, evaluate,
    instruction: () => (App.i18n && App.i18n.lang && App.i18n.lang !== "tr" ? INSTRUCTION_EN : INSTRUCTION_TR),
    /** Ayarlar → Yapay zeka → "Matematikte hesap makinesi kullan" (cihazdaki model için).
        Varsayılan KAPALI: 2026 YKS'nin 80 matematik sorusunda araçla 43, araçsız 49 doğru çıktı (model aracı
        yalnızca 16 soruda kullandı). İsteyen açabilir; daha iyi bir model ya da istemle yeniden ölçülebilir. */
    enabled: () => App.prefs.get("aiHesap", false) === true
  };
})();
