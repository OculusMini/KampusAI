(function (root) {
  const archiveUrl = "https://www.osym.gov.tr/SinavGrubu/Menu/323";
  // ÖSYM'nin resmî arşivindeki temel kitapçıklar. Soru metni, görseli veya cevap anahtarı paketlenmez.
  const paths = {
    2018: ["2018/YKS/TYT_01072018.pdf", "2018/YKS/AYT_01072018.pdf", "2018/YKS/YDTALM_01072018.pdf", "2018/YKS/YDTARP_01072018.pdf", "2018/YKS/YDTFRN_01072018.pdf", "2018/YKS/YDTING01072018.pdf", "2018/YKS/YDTRUS_01072018.pdf"],
    2019: ["2019/YKS/TSK/tyt_yks_2019_web.pdf", "2019/YKS/TSK/ayt_yks_2019_web.pdf", "2019/YKS/TSK/ydt_almanca_yks_2019_web.pdf", "2019/YKS/TSK/ydt_arapca_yks_2019_web.pdf", "2019/YKS/TSK/ydt_fransizca_yks_2019_web.pdf", "2019/YKS/TSK/ydt_ingilizce_yks_2019_web.pdf", "2019/YKS/TSK/ydt_rusca_yks_2019_web.pdf"],
    2020: ["2020/YKS/TSK/tyt_yks_2020.pdf", "2020/YKS/TSK/ayt_yks_2020.pdf", "2020/YKS/TSK/ydt_almanca_yks_2020.pdf", "2020/YKS/TSK/ydt_arapca_yks_2020.pdf", "2020/YKS/TSK/ydt_fransizca_yks_2020.pdf", "2020/YKS/TSK/ydt_ingilizce_yks_2020.pdf", "2020/YKS/TSK/ydt_rusca_yks_2020.pdf"],
    2021: ["2021/YKS/TSK/tyt_yks_2021.pdf", "2021/YKS/TSK/ayt_yks_2021.pdf", "2021/YKS/TSK/ydt_almanca_yks_2021.pdf", "2021/YKS/TSK/ydt_arapca_yks_2021.pdf", "2021/YKS/TSK/ydt_fransizca_yks_2021.pdf", "2021/YKS/TSK/ydt_ingilizce_yks_2021.pdf", "2021/YKS/TSK/ydt_rusca_yks_2021.pdf"],
    2022: ["2022/YKS/TSK/yks_2022_tyt.pdf", "2022/YKS/TSK/yks_2022_ayt.pdf", "2022/YKS/TSK/yks_2022_ydt_almanca.pdf", "2022/YKS/TSK/yks_2022_ydt_arapca.pdf", "2022/YKS/TSK/yks_2022_ydt_fransizca.pdf", "2022/YKS/TSK/yks_2022_ydt_ingilizce.pdf", "2022/YKS/TSK/yks_2022_ydt_rusca.pdf"],
    2023: ["2023/YKS/TSK/yks_tyt_2023_kitapcik_T23ky.pdf", "2023/YKS/TSK/yks_ayt_2023_kitapcik_g5A2H.pdf", "2023/YKS/TSK/yks_ydt_alm_2023_kitapcik_d9VpY.pdf", "2023/YKS/TSK/yks_ydt_arp_2023_kitapcik_Bm6Cu.pdf", "2023/YKS/TSK/yks_ydt_fra_2023_kitapcik_z4L3t.pdf", "2023/YKS/TSK/yks_ydt_ing_2023_kitapcik_Sp72a.pdf", "2023/YKS/TSK/yks_ydt_rus_2023_kitapcik_F8Rcg.pdf"],
    2024: ["2024/YKS/TSK/yks_tyt_2024_kitapcik_T24kt.pdf", "2024/YKS/TSK/yks_ayt_2024_kitapcik_ts85k.pdf", "2024/YKS/TSK/yks_ydt_alm_2024_kitapcik_d35Vs.pdf", "2024/YKS/TSK/yks_ydt_arp_2024_kitapcik_Bm8PV.pdf", "2024/YKS/TSK/yks_ydt_fra_2024_kitapcik_z8hT3.pdf", "2024/YKS/TSK/yks_ydt_ing_2024_kitapcik_Sp865a.pdf", "2024/YKS/TSK/yks_ydt_rus_2024_kitapcik_T78Rcg.pdf"],
    2025: ["2025/YKS/TSK/yks_tyt_2025_kitapcik_d250.pdf", "2025/YKS/TSK/yks_ayt_2025_kitapcik_st12.pdf", "2025/YKS/TSK/yks_ydt_alm_2025_kitapcik_pt65.pdf", "2025/YKS/TSK/yks_ydt_arp_2025_kitapcik_Bh8V.pdf", "2025/YKS/TSK/yks_ydt_fra_2025_kitapcik_ms7t.pdf", "2025/YKS/TSK/yks_ydt_ing_2025_kitapcik_Si42.pdf", "2025/YKS/TSK/yks_ydt_rus_2025_kitapcik_D8V6.pdf"],
    2026: ["2026/YKS/TSK/yks_tyt_2026_kitapcik_d350.pdf", "2026/YKS/TSK/yks_ayt_2026_kitapcik_kt12.pdf", "2026/YKS/TSK/ydt_alm_2026_kitapcik_hm55.pdf", "2026/YKS/TSK/ydt_arp_2026_kitapcik_Di5T.pdf", "2026/YKS/TSK/ydt_fra_2026_kitapcik_ir8m.pdf", "2026/YKS/TSK/ydt_ing_2026_kitapcik_Di55.pdf", "2026/YKS/TSK/ydt_rus_2026_kitapcik_Dk8m.pdf"]
  };
  const sections = [
    ["TYT", 0, "tur", ["Türkçe", "Turkish", "Türkisch"], [1, 40], "Türkçe"],
    ["TYT", 0, "tar", ["Tarih", "History", "Geschichte"], [1, 5], "Sosyal Bilimler"],
    ["TYT", 0, "cog", ["Coğrafya", "Geography", "Geografie"], [6, 10], "Sosyal Bilimler"],
    ["TYT", 0, "fel", ["Felsefe", "Philosophy", "Philosophie"], [11, 15], "Sosyal Bilimler"],
    ["TYT", 0, "din", ["Din Kültürü", "Religious Culture", "Religionskunde"], [16, 20], "Sosyal Bilimler"],
    ["TYT", 0, "fel-ek", ["İlave Felsefe", "Additional Philosophy", "Zusatzaufgaben Philosophie"], [21, 25], "Sosyal Bilimler", true],
    ["TYT", 0, "mat", ["Matematik ve Geometri", "Mathematics and Geometry", "Mathematik und Geometrie"], [1, 40], "Temel Matematik"],
    ["TYT", 0, "fiz", ["Fizik", "Physics", "Physik"], [1, 7], "Fen Bilimleri"],
    ["TYT", 0, "kim", ["Kimya", "Chemistry", "Chemie"], [8, 14], "Fen Bilimleri"],
    ["TYT", 0, "biy", ["Biyoloji", "Biology", "Biologie"], [15, 20], "Fen Bilimleri"],
    ["AYT", 1, "edb", ["Türk Dili ve Edebiyatı", "Turkish Language and Literature", "Türkische Sprache und Literatur"], [1, 24], "Türk Dili ve Edebiyatı–Sosyal Bilimler-1"],
    ["AYT", 1, "tar1", ["Tarih-1", "History-1", "Geschichte-1"], [25, 34], "Türk Dili ve Edebiyatı–Sosyal Bilimler-1"],
    ["AYT", 1, "cog1", ["Coğrafya-1", "Geography-1", "Geografie-1"], [35, 40], "Türk Dili ve Edebiyatı–Sosyal Bilimler-1"],
    ["AYT", 1, "tar2", ["Tarih-2", "History-2", "Geschichte-2"], [1, 11], "Sosyal Bilimler-2"],
    ["AYT", 1, "cog2", ["Coğrafya-2", "Geography-2", "Geografie-2"], [12, 22], "Sosyal Bilimler-2"],
    ["AYT", 1, "fel", ["Felsefe Grubu", "Philosophy Group", "Philosophiegruppe"], [23, 34], "Sosyal Bilimler-2"],
    ["AYT", 1, "din", ["Din Kültürü", "Religious Culture", "Religionskunde"], [35, 40], "Sosyal Bilimler-2"],
    ["AYT", 1, "fel-ek", ["İlave Felsefe Grubu", "Additional Philosophy Group", "Zusatzaufgaben Philosophie"], [41, 46], "Sosyal Bilimler-2", true],
    ["AYT", 1, "mat", ["Matematik ve Geometri", "Mathematics and Geometry", "Mathematik und Geometrie"], [1, 40], "Matematik"],
    ["AYT", 1, "fiz", ["Fizik", "Physics", "Physik"], [1, 14], "Fen Bilimleri"],
    ["AYT", 1, "kim", ["Kimya", "Chemistry", "Chemie"], [15, 27], "Fen Bilimleri"],
    ["AYT", 1, "biy", ["Biyoloji", "Biology", "Biologie"], [28, 40], "Fen Bilimleri"],
    ["YDT", 2, "alm", ["Almanca", "German", "Deutsch"], [1, 80], "Almanca"],
    ["YDT", 3, "arp", ["Arapça", "Arabic", "Arabisch"], [1, 80], "Arapça"],
    ["YDT", 4, "fra", ["Fransızca", "French", "Französisch"], [1, 80], "Fransızca"],
    ["YDT", 5, "ing", ["İngilizce", "English", "Englisch"], [1, 80], "İngilizce"],
    ["YDT", 6, "rus", ["Rusça", "Russian", "Russisch"], [1, 80], "Rusça"]
  ].map(([exam, file, code, name, range, test, alternative = false]) => ({
    exam, file, id: exam + "-" + code, name, range, test, alternative
  }));
  const years = Object.keys(paths).map(Number).reverse();
  function source(year) {
    if (!years.includes(year)) return archiveUrl;
    return "https://www.osym.gov.tr/" + year + "yks-tyt-ayt-" + (year >= 2020 ? "ve-" : "") + "ydt-temel-soru-kitapciklari-ve-cevap-anahtarlari";
  }
  function list({ year, exam, subject } = {}) {
    return years.filter(y => !year || y === year).flatMap(y => sections
      .filter(s => (!exam || s.exam === exam) && (!subject || s.id === subject))
      .map(s => ({ ...s, year: y, key: y + "-" + s.id, url: "https://dokuman.osym.gov.tr/pdfdokuman/" + paths[y][s.file] })));
  }
  const api = { archiveUrl, years, sections, source, list };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.App.yksArchive = api;
})(typeof window === "object" ? window : globalThis);
