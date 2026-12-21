/**
 * GEOTIN — Arsip Berita Acara & Dokumentasi (dokumentasi.html)
 * Filter kategori dinamis, toggle khusus Berita Acara / Selesai, dan pencarian instan.
 */

(function () {
  'use strict';

  const G = window.Geotin;
  let allItems = [];
  let activeCategory = 'all';
  let onlyCompleted = false;

  const elSearch = () => document.getElementById('doc-search');
  const elChips = () => document.getElementById('doc-category-chips');
  const elToggle = () => document.getElementById('doc-toggle-berita');
  const elCount = () => document.getElementById('doc-result-count');
  const elGrid = () => document.getElementById('doc-grid');

  function renderCategoryChips(items) {
    const chipsContainer = elChips();
    if (!chipsContainer) return;

    const categories = [...new Set(items.map((i) => i.kategori).filter(Boolean))].sort();
    const allCats = ['all', ...categories];

    chipsContainer.innerHTML = allCats.map((cat) => {
      const label = cat === 'all' ? 'Semua Kategori' : cat;
      const isActive = cat === activeCategory;
      return `
        <button
          type="button"
          class="filter-tab ${isActive ? 'is-active' : ''}"
          data-category="${G.escapeHtml(cat)}"
          aria-pressed="${isActive}"
        >
          ${G.escapeHtml(label)}
        </button>
      `;
    }).join('');

    chipsContainer.querySelectorAll('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-category') || 'all';
        renderCategoryChips(allItems);
        applyFilters();
      });
    });
  }

  function applyFilters() {
    const query = (elSearch().value || '').trim().toLowerCase();

    const filtered = allItems.filter((item) => {
      if (onlyCompleted && item.status !== 'completed' && item.tipe !== 'berita') return false;
      if (activeCategory !== 'all' && item.kategori !== activeCategory) return false;
      if (query) {
        const haystack = [
          item.judul,
          item.subjudul,
          item.ringkasan,
          item.bidang,
          item.kategori,
          item.lokasi
        ].filter(Boolean).join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = G.sortByStartDate(filtered, 'desc');
    renderGrid(sorted);
  }

  function renderGrid(items) {
    const grid = elGrid();
    const count = elCount();
    if (!grid) return;

    count.textContent = `Menampilkan ${items.length} arsip dari ${allItems.length} dokumentasi`;

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full editorial-card bg-white p-10 text-center space-y-3">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#DBEAFE] border-2 border-[#130F26] mx-auto">
            <i data-lucide="folder-search" class="w-7 h-7 text-[#2563EB]" aria-hidden="true"></i>
          </div>
          <h2 class="font-display font-extrabold text-2xl text-ink">Arsip Tidak Ditemukan</h2>
          <p class="text-sm text-ink-muted">Tidak ada berita acara atau dokumentasi yang sesuai dengan kata kunci dan kategori pilihanmu.</p>
        </div>
      `;
      G.refreshIcons();
      return;
    }

    grid.innerHTML = items.map((item) => {
      const photoCount = Array.isArray(item.dokumentasi) ? item.dokumentasi.length : 1;
      return `
        <article class="editorial-card editorial-card-lift bg-white overflow-hidden flex flex-col">
          <a href="detail.html?id=${encodeURIComponent(item.id)}" class="media-16-9 block border-b-2 border-[#130F26] relative">
            <img src="${G.escapeHtml(G.safeUrl(item.gambarUtama))}" alt="${G.escapeHtml(item.judul)}" loading="lazy">
            <span class="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#130F26]/90 text-[#FFD400] px-2.5 py-1 rounded-full font-mono-tech text-[11px] font-bold border border-[#FFD400]">
              <i data-lucide="images" class="w-3 h-3" aria-hidden="true"></i>
              ${photoCount} foto
            </span>
          </a>
          <div class="p-5 flex-1 flex flex-col justify-between gap-4">
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] font-mono-tech text-[11px] font-bold uppercase border border-[#130F26]">
                  ${G.escapeHtml(item.kategori || 'Dokumentasi')}
                </span>
                <time class="font-mono-tech text-xs font-semibold text-ink-muted">
                  ${G.escapeHtml(G.formatDateId(item.tanggalMulai, { shortMonth: true }))}
                </time>
              </div>
              <h2 class="font-display font-extrabold text-lg leading-snug text-ink">
                <a href="detail.html?id=${encodeURIComponent(item.id)}" class="text-ink hover:text-[#4C1D95] no-underline transition-colors line-clamp-2">
                  ${G.escapeHtml(item.judul)}
                </a>
              </h2>
              <p class="text-sm text-ink-muted leading-relaxed line-clamp-3">
                ${G.escapeHtml(item.ringkasan)}
              </p>
            </div>
            <div class="pt-3 border-t border-[#130F26]/12 flex items-center justify-between gap-2">
              ${G.renderStatusBadge(item.status)}
              <a
                href="detail.html?id=${encodeURIComponent(item.id)}"
                class="inline-flex items-center gap-1 font-display font-bold text-xs text-[#2563EB] hover:text-[#4C1D95] no-underline shrink-0"
              >
                Buka <i data-lucide="arrow-up-right" class="w-3.5 h-3.5" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    G.refreshIcons();
  }

  async function init() {
    const data = await G.loadGeotinData();
    G.maybeShowFallbackNotice(data);
    allItems = Array.isArray(data.items) ? data.items : [];

    renderCategoryChips(allItems);

    elSearch().addEventListener('input', applyFilters);
    elToggle().addEventListener('click', () => {
      onlyCompleted = !onlyCompleted;
      elToggle().classList.toggle('is-active', onlyCompleted);
      elToggle().setAttribute('aria-pressed', String(onlyCompleted));
      applyFilters();
    });

    applyFilters();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
