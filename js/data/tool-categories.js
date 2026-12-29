/* One taxonomy shared by the sidebar, tool catalogue and page breadcrumbs.
   routes: grubun bütün araçları (Tüm araçlar sayfası). menu: yan menüde görünen kısa liste;
   geri kalanlar menüdeki aramadan ve Tüm araçlar sayfasından açılır. */
(function () {
  const groups = [
    {
      id: "ai",
      icon: "sparkle",
      menu: ["soru-asistani", "bana-ogret", "video", "dinle-konus"],
      title: ["Yapay zekâ", "AI assistant", "KI-Assistent"],
      description: [
        "Sor, anlat, çözümünü kontrol et",
        "Ask, explain and check your work",
      ],
      routes: [
        "",
        "soru-asistani",
        "video",
        "sesli",
        "dinle-konus",
        "bana-ogret",
        "kavram",
      ],
    },
    {
      id: "study",
      icon: "book",
      menu: ["konular", "cikmis-sorular", "bilim-lab", "formuller", "yazili"],
      title: ["Ders çalış", "Study & resources"],
      description: [
        "Konu, formül, yazılı ve dil çalış",
        "Topics, formulas, exams and languages",
      ],
      routes: ["konular", "cikmis-sorular", "bilim-lab", "formuller", "yazili", "konusma", "podcast"],
    },
    {
      id: "practice",
      icon: "refresh",
      menu: ["tekrar", "denemeler", "oyunlar"],
      title: ["Pratik yap", "Practise & review"],
      description: [
        "Pekiştir, hatanı bul, kendini sına",
        "Practise, find errors and test yourself",
      ],
      routes: [
        "tekrar",
        "denemeler",
        "sozlu-prova",
        "yanlislar",
        "simulasyon",
        "deneme-kocu",
        "oyunlar",
        "duello",
      ],
    },
    {
      id: "explore",
      icon: "globe",
      menu: ["dunya-tarih", "modeller"],
      title: ["Haritalar ve 3B", "Maps & 3D"],
      description: [
        "Dünyayı, tarihi ve modelleri keşfet",
        "Explore the world, history and models",
      ],
      routes: [
        "kure",
        "atlas",
        "modeller",
        "zaman",
        "dunya-tarih",
      ],
    },
    {
      id: "track",
      icon: "chart",
      menu: ["program", "gelisimim", "hedefim", "siniflarim", "odevlerim"],
      title: ["Planla ve izle", "Plan & track"],
      description: [
        "Gününü planla, hedefini ve ilerlemeni izle",
        "Plan your day and follow your goals",
      ],
      routes: [
        "hedefim",
        "gelisimim",
        "dersler-arasi-hatalar",
        "bugun",
        "program",
        "derse-hazirlik",
        "siniflarim",
        "odevlerim",
        "optik-form",
        "harita",
        "kok",
        "karne",
        "puan",
        "kariyer",
        "meslek",
        "tercih",
      ],
    },
    {
      id: "classroom",
      icon: "grad",
      title: ["Öğretmen alanı", "Teacher area"],
      description: [
        "Ödev, QR, değerlendirme ve araştırma",
        "Assignments, QR, reviews and research",
      ],
      routes: ["sinif-modu", "sinif", "bilimsel-denetim"],
    },
    {
      id: "tools",
      icon: "compass",
      menu: ["ogretmen-basvuru", "rehber", "hesaplar", "hakkinda"],
      title: ["Yardım ve ayarlar", "Help & settings"],
      description: [
        "Hesap araçları, favoriler ve yardım",
        "Calculation tools, favourites and help",
      ],
      routes: ["ogretmen-basvuru", "hesaplar", "odak", "favorilerim", "rehber", "hesap", "hakkinda"],
    },
  ];
  function groupFor(route) {
    if (["ph","ekosistem"].includes(String(route).split("/")[0])) return groups.find(g=>g.id==="study");
    return (
      groups.find((g) => g.routes.includes(String(route).split("/")[0])) ||
      groups[groups.length - 1]
    );
  }
  const text = (pair) => (App.i18n && App.i18n.pick ? App.i18n.pick(pair[0],pair[1],pair[2]) : (pair[App.i18n?.lang === "en" ? 1 : 0]));
  App.toolCategories = { groups, groupFor, text };
})();
