/**
 * GEOTIN — Logika Timeline Interaktif (timeline.html)
 * Filter real-time berdasarkan pencarian kata kunci, bulan, bidang, status,
 * serta pengelompokan Vertical Timeline per bulan/tahun.
 */

(function () {
  'use strict';

  const G = window.Geotin;
  let allItems = [];

  const elSearch = () => document.getElementById('tl-search');
  const elBulan = () => document.getElementById('tl-bulan');
  const elBidang = () => document.getElementById('tl-bidang');
  const elStatus = () => document.getElementById('tl-status');
  const elSort = () => document.getElementById('tl-sort');
  const elReset = () => document.getElementById('tl-reset');
  const elCount = () => document.getElementById('tl-result-count');
  const elList = () => document.getElementById('timeline-list');

  function populateSelectOptions(items) {
    const bulanSelect = elBulan();
    const bidangSelect = elBidang();

    const uniqueBulan = [...new Set(items.map((i) => i.bulan).filter(Boolean))];
    uniqueBulan.sort((a, b) => G.MONTHS_ORDER.indexOf(a) - G.MONTHS_ORDER.indexOf(b));
    bulanSelect.innerHTML = '<option value="all">Semua Bulan</option>' +
      uniqueBulan.map((b) => `<option value="${G.escapeHtml(b)}">${G.escapeHtml(b)}</option>`).join('');

    const uniqueBidang = [...new Set(items.map((i) => i.bidang).filter(Boolean))].sort();
    bidangSelect.innerHTML = '<option value="all">Semua Bidang</option>' +
      uniqueBidang.map((b) => `<option value="${G.escapeHtml(b)}">${G.escapeHtml(b)}</option>`).join('');
  }

  function applyFilters() {
    const query = (elSearch().value || '').trim().toLowerCase();
    const bulan = elBulan().value;
    const bidang = elBidang().value;
    const status = elStatus().value;
    const sortDir = elSort().value || 'desc';

    const filtered = allItems.filter((item) => {
      if (bulan !== 'all' && item.bulan !== bulan) return false;
      if (bidang !== 'all' && item.bidang !== bidang) return false;
      if (status !== 'all' && item.status !== status) return false;
      if (query) {
        const haystack = [
          item.judul,
          item.subjudul,
          item.ringkasan,
          item.lokasi,
          item.bidang,
          item.kategori,
          item.bulan
        ].filter(Boolean).join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = G.sortByStartDate(filtered, sortDir);
    renderTimeline(sorted);
  }

  function renderTimeline(items) {
    const listEl = elList();
    const countEl = elCount();
    if (!listEl) return;

    countEl.textContent = `Menampilkan ${items.length} dari ${allItems.length} kegiatan`;

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="editorial-card bg-white p-10 text-center space-y-3">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FEF3C7] border-2 border-[#130F26] mx-auto">
            <i data-lucide="calendar-x" class="w-7 h-7 text-[#4C1D95]" aria-hidden="true"></i>
          </div>
          <h2 class="font-display font-extrabold text-2xl text-ink">Tidak Ada Agenda yang Cocok</h2>
          <p class="text-sm text-ink-muted max-w-md mx-auto">
            Coba longgarkan filter bulan, bidang, status, atau gunakan kata kunci pencarian lain.
          </p>
        </div>
      `;
      G.refreshIcons();
      return;
    }

    // Group items by "Bulan Tahun" while preserving sorted order
    const groups = [];
    const groupMap = new Map();
    items.forEach((item) => {
      const dt = G.parseLocalDate(item.tanggalMulai);
      const year = dt ? dt.getFullYear() : '';
      const key = `${item.bulan || 'Agenda'} ${year}`.trim();
      if (!groupMap.has(key)) {
        const group = { label: key, items: [] };
        groupMap.set(key, group);
        groups.push(group);
      }
      groupMap.get(key).items.push(item);
    });

    listEl.innerHTML = groups.map((group) => `
      <section aria-label="Agenda ${G.escapeHtml(group.label)}">
        <div class="flex items-center gap-3 mb-5">
          <h2 class="inline-flex items-center px-5 py-2 rounded-full bg-[#4C1D95] text-white font-display font-extrabold text-lg border-2 border-[#130F26] editorial-shadow-sm">
            ${G.escapeHtml(group.label)}
          </h2>
          <span class="font-mono-tech text-xs font-bold uppercase text-ink-muted">
            ${group.items.length} kegiatan
          </span>
        </div>

        <div class="timeline-track space-y-5">
          ${group.items.map((item) => {
            const meta = G.getStatusMeta(item.status);
            return `
              <article class="relative">
                <span class="timeline-node ${meta.nodeClass}" aria-hidden="true"></span>
                <a
                  href="detail.html?id=${encodeURIComponent(item.id)}"
                  class="editorial-card editorial-card-lift bg-white p-5 sm:p-6 flex flex-col sm:flex-row gap-5 no-underline group"
                >
                  <div class="sm:w-44 shrink-0">
                    <div class="media-16-9 rounded-2xl border-2 border-[#130F26]">
                      <img src="${G.escapeHtml(G.safeUrl(item.gambarUtama))}" alt="${G.escapeHtml(item.judul)}" loading="lazy">
                    </div>
                  </div>
                  <div class="flex-1 flex flex-col justify-between gap-3 min-w-0">
                    <div class="space-y-2">
                      <div class="flex flex-wrap items-center gap-2">
                        ${G.renderStatusBadge(item.status)}
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] font-mono-tech text-[11px] font-bold">
                          ${G.escapeHtml(item.bidang || 'HMTG')}
                        </span>
                        <span class="font-mono-tech text-xs font-semibold text-ink-muted">
                          ${G.escapeHtml(G.formatDateRange(item.tanggalMulai, item.tanggalSelesai))}
                        </span>
                      </div>
                      <h3 class="font-display font-extrabold text-xl leading-snug text-ink group-hover:text-[#4C1D95] transition-colors">
                        ${G.escapeHtml(item.judul)}
                      </h3>
                      <p class="text-sm text-ink-muted leading-relaxed line-clamp-2">
                        ${G.escapeHtml(item.ringkasan)}
                      </p>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#130F26]/12 text-xs">
                      <span class="inline-flex items-center gap-1.5 text-ink-muted font-medium truncate">
                        <i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true"></i>
                        ${G.escapeHtml(item.lokasi || 'FT UNDIP')}
                      </span>
                      <span class="inline-flex items-center gap-1 font-display font-bold text-[#4C1D95] shrink-0">
                        Detail <i data-lucide="arrow-up-right" class="w-3.5 h-3.5" aria-hidden="true"></i>
                      </span>
                    </div>
                  </div>
                </a>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `).join('');

    G.refreshIcons();
  }

  async function init() {
    const data = await G.loadGeotinData();
    G.maybeShowFallbackNotice(data);
    allItems = Array.isArray(data.items) ? data.items : [];

    populateSelectOptions(allItems);

    // Pre-apply query parameter ?status=ongoing / upcoming / completed / ?bulan=...
    const params = new URLSearchParams(window.location.search);
    const paramStatus = params.get('status');
    if (paramStatus && ['ongoing', 'upcoming', 'completed'].includes(paramStatus)) {
      elStatus().value = paramStatus;
    }

    elSearch().addEventListener('input', applyFilters);
    elBulan().addEventListener('change', applyFilters);
    elBidang().addEventListener('change', applyFilters);
    elStatus().addEventListener('change', applyFilters);
    elSort().addEventListener('change', applyFilters);
    elReset().addEventListener('click', () => {
      elSearch().value = '';
      elBulan().value = 'all';
      elBidang().value = 'all';
      elStatus().value = 'all';
      elSort().value = 'desc';
      applyFilters();
    });

    applyFilters();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
