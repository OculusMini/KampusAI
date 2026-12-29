if (/^#\/sinifa-katil\/[a-f0-9]{32}\/[a-f0-9]{64}(?:\/[a-f0-9-]{36})?$/.test(location.hash)) {
  location.replace("../uygulama/" + location.hash);
} else {
  document.getElementById("state").textContent = "Sınıf daveti eksik. Öğretmeninin gönderdiği bağlantıyı aç.";
}
