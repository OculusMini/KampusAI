const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const labels = {
  pending: "İnceleme bekliyor", ai_reviewed: "AI ön incelemesi tamamlandı", needs_information: "Ek bilgi istendi",
  approved: "Onaylandı", rejected: "Reddedildi", activation_issued: "Aktivasyon bağlantısı üretildi",
  activated: "Etkin öğretmen", suspended: "Askıya alındı",
};
const reviewText = review => review ? '<dl class="teacher-review"><div><dt>Tamlık</dt><dd>' + (review.complete ? "Tam" : "Eksik") + '</dd></div>' +
  '<div><dt>Öneri</dt><dd>' + escape(review.recommendation) + '</dd></div><div><dt>Özet</dt><dd>' + escape(review.summary) + '</dd></div>' +
  '<div><dt>Eksik alanlar</dt><dd>' + escape(review.missing.join(", ") || "Belirtilmedi") + '</dd></div>' +
  '<div><dt>Gerekçe</dt><dd>' + escape(review.rationale) + '</dd></div><div><dt>Belirsizlik</dt><dd>' + escape(review.uncertainty) + '</dd></div></dl>'
  : '<p class="empty">AI ön incelemesi yok; bu başvuru elle değerlendirilmeli.</p>';
const form = (operation, id, content, attrs = "") => '<form method="post" action="/ogretmenler" ' + attrs + '><input type="hidden" name="operation" value="' + operation + '"><input type="hidden" name="id" value="' + escape(id) + '">' + content + '</form>';

export function teacherApplicationsPage({ applications = [], selected = null, query = "", retentionDays = 180, activationLink = "", showActivationCode = false, message = "" } = {}) {
  const rows = applications.length ? applications.map(app => '<tr><th scope="row">' + escape(app.id) + '</th><td>' + escape(app.role) + '</td><td>' +
    escape(app.email) + '</td><td>' + escape(labels[app.status] || app.status) + '</td><td>' +
    escape(new Date(app.createdAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })) + '</td><td>' + form("detail", app.id, '<button type="submit">Ayrıntı</button>') + '</td></tr>').join("")
    : '<tr><td colspan="6">Başvuru yok.</td></tr>';
  const detail = selected ? '<section class="panel section-panel"><header><h2>Başvuru ayrıntısı</h2><p>' + escape(labels[selected.status] || selected.status) + ' · ' + escape(selected.id) + '</p></header>' +
    '<dl class="details"><div><dt>Branş/uzmanlık</dt><dd>' + escape(selected.role) + '</dd></div><div><dt>E-posta</dt><dd>' + escape(selected.email) + '</dd></div>' +
    '<div><dt>Başvuru tarihi</dt><dd>' + escape(new Date(selected.createdAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })) + '</dd></div>' +
    '<div class="details-reason"><dt>Başvuru açıklaması</dt><dd class="teacher-reason">' + escape(selected.reason) + '</dd></div></dl><h3>AI ön incelemesi · yalnızca öneri</h3>' + reviewText(selected.aiReview) +
    '<p><strong>Mevcut yönetici notu:</strong> ' + escape(selected.adminNote || "Yok") + '</p>' +
    (activationLink ? (showActivationCode ? '<label for="activationLink">Yerel test kodu · ' + escape(selected.activationExpires || "") + '</label><input id="activationLink" readonly value="' + escape(activationLink) + '"><p>Bu kod yalnızca yerel testte gösterilir.</p>' : '<p>Tek kullanımlık kod üretildi · ' + escape(selected.activationExpires || "") + '</p>') +
      '<p>Düğme yeni sekmede Gmail’de alıcı, konu ve kod doldurulmuş bir taslak açar. Bilgileri kontrol edip Gmail’de <strong>Gönder</strong>’e bas.</p>' + '<a class="action-link" href="' + escape(gmailDraft(selected.email, activationLink)) + '" target="_blank" rel="noopener noreferrer">Gmail taslağını aç</a>' : "") +
    (["approved", "activation_issued"].includes(selected.status) ? form("issue-activation", selected.id, '<button type="submit">Yeni kod üret (önceki iptal edilir)</button>') : "") +
    (selected.status === "activated" ? form("suspend", selected.id, '<button type="submit">Erişimi askıya al</button>') : "") +
    (!["activated", "activation_issued", "suspended"].includes(selected.status) ? '<form method="post" action="/ogretmenler"><input type="hidden" name="operation" value="decide"><input type="hidden" name="id" value="' + escape(selected.id) + '">' +
      '<label for="decision">Yönetici kararı</label><select id="decision" name="status"><option value="approved">Onayla</option><option value="needs_information">Ek bilgi iste</option><option value="rejected">Reddet</option></select>' +
      '<label for="adminNote">Kısa yönetici notu</label><textarea id="adminNote" name="note" maxlength="500"></textarea><button type="submit">Kararı kaydet</button></form>' : "") +
    form("delete", selected.id, '<button type="submit" class="danger">Başvuruyu sil ve varsa öğretmen erişimini iptal et</button>') + '</section>' : "";
  return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark">' +
    '<title>Öğretmen başvuruları · KampüsAI Yönetim</title><link rel="stylesheet" href="/panel.css"></head><body><main><header class="masthead"><a class="brand" href="/">Kampüs<span>AI</span></a>' +
    '<nav aria-label="Panel işlemleri"><a href="/">Yönetim paneli</a><a href="/ogretmenler">Yenile</a><form action="/cikis" method="post"><button type="submit">Çıkış yap</button></form></nav></header>' +
    '<section class="intro"><h1>Öğretmen başvuruları</h1><p>Başvuru tek başına öğretmen statüsünü kanıtlamaz. AI yalnızca ön inceleme önerisi verir; son karar ve erişim yöneticiye aittir.</p></section>' +
    (message ? '<p class="notice" role="status">' + escape(message) + '</p>' : "") + '<section class="panel section-panel"><header><h2>Başvurular</h2><p>En fazla 100 kayıt · yapılandırılmış saklama süresi: ' + escape(retentionDays) + ' gün</p></header>' +
    '<p>Etkin veya askıya alınmış hesapların erişim kaydı korunur; yapılandırılan süre sonunda başvuru açıklaması ve AI özeti temizlenir.</p><form method="post" action="/ogretmenler"><input type="hidden" name="operation" value="search"><label for="teacherSearch">Ad, kurum, e-posta veya başvuru kodu</label><input id="teacherSearch" name="query" value="' + escape(query) + '" maxlength="100"><button type="submit">Ara</button></form>' +
    '<div class="data-table"><table><thead><tr><th>Kod</th><th>Branş</th><th>E-posta</th><th>Durum</th><th>Tarih</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' + detail + '</main></body></html>';
}

function gmailDraft(email, token) {
  const draft = new URL("https://mail.google.com/mail/");
  draft.searchParams.set("view", "cm");
  draft.searchParams.set("fs", "1");
  draft.searchParams.set("to", email);
  draft.searchParams.set("su", "KampüsAI öğretmen hesabı aktivasyon kodu");
  draft.searchParams.set("body", "Merhaba,\n\nÖğretmen hesabınız için tek kullanımlık aktivasyon kodunuz aşağıdadır:\n\n" + token + "\n\nKodu KampüsAI uygulamasındaki Öğretmen Modu > Onaylı hesabı etkinleştir alanına girin.\n\nİyi günler,\nKampüsAI");
  return draft.toString();
}
