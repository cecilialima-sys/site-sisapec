const SISAPEC_SYSTEM_URL = 'https://app.sisapec.com/pt';

async function includeSections() {
  const targets = Array.from(document.querySelectorAll('[data-include]'));

  await Promise.all(targets.map(async (target) => {
    const url = target.getAttribute('data-include');
    if (!url) return;

    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao carregar ${url}`);
      target.innerHTML = await response.text();
    } catch (error) {
      target.innerHTML = '<section class="section-shell"><div class="container"><p>Não foi possível carregar esta seção.</p></div></section>';
      console.error(error);
    }
  }));

  hideExpiredContent();

  document.querySelectorAll('[data-system-link]').forEach((link) => {
    link.setAttribute('href', SISAPEC_SYSTEM_URL);
  });

  document.dispatchEvent(new CustomEvent('sisapec:sections-ready'));
}

// Esconde avisos com prazo (ex.: eventos) depois do fim do dia em data-show-until="AAAA-MM-DD".
function hideExpiredContent() {
  const now = new Date();
  document.querySelectorAll('[data-show-until]').forEach((el) => {
    const [year, month, day] = el.getAttribute('data-show-until').split('-').map(Number);
    if (!year || !month || !day) return;
    const endOfDay = new Date(year, month - 1, day, 23, 59, 59);
    if (now > endOfDay) (el.closest('[data-include]') || el).remove();
  });
}

document.addEventListener('DOMContentLoaded', includeSections);
