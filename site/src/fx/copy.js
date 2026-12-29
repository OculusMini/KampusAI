// Kurulum komutlarının yanındaki "Kopyala" düğmeleri: <button data-copy="#hedef"> hedefin metnini panoya alır.
export function setupCopy() {
  document.addEventListener('click', async (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-copy]') : null;
    if (!b) return;
    const target = document.querySelector(b.dataset.copy);
    if (!target) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      ok = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      ok = false;
    }
    const label = b.textContent;
    b.textContent = ok ? 'Kopyalandı' : 'Seçildi, Ctrl+C';
    b.classList.add('is-done');
    setTimeout(() => { b.textContent = label; b.classList.remove('is-done'); }, 1600);
  });
}
