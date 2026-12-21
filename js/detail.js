/**
 * GEOTIN — Halaman Detail Dinamis (detail.html?id=...)
 * Merender header color-blocking sesuai status, metadata card, narasi berita acara,
 * galeri dokumentasi dengan native <dialog> Lightbox, dan tombol bagikan.
 */

(function () {
  'use strict';

  const G = window.Geotin;
  let galleryItems = [];
  let currentIndex = 0;

  function renderNotFound(root, requestedId) {
    document.title = 'Kegiatan Tidak Ditemukan — GEOTIN HMTG UNDIP';
    root.innerHTML = `
      <section class="bg-vibrant-yellow border-b-[3px] border-[#130F26] py-16 md:py-24">
        <div class="geotin-container max-w-2xl text-center space-y-5">
          <span class="inline-flex items-center gap-1.5 bg-[#4C1D95] text-white px-4 py-1.5 rounded-full font-mono-tech text-xs font-bold uppercase tracking-wider border-2 border-[#130F26]">
            Error 404
          </span>
          <h1 class="font-display font-extrabold text-4xl md:text-5xl text-ink">
            Data Tidak Ditemukan
          </h1>
          <p class="text-ink/85 text-base md:text-lg">
            Maaf, program kerja atau berita acara ${requestedId ? `dengan ID <strong>${G.escapeHtml(requestedId)}</strong>` : 'yang diminta'} belum tersedia atau sudah dipindahkan.
          </p>
          <div class="flex flex-wrap justify-center gap-3 pt-2">
            <a href="index.html" class="btn-pill btn-pill-violet">
              <i data-lucide="arrow-left" class="w-4 h-4" aria-hidden="true"></i>
              Kembali ke Beranda
            </a>
            <a href="timeline.html" class="btn-pill btn-pill-white">
              Lihat Semua Timeline
            </a>
          </div>
        </div>
      </section>
    `;
    G.refreshIcons();
  }

  function updateLightboxView() {
    const dialog = document.getElementById('photo-lightbox');
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    const counter = document.getElementById('lightbox-counter');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    if (!dialog || !galleryItems.length) return;

    const current = galleryItems[currentIndex];
    img.src = G.safeUrl(current.url);
    img.alt = current.caption || 'Dokumentasi kegiatan';
    caption.textContent = current.caption || '';
    counter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;

    const showNav = galleryItems.length > 1;
    prevBtn.style.display = showNav ? 'flex' : 'none';
    nextBtn.style.display = showNav ? 'flex' : 'none';
  }

  function openLightbox(index) {
    const dialog = document.getElementById('photo-lightbox');
    if (!dialog || !galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    updateLightboxView();
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeLightbox() {
    const dialog = document.getElementById('photo-lightbox');
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  function bindLightboxEvents() {
    const dialog = document.getElementById('photo-lightbox');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    if (!dialog) return;

    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
      updateLightboxView();
    });
    nextBtn?.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % galleryItems.length;
      updateLightboxView();
    });

    // Light dismiss saat klik di luar konten dialog
    dialog.addEventListener('click', (e) => {
      const rect = dialog.getBoundingClientRect();
      const clickedOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (clickedOutside) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft' && galleryItems.length > 1) {
        currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
        updateLightboxView();
      } else if (e.key === 'ArrowRight' && galleryItems.length > 1) {
        currentIndex = (currentIndex + 1) % galleryItems.length;
        updateLightboxView();
      }
    });
  }

  function bindShareButtons(item) {
    const waBtn = document.getElementById('share-whatsapp');
    const copyBtn = document.getElementById('share-copy');
    const shareUrl = window.location.href;
    const shareText = `${item.judul} — Portal GEOTIN HMTG UNDIP\n${shareUrl}`;

    if (waBtn) {
      waBtn.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    }

    copyBtn?.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(shareUrl);
        } else {
          const temp = document.createElement('textarea');
          temp.value = shareUrl;
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
        }
        G.showToast('Tautan berhasil disalin!');
      } catch (err) {
        G.showToast('Gagal menyalin tautan otomatis.');
      }
    });
  }

  function renderDetail(root, item, allItems) {
    document.title = `${item.judul} — GEOTIN HMTG UNDIP`;

    const isOngoing = item.status === 'ongoing';
    const isUpcoming = item.status === 'upcoming';
    const headerBgClass = isOngoing
      ? 'bg-vibrant-yellow text-ink'
      : isUpcoming
      ? 'bg-royal-blue text-white'
      : 'bg-violet-deep text-white';

    const subtitleClass = isOngoing ? 'text-ink/85' : 'text-white/90';
    const crumbLinkClass = isOngoing ? 'text-ink/80 hover:text-ink' : 'text-white/80 hover:text-[#FFD400]';
    const metaLabelClass = isOngoing ? 'bg-[#4C1D95] text-white' : 'bg-[#FFD400] text-[#130F26]';

    const dateRange = G.formatDateRange(item.tanggalMulai, item.tanggalSelesai, { shortMonth: false });
    const paragraphs = Array.isArray(item.kontenLengkap) && item.kontenLengkap.length
      ? item.kontenLengkap
      : [item.ringkasan];

    galleryItems = Array.isArray(item.dokumentasi) && item.dokumentasi.length
      ? item.dokumentasi
      : [{ url: item.gambarUtama, caption: item.judul }];

    const related = G.sortByStartDate(
      allItems.filter((other) => other.id !== item.id),
      'desc'
    ).slice(0, 3);

    root.innerHTML = `
      <!-- Header Color-Blocking sesuai Status -->
      <section class="${headerBgClass} border-b-[3px] border-[#130F26]">
        <div class="geotin-container py-12 md:py-16">
          <nav class="flex flex-wrap items-center gap-2 text-xs font-mono-tech font-bold uppercase tracking-wider mb-6" aria-label="Breadcrumb">
            <a href="index.html" class="${crumbLinkClass} no-underline">Beranda</a>
            <span aria-hidden="true">/</span>
            <a href="${item.tipe === 'berita' ? 'dokumentasi.html' : 'timeline.html'}" class="${crumbLinkClass} no-underline">
              ${item.tipe === 'berita' ? 'Dokumentasi' : 'Timeline'}
            </a>
            <span aria-hidden="true">/</span>
            <span class="truncate max-w-[220px]">${G.escapeHtml(item.kategori || item.bidang || 'Detail')}</span>
          </nav>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7 space-y-5">
              <div class="flex flex-wrap items-center gap-2.5">
                <span class="inline-flex items-center px-3 py-1 rounded-full ${metaLabelClass} font-mono-tech text-xs font-bold uppercase tracking-wider border-2 border-[#130F26]">
                  ${G.escapeHtml(item.bidang || 'HMTG UNDIP')}
                </span>
                ${G.renderStatusBadge(item.status)}
                <span class="inline-flex items-center px-3 py-1 rounded-full bg-white text-[#130F26] font-mono-tech text-xs font-bold uppercase border-2 border-[#130F26]">
                  ${G.escapeHtml(item.tipe === 'berita' ? 'Berita Acara' : 'Program Kerja')}
                </span>
              </div>

              <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-[1.08]">
                ${G.escapeHtml(item.judul)}
              </h1>

              <p class="text-lg ${subtitleClass} leading-relaxed max-w-2xl">
                ${G.escapeHtml(item.subjudul || item.ringkasan)}
              </p>
            </div>

            <div class="lg:col-span-5">
              <button
                type="button"
                class="w-full block p-0 bg-transparent border-0 cursor-zoom-in group text-left"
                data-lightbox-open="0"
                aria-label="Perbesar foto utama ${G.escapeHtml(item.judul)}"
              >
                <div class="media-16-9 rounded-[24px] border-[3px] border-[#130F26] editorial-shadow bg-white">
                  <img
                    src="${G.escapeHtml(G.safeUrl(item.gambarUtama))}"
                    alt="${G.escapeHtml(item.judul)}"
                  >
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Main Article & Metadata Sidebar -->
      <section class="py-12 md:py-16 bg-soft-cream">
        <div class="geotin-container">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Sidebar Metadata Card -->
            <aside class="lg:col-span-4 lg:order-2 space-y-5 lg:sticky lg:top-[96px]">
              <div class="editorial-card bg-white p-6 space-y-5">
                <h2 class="font-display font-extrabold text-lg text-ink flex items-center gap-2 pb-3 border-b-2 border-[#130F26]/15">
                  <i data-lucide="clipboard-list" class="w-5 h-5 text-[#4C1D95]" aria-hidden="true"></i>
                  Informasi Kegiatan
                </h2>

                <dl class="space-y-4 text-sm">
                  <div>
                    <dt class="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-ink-muted">Tanggal Pelaksanaan</dt>
                    <dd class="font-semibold text-ink mt-0.5 flex items-center gap-2">
                      <i data-lucide="calendar-days" class="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true"></i>
                      <span>${G.escapeHtml(dateRange)}</span>
                    </dd>
                  </div>
                  <div>
                    <dt class="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-ink-muted">Lokasi</dt>
                    <dd class="font-semibold text-ink mt-0.5 flex items-start gap-2">
                      <i data-lucide="map-pin" class="w-4 h-4 text-[#4C1D95] shrink-0 mt-0.5" aria-hidden="true"></i>
                      <span>${G.escapeHtml(item.lokasi || '-')}</span>
                    </dd>
                  </div>
                  <div>
                    <dt class="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-ink-muted">Bidang Penyelenggara</dt>
                    <dd class="font-semibold text-ink mt-0.5 flex items-center gap-2">
                      <i data-lucide="layers" class="w-4 h-4 text-[#7C3AED] shrink-0" aria-hidden="true"></i>
                      <span>${G.escapeHtml(item.bidang || 'HMTG UNDIP')}</span>
                    </dd>
                  </div>
                  <div>
                    <dt class="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-ink-muted">Penanggung Jawab</dt>
                    <dd class="font-semibold text-ink mt-0.5 flex items-center gap-2">
                      <i data-lucide="user-check" class="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true"></i>
                      <span>${G.escapeHtml(item.penanggungJawab || 'Tim Pengurus HMTG')}</span>
                    </dd>
                  </div>
                  <div>
                    <dt class="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-ink-muted">Status</dt>
                    <dd class="mt-1.5">${G.renderStatusBadge(item.status)}</dd>
                  </div>
                </dl>

                ${item.linkAksi && item.linkAksi.url ? `
                <div class="pt-3 border-t-2 border-[#130F26]/12">
                  <a
                    href="${G.escapeHtml(G.safeUrl(item.linkAksi.url))}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-pill btn-pill-blue w-full"
                  >
                    <span>${G.escapeHtml(item.linkAksi.label || 'Buka Tautan Resmi')}</span>
                    <i data-lucide="external-link" class="w-4 h-4" aria-hidden="true"></i>
                  </a>
                </div>` : ''}
              </div>

              <!-- Quick Share Card -->
              <div class="editorial-card bg-soft-amber p-5 space-y-3">
                <p class="font-display font-extrabold text-sm text-ink">Bagikan Informasi Ini</p>
                <div class="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <a
                    id="share-whatsapp"
                    href="#"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-pill btn-pill-yellow w-full text-sm"
                  >
                    <i data-lucide="message-circle" class="w-4 h-4" aria-hidden="true"></i>
                    Bagikan ke WhatsApp
                  </a>
                  <button
                    id="share-copy"
                    type="button"
                    class="btn-pill btn-pill-white w-full text-sm"
                  >
                    <i data-lucide="link" class="w-4 h-4" aria-hidden="true"></i>
                    Salin Tautan
                  </button>
                </div>
              </div>
            </aside>

            <!-- Konten Narasi & Galeri Dokumentasi -->
            <article class="lg:col-span-8 lg:order-1 space-y-10">
              <div class="editorial-card bg-white p-6 sm:p-10">
                <h2 class="font-display font-extrabold text-2xl text-ink mb-6 flex items-center gap-2.5">
                  <span class="w-2.5 h-7 rounded-full bg-[#FFD400] border border-[#130F26] inline-block"></span>
                  ${item.tipe === 'berita' ? 'Narasi Berita Acara' : 'Deskripsi & Rincian Program Kerja'}
                </h2>
                <div class="article-prose">
                  ${paragraphs.map((p) => `<p>${G.escapeHtml(p)}</p>`).join('')}
                </div>
              </div>

              <!-- Galeri Lightbox -->
              <section class="space-y-5" aria-labelledby="heading-galeri">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="heading-galeri" class="font-display font-extrabold text-2xl text-ink flex items-center gap-2.5">
                    <span class="w-2.5 h-7 rounded-full bg-[#4C1D95] border border-[#130F26] inline-block"></span>
                    Galeri Dokumentasi
                  </h2>
                  <span class="font-mono-tech text-xs font-bold uppercase text-ink-muted">
                    ${galleryItems.length} Foto &bull; Klik untuk perbesar
                  </span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  ${galleryItems.map((photo, idx) => `
                    <figure class="editorial-card editorial-card-lift bg-white overflow-hidden">
                      <button
                        type="button"
                        class="block w-full p-0 bg-transparent border-0 cursor-zoom-in text-left"
                        data-lightbox-open="${idx}"
                        aria-label="Perbesar foto ${idx + 1}: ${G.escapeHtml(photo.caption || item.judul)}"
                      >
                        <div class="media-16-9 border-b-2 border-[#130F26]">
                          <img src="${G.escapeHtml(G.safeUrl(photo.url))}" alt="${G.escapeHtml(photo.caption || item.judul)}" loading="lazy">
                        </div>
                      </button>
                      <figcaption class="px-4 py-3 text-xs sm:text-sm text-ink-muted font-medium">
                        ${G.escapeHtml(photo.caption || item.judul)}
                      </figcaption>
                    </figure>
                  `).join('')}
                </div>
              </section>
            </article>
          </div>
        </div>
      </section>

      <!-- Kegiatan Lainnya -->
      <section class="py-12 bg-soft-amber border-t-[3px] border-[#130F26]">
        <div class="geotin-container">
          <div class="flex items-center justify-between gap-4 mb-6">
            <h2 class="font-display font-extrabold text-2xl md:text-3xl text-ink">Agenda &amp; Berita Lainnya</h2>
            <a href="dokumentasi.html" class="font-display font-bold text-sm text-[#4C1D95] underline underline-offset-4 hover:text-[#2563EB]">Lihat Semua</a>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${related.map((other) => `
              <a href="detail.html?id=${encodeURIComponent(other.id)}" class="editorial-card editorial-card-lift bg-white overflow-hidden no-underline flex flex-col">
                <div class="media-16-9 border-b-2 border-[#130F26]">
                  <img src="${G.escapeHtml(G.safeUrl(other.gambarUtama))}" alt="${G.escapeHtml(other.judul)}" loading="lazy">
                </div>
                <div class="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div class="space-y-1.5">
                    <span class="font-mono-tech text-[11px] font-bold uppercase text-[#2563EB]">${G.escapeHtml(other.bulan || '')} &bull; ${G.escapeHtml(other.bidang || '')}</span>
                    <h3 class="font-display font-extrabold text-base leading-snug text-ink line-clamp-2">${G.escapeHtml(other.judul)}</h3>
                  </div>
                  <div class="pt-2">${G.renderStatusBadge(other.status)}</div>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-lightbox-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-lightbox-open')) || 0;
        openLightbox(idx);
      });
    });

    bindLightboxEvents();
    bindShareButtons(item);
    G.refreshIcons();
  }

  async function init() {
    const root = document.getElementById('detail-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const data = await G.loadGeotinData();
    G.maybeShowFallbackNotice(data);
    const items = Array.isArray(data.items) ? data.items : [];

    if (!id) {
      renderNotFound(root, '');
      return;
    }

    const found = items.find((i) => i.id === id);
    if (!found) {
      renderNotFound(root, id);
      return;
    }

    renderDetail(root, found, items);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
