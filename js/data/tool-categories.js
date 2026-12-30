/* One taxonomy shared by the sidebar, tool catalogue and page breadcrumbs.
   routes: grubun bütün araçları; yan menüde ve Tüm araçlar sayfasında bu sırayla görünür. */
(function () {
  const groups = [
    {
      id: "ai",
      icon: "sparkle",
      title: ["Yapay zekâ", "AI", "KI"],
      description: ["Sor, anlat, çözümünü kontrol et", "Ask, explain and check your work"],
      routes: ["", "soru-asistani", "video", "bana-ogret", "kavram", "dinle-konus", "sesli"],
    },
    {
      id: "study",
      icon: "book",
      title: ["Ders çalış", "Study", "Lernen"],
      description: ["Konu, soru, yazılı, formül ve sınıf ödevleri", "Topics, questions, exams, formulas and class work"],
      routes: ["konular", "cikmis-sorular", "yazili", "formuller", "siniflarim", "odevlerim", "konusma", "podcast"],
    },
    {
      id: "practice",
      icon: "refresh",
      title: ["Pratik yap", "Practise", "Üben"],
      description: ["Pekiştir, hatanı bul, kendini sına", "Practise, find errors and test yourself"],
      routes: ["tekrar", "denemeler", "oyunlar", "duello", "sozlu-prova", "yanlislar"],
    },
    {
      id: "explore",
      icon: "globe",
      title: ["Haritalar ve 3B", "Maps & 3D", "Karten & 3D"],
      description: ["Deney yap, 3B modelleri, dünyayı ve tarihi keşfet", "Run experiments and explore 3D models, the world and history"],
      routes: ["bilim-lab", "modeller", "dunya-tarih", "kure", "atlas", "zaman"],
    },
    {
      id: "track",
      icon: "chart",
      title: ["Planla ve izle", "Plan & track", "Planen & verfolgen"],
      description: ["Gününü planla, hedefini ve ilerlemeni izle", "Plan your day and follow your goals"],
      routes: ["bugun", "program", "gelisimim", "hedefim", "panel", "dersler-arasi-hatalar", "derse-hazirlik", "optik-form", "harita", "kok", "karne", "puan", "kariyer", "meslek", "tercih"],
    },
    {
      id: "classroom",
      icon: "grad",
      title: ["Öğretmen alanı", "Teacher area"],
      description: ["Ödev, QR, değerlendirme ve araştırma", "Assignments, QR, reviews and research"],
      routes: ["sinif-modu", "sinif", "bilimsel-denetim"],
    },
    {
      id: "tools",
      icon: "compass",
      title: ["Yardım ve ayarlar", "Help & settings"],
      description: ["Hesap araçları, favoriler ve yardım", "Calculation tools, favourites and help"],
      routes: ["araclar", "hesaplar", "rehber", "ogretmen-basvuru", "hakkinda", "odak", "favorilerim", "hesap"],
    },
  ];
  function groupFor(route) {
    if (["ph","ekosistem"].includes(String(route).split("/")[0])) return groups.find(g=>g.id==="explore");
    return (
      groups.find((g) => g.routes.includes(String(route).split("/")[0])) ||
      groups[groups.length - 1]
    );
  }
  const text = (pair) => (App.i18n && App.i18n.pick ? App.i18n.pick(pair[0],pair[1],pair[2]) : (pair[App.i18n?.lang === "en" ? 1 : 0]));
  App.toolCategories = { groups, groupFor, text };
})();
