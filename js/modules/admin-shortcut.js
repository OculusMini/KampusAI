/* Unlisted convenience shortcut. It opens the existing protected admin login; it is not an auth check. */
(function () {
  const localHost = ["localhost", "127.0.0.1"].includes(location.hostname);
  const ADMIN_LOGIN = location.protocol === "http:" && localHost
    ? "http://localhost:8788/"
    : "https://kampusai-yonetim.alperenayleon-67a.workers.dev/";
  document.addEventListener("keydown", event => {
    if (event.repeat || event.isComposing || event.key.toLowerCase() !== "k" ||
        !(event.ctrlKey || event.metaKey) || !event.altKey || !event.shiftKey) return;
    event.preventDefault();
    window.open(ADMIN_LOGIN, "_blank", "noopener,noreferrer");
  });
})();
