/**
 * GEOTIN — Beranda Renderer (index.html)
 * Mengisi Hero Circular, Announcement Strip, Bento Grid, Interactive Timeline Strip,
 * Feed Berita Acara, dan Papan Informasi Lain dari data/proker.json.
 */

(function () {
  'use strict';

  const G = window.Geotin;
  let allItems = [];

  function renderHero(data) {
    const heroEl = document.getElementById('hero-content');
    if (!heroEl) return;

    const items = data.items || [];
    const featured = items.find((i) => i.isFeatured) || items[0];
    if (!featured) {
      heroEl.innerHTML = '<div class="lg:col-span-12 text-center py-10 font-display font-bold text-xl">Belum ada data program kerja.</div>';
      return;
    }

    const upcomingItems = G.sortByStartDate(
      items.filter((i) => i.status === 'upcoming' && i.id !== featured.id),
      'asc'
    );
    const nextUpcoming = upcomingItems[0] || items.find((i) => i.id !== featured.id) || featured;

    const statusBadge = G.renderStatusBadge(featured.status);
    const dateRange = G.formatDateRange(featured.tanggalMulai, featured.tanggalSelesai, { shortMonth: false });

    heroEl.innerHTML = `
      <!-- Kolom Kiri: Headline & Ringkasan -->
      <div class="lg:col-span-5 space-y-5 order-1">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="inline-flex items-center gap-1.5 bg-[#4C1D95] text-white px-3.5 py-1 rounded-full font-mono-tech text-xs font-bold uppercase tracking-[0.12em] border-2 border-[#130F26]">
            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#FFD400]" aria-hidden="true"></i>
            Proker Terbaru
          </span>
          ${statusBadge}
        </div>

        <h1 class="font-display font-extrabold text-[clamp(2.15rem,4.3vw,3.45rem)] leading-[1.06] text-ink">
          ${G.escapeHtml(featured.judul)}
        </h1>

        <p class="text-[1.05rem] text-ink/85 leading-relaxed max-w-xl font-medium">
          ${G.escapeHtml(featured.ringkasan)}
        </p>

        <div class="space-y-2 pt-1 text-sm font-semibold text-ink">
          <p class="flex items-center gap-2.5">
            <span class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white border-[1.5px] border-[#130F26] shrink-0">
              <i data-lucide="calendar-days" class="w-3.5 h-3.5 text-[#4C1D95]" aria-hidden="true"></i>
            </span>
            <span class="font-mono-tech">${G.escapeHtml(dateRange)}</span>
          </p>
          <p class="flex items-center gap-2.5">
            <span class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white border-[1.5px] border-[#130F26] shrink-0">
              <i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true"></i>
            </span>
            <span>${G.escapeHtml(featured.lokasi || 'Kampus FT UNDIP, Tembalang')}</span>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-2">
          <a href="detail.html?id=${encodeURIComponent(featured.id)}" class="btn-pill btn-pill-violet">
            <span>Baca Selengkapnya</span>
            <i data-lucide="arrow-up-right" class="w-4 h-4" aria-hidden="true"></i>
          </a>
          <a href="timeline.html" class="btn-pill btn-pill-white">
            <span>Lihat Timeline</span>
            <i data-lucide="calendar" class="w-4 h-4" aria-hidden="true"></i>
          </a>
        </div>
      </div>

      <!-- Kolom Tengah: Circular Focal Visual + Floating Violet Button -->
      <div class="lg:col-span-4 flex justify-center order-2 py-4">
        <div class="hero-circle-stage">
          <div class="hero-circle-ring" aria-hidden="true"></div>
          <div class="hero-circle-frame">
            <img
              src="${G.escapeHtml(G.safeUrl(featured.gambarUtama))}"
              alt="${G.escapeHtml(featured.judul)}"
              loading="eager"
            >
          </div>
          <a
            href="detail.html?id=${encodeURIComponent(featured.id)}"
            class="hero-floating-cta"
            aria-label="Lihat detail ${G.escapeHtml(featured.judul)}"
          >
            <i data-lucide="arrow-up-right" class="w-6 h-6" aria-hidden="true"></i>
            <span>Detail</span>
          </a>
        </div>
      </div>

      <!-- Kolom Kanan: Callout Proker Mendatang Terdekat -->
      <div class="lg:col-span-3 order-3">
        <div class="hero-callout-ring text-center space-y-3">
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#2563EB] text-white border-2 border-[#130F26] mx-auto">
            <i data-lucide="compass" class="w-6 h-6" aria-hidden="true"></i>
          </div>
          <p class="font-mono-tech text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
            Agenda Mendatang
          </p>
          <h2 class="font-display font-extrabold text-lg leading-snug text-ink">
            ${G.escapeHtml(nextUpcoming.judul)}
          </h2>
          <p class="font-mono-tech text-xs font-bold text-ink-muted">
            ${G.escapeHtml(G.formatDateRange(nextUpcoming.tanggalMulai, nextUpcoming.tanggalSelesai))}
          </p>
          <div class="pt-1 flex flex-col items-center gap-1.5">
            <a
              href="detail.html?id=${encodeURIComponent(nextUpcoming.id)}"
              class="inline-flex items-center gap-1 font-display font-bold text-sm text-[#4C1D95] underline decoration-2 underline-offset-4 hover:text-[#2563EB]"
            >
              Lihat Detail <i data-lucide="arrow-up-right" class="w-3.5 h-3.5" aria-hidden="true"></i>
            </a>
            <a
              href="timeline.html?status=upcoming"
              class="font-mono-tech text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Lihat Timeline
            </a>
          </div>
        </div>
      </div>
    `;
  }

  function renderBento(data) {
    const bentoEl = document.getElementById('bento-content');
    if (!bentoEl) return;

    const items = data.items || [];
    const featured = items.find((i) => i.isFeatured) || items[0];
    const relevantItem =
      items.find((i) => i.isRelevant && i.id !== featured?.id) ||
      items.find((i) => i.status === 'ongoing' && i.id !== featured?.id) ||
      items.find((i) => i.id !== featured?.id) ||
      featured;

    const stats = G.computeStats(data);
    const latestNews = G.sortByStartDate(
      items.filter((i) => i.status === 'completed' || i.tipe === 'berita'),
      'desc'
    )[0];

    bentoEl.innerHTML = `
      <!-- Kartu Kiri (~60%): Solid Royal Blue -->
      <a
        href="detail.html?id=${encodeURIComponent(relevantItem.id)}"
        class="editorial-card editorial-card-lift bg-royal-blue p-6 sm:p-8 flex flex-col justify-between gap-6 no-underline group overflow-hidden relative"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center px-3 py-1 rounded-full bg-[#FFD400] text-[#130F26] font-mono-tech text-[11px] font-bold uppercase tracking-wider border border-[#130F26]">
                ${G.escapeHtml(relevantItem.bidang || 'Proker Aktif')}
              </span>
              <span class="inline-flex items-center px-3 py-1 rounded-full bg-white/15 text-white font-mono-tech text-[11px] font-bold uppercase tracking-wider border border-white/25">
                ${G.escapeHtml(G.getStatusMeta(relevantItem.status).label)}
              </span>
            </div>
            <h3 class="font-display font-extrabold text-2xl sm:text-3xl leading-tight text-white max-w-xl">
              ${G.escapeHtml(relevantItem.judul)}
            </h3>
          </div>
          <span class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white text-[#130F26] border-2 border-[#130F26] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#FFD400]">
            <i data-lucide="arrow-up-right" class="w-5 h-5" aria-hidden="true"></i>
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-5 items-end">
          <div class="sm:col-span-7 space-y-3">
            <p class="text-white/90 text-sm sm:text-base leading-relaxed line-clamp-3">
              ${G.escapeHtml(relevantItem.ringkasan)}
            </p>
            <div class="flex flex-wrap items-center gap-4 text-xs font-mono-tech font-bold text-[#FFD400]">
              <span class="inline-flex items-center gap-1.5">
                <i data-lucide="calendar" class="w-3.5 h-3.5" aria-hidden="true"></i>
                ${G.escapeHtml(G.formatDateRange(relevantItem.tanggalMulai, relevantItem.tanggalSelesai))}
              </span>
              <span class="inline-flex items-center gap-1.5 text-white/90">
                <i data-lucide="users" class="w-3.5 h-3.5" aria-hidden="true"></i>
                ${G.escapeHtml(relevantItem.kategori || 'Kegiatan')}
              </span>
            </div>
          </div>
          <div class="sm:col-span-5">
            <div class="media-16-9 rounded-2xl border-2 border-[#130F26] bg-white">
              <img
                src="${G.escapeHtml(G.safeUrl(relevantItem.gambarUtama))}"
                alt="${G.escapeHtml(relevantItem.judul)}"
                loading="lazy"
              >
            </div>
          </div>
        </div>
      </a>

      <!-- Kartu Kanan (~40%): Soft Violet Statistik Progres -->
      <div class="editorial-card bg-violet-soft p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#4C1D95]">
              Ringkasan Periode ${G.escapeHtml(data.meta?.periode || '2026')}
            </span>
            <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FFD400] border-2 border-[#130F26]">
              <i data-lucide="bar-chart-3" class="w-4 h-4 text-[#130F26]" aria-hidden="true"></i>
            </span>
          </div>

          <div>
            <p class="font-display font-extrabold text-6xl sm:text-7xl leading-none text-[#4C1D95] font-mono-tech">
              ${stats.realizedPercent}<span class="text-4xl">%</span>
            </p>
            <p class="mt-2 font-display font-bold text-lg text-ink">
              Terlaksana &amp; Sedang Berjalan
            </p>
            <p class="text-sm text-ink-muted">
              Total ${stats.totalItems} agenda tercatat dari ${stats.bidangCount} bidang HMTG UNDIP (target tahunan ${stats.target} proker).
            </p>
          </div>

          <!-- Solid Progress Bar -->
          <div class="w-full h-4 rounded-full bg-white border-2 border-[#130F26] overflow-hidden" role="progressbar" aria-valuenow="${stats.realizedPercent}" aria-valuemin="0" aria-valuemax="100" aria-label="Persentase progres proker">
            <div class="h-full bg-[#4C1D95]" style="width: ${stats.realizedPercent}%;"></div>
          </div>

          <div class="grid grid-cols-3 gap-2.5 pt-1">
            <div class="bg-[#FFD400] border-2 border-[#130F26] rounded-2xl p-3 text-center">
              <p class="font-mono-tech font-extrabold text-2xl leading-none text-ink">${stats.ongoing}</p>
              <p class="text-[11px] font-bold uppercase tracking-wide mt-1 text-ink">Berjalan</p>
            </div>
            <div class="bg-[#2563EB] border-2 border-[#130F26] rounded-2xl p-3 text-center text-white">
              <p class="font-mono-tech font-extrabold text-2xl leading-none">${stats.upcoming}</p>
              <p class="text-[11px] font-bold uppercase tracking-wide mt-1">Mendatang</p>
            </div>
            <div class="bg-[#4C1D95] border-2 border-[#130F26] rounded-2xl p-3 text-center text-white">
              <p class="font-mono-tech font-extrabold text-2xl leading-none">${stats.completed}</p>
              <p class="text-[11px] font-bold uppercase tracking-wide mt-1">Selesai</p>
            </div>
          </div>
        </div>

        ${latestNews ? `
        <a
          href="detail.html?id=${encodeURIComponent(latestNews.id)}"
          class="flex items-center justify-between gap-3 bg-white border-2 border-[#130F26] rounded-2xl px-4 py-3 no-underline hover:bg-[#FEF3C7] transition-colors"
        >
          <div class="min-w-0">
            <p class="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">Berita Acara Terbaru</p>
            <p class="font-display font-bold text-sm text-ink truncate">${G.escapeHtml(latestNews.judul)}</p>
          </div>
          <i data-lucide="arrow-up-right" class="w-4 h-4 text-[#4C1D95] shrink-0" aria-hidden="true"></i>
        </a>` : ''}
      </div>
    `;
  }

  function renderTimelineStrip(statusFilter = 'all') {
    const container = document.getElementById('timeline-strip-container');
    if (!container) return;

    const filtered = allItems.filter((item) => {
      if (statusFilter === 'all') return true;
      return item.status === statusFilter;
    });

    const sorted = G.sortByStartDate(filtered, 'desc').slice(0, 4);

    if (sorted.length === 0) {
      container.innerHTML = `
        <div class="col-span-full editorial-card bg-white p-8 text-center">
          <p class="font-display font-bold text-lg text-ink">Belum ada kegiatan dengan status ini.</p>
          <p class="text-sm text-ink-muted mt-1">Coba pilih tab status lainnya atau buka halaman Timeline lengkap.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = sorted.map((item) => {
      const meta = G.getStatusMeta(item.status);
      return `
        <a
          href="detail.html?id=${encodeURIComponent(item.id)}"
          class="editorial-card editorial-card-lift bg-white p-5 flex flex-col justify-between gap-4 no-underline group"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono-tech text-xs font-bold uppercase tracking-wider text-ink-muted">
                ${G.escapeHtml(item.bulan || '-')}
              </span>
              <span class="w-3.5 h-3.5 rounded-full border-2 border-[#130F26] shrink-0" style="background-color:${meta.colorHex};" title="${G.escapeHtml(meta.label)}"></span>
            </div>
            <h3 class="font-display font-extrabold text-lg leading-snug text-ink group-hover:text-[#4C1D95] transition-colors line-clamp-2">
              ${G.escapeHtml(item.judul)}
            </h3>
            <p class="text-xs font-mono-tech font-semibold text-ink-muted">
              ${G.escapeHtml(G.formatDateRange(item.tanggalMulai, item.tanggalSelesai))}
            </p>
          </div>
          <div class="flex items-center justify-between gap-2 pt-3 border-t border-[#130F26]/12">
            <span class="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-[11px] font-bold">
              ${G.escapeHtml(item.bidang || 'HMTG')}
            </span>
            <i data-lucide="arrow-up-right" class="w-4 h-4 text-ink group-hover:text-[#2563EB] transition-colors" aria-hidden="true"></i>
          </div>
        </a>
      `;
    }).join('');

    G.refreshIcons();
  }

  function renderBeritaGrid(items) {
    const grid = document.getElementById('berita-grid');
    if (!grid) return;

    const beritaList = G.sortByStartDate(
      items.filter((i) => i.status === 'completed' || i.tipe === 'berita'),
      'desc'
    );
    const displayList = (beritaList.length > 0 ? beritaList : G.sortByStartDate(items, 'desc')).slice(0, 6);

    grid.innerHTML = displayList.map((item) => `
      <article class="editorial-card editorial-card-lift bg-white overflow-hidden flex flex-col">
        <a href="detail.html?id=${encodeURIComponent(item.id)}" class="media-16-9 block border-b-2 border-[#130F26]">
          <img
            src="${G.escapeHtml(G.safeUrl(item.gambarUtama))}"
            alt="${G.escapeHtml(item.judul)}"
            loading="lazy"
          >
        </a>
        <div class="p-5 flex-1 flex flex-col justify-between gap-4">
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#1D4ED8] font-mono-tech text-[11px] font-bold uppercase border border-[#130F26]">
                ${G.escapeHtml(item.kategori || item.bidang || 'Berita Acara')}
              </span>
              <time class="font-mono-tech text-xs font-semibold text-ink-muted">
                ${G.escapeHtml(G.formatDateId(item.tanggalMulai, { shortMonth: true }))}
              </time>
            </div>
            <h3 class="font-display font-extrabold text-lg leading-snug text-ink">
              <a href="detail.html?id=${encodeURIComponent(item.id)}" class="text-ink hover:text-[#4C1D95] no-underline transition-colors line-clamp-2">
                ${G.escapeHtml(item.judul)}
              </a>
            </h3>
            <p class="text-sm text-ink-muted leading-relaxed line-clamp-3">
              ${G.escapeHtml(item.ringkasan)}
            </p>
          </div>
          <div class="pt-3 border-t border-[#130F26]/12 flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-ink-muted truncate">${G.escapeHtml(item.bidang || 'HMTG UNDIP')}</span>
            <a
              href="detail.html?id=${encodeURIComponent(item.id)}"
              class="inline-flex items-center gap-1 font-display font-bold text-xs text-[#4C1D95] hover:text-[#2563EB] no-underline shrink-0"
            >
              Baca <i data-lucide="arrow-up-right" class="w-3.5 h-3.5" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </article>
    `).join('');
  }

  function renderInfoLain(meta) {
    const grid = document.getElementById('info-lain-grid');
    if (!grid) return;

    const infoList = Array.isArray(meta?.infoLain) ? meta.infoLain : [];
    if (infoList.length === 0) return;

    grid.innerHTML = infoList.map((info) => `
      <div class="editorial-card editorial-card-lift bg-white p-5 flex flex-col justify-between gap-4">
        <div class="space-y-2">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFD400] text-ink font-mono-tech text-[11px] font-bold uppercase border border-[#130F26]">
            ${G.escapeHtml(info.kategori || 'Info')}
          </span>
          <h3 class="font-display font-extrabold text-lg leading-snug text-ink">
            ${G.escapeHtml(info.judul)}
          </h3>
          <p class="text-sm text-ink-muted leading-relaxed">
            ${G.escapeHtml(info.ringkasan)}
          </p>
        </div>
        <a
          href="${G.escapeHtml(G.safeUrl(info.url, 'timeline.html'))}"
          class="inline-flex items-center gap-1.5 font-display font-bold text-sm text-[#2563EB] hover:text-[#4C1D95] no-underline"
        >
          <span>${G.escapeHtml(info.labelAksi || 'Selengkapnya')}</span>
          <i data-lucide="arrow-right" class="w-4 h-4" aria-hidden="true"></i>
        </a>
      </div>
    `).join('');
  }

  function bindTimelineTabs() {
    const tabs = document.querySelectorAll('[data-status-filter]');
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        tabs.forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        renderTimelineStrip(btn.dataset.statusFilter || 'all');
      });
    });
  }

  async function init() {
    const data = await G.loadGeotinData();
    G.maybeShowFallbackNotice(data);
    allItems = Array.isArray(data.items) ? data.items : [];

    // Pengumuman Cepat & Footer metadata
    const annEl = document.getElementById('quick-announcement');
    if (annEl && data.meta?.pengumumanCepat) {
      annEl.textContent = data.meta.pengumumanCepat;
    }
    const emailEl = document.getElementById('footer-email');
    if (emailEl && data.meta?.kontakEmail) {
      emailEl.textContent = data.meta.kontakEmail;
    }
    const igEl = document.getElementById('footer-ig');
    if (igEl && data.meta?.instagram) {
      igEl.textContent = data.meta.instagram;
    }

    renderHero(data);
    renderBento(data);
    renderTimelineStrip('all');
    renderBeritaGrid(allItems);
    renderInfoLain(data.meta);
    bindTimelineTabs();
    G.refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
