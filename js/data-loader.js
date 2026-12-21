/**
 * GEOTIN — Shared Data Loader, Security Helpers, UI Shell & Utilities
 * Membaca data utama dari data/proker.json via fetch(), dengan fallback lokal
 * hanya apabila halaman dibuka langsung melalui protokol file:// (tanpa Live Server).
 */

(function () {
  'use strict';

  const DATA_URL = 'data/proker.json';

  const MONTHS_ORDER = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const MONTHS_SHORT_ID = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  const STATUS_META = {
    ongoing: {
      label: 'Sedang Berjalan',
      shortLabel: 'Berjalan',
      badgeClass: 'status-ongoing',
      nodeClass: 'node-ongoing',
      colorHex: '#FFD400',
      textHex: '#130F26'
    },
    upcoming: {
      label: 'Akan Datang',
      shortLabel: 'Mendatang',
      badgeClass: 'status-upcoming',
      nodeClass: 'node-upcoming',
      colorHex: '#2563EB',
      textHex: '#FFFFFF'
    },
    completed: {
      label: 'Selesai',
      shortLabel: 'Selesai',
      badgeClass: 'status-completed',
      nodeClass: 'node-completed',
      colorHex: '#4C1D95',
      textHex: '#FFFFFF'
    }
  };

  /* Fallback dataset ringkas agar pratinjau file:// tidak pernah blank */
  const FALLBACK_DATA = {
    meta: {
      periode: '2026',
      organisasi: 'HMTG UNDIP',
      totalTargetProker: 16,
      pengumumanCepat: 'Jalankan melalui Live Server agar perubahan pada data/proker.json termuat otomatis.',
      kontakEmail: 'media@hmtg-undip.example',
      instagram: '@hmtgundip',
      infoLain: [
        {
          kategori: 'Info',
          judul: 'Mode Pratinjau Lokal (file://)',
          ringkasan: 'Untuk membaca file data/proker.json terbaru tanpa batasan CORS browser, gunakan ekstensi Live Server di VS Code.',
          labelAksi: 'Buka Timeline',
          url: 'timeline.html'
        }
      ]
    },
    items: [
      {
        id: 'geoversity-2026',
        judul: 'Geoversity 2026: Dies Natalis Teknik Geodesi UNDIP',
        subjudul: 'Rangkaian seminar nasional, kompetisi spasial, dan malam puncak.',
        tipe: 'proker',
        kategori: 'Seminar & Perayaan',
        status: 'ongoing',
        isFeatured: true,
        isRelevant: true,
        bidang: 'KMI & Acara',
        penanggungJawab: 'Raka Pratama (Geodesi 2023)',
        tanggalMulai: '2026-12-15',
        tanggalSelesai: '2026-12-28',
        bulan: 'Desember',
        lokasi: 'Gedung Prof. Soedarto & Lingkungan FT UNDIP, Tembalang',
        gambarUtama: 'assets/images/geoversity-cover.jpg',
        ringkasan: 'Perayaan tahunan Teknik Geodesi UNDIP yang mempertemukan mahasiswa, dosen, alumni, dan praktisi geospasial.',
        kontenLengkap: [
          'Geoversity 2026 merupakan puncak peringatan Dies Natalis Departemen Teknik Geodesi Universitas Diponegoro.',
          'Gunakan Live Server untuk memuat seluruh data terbaru dari file data/proker.json.'
        ],
        dokumentasi: [
          { url: 'assets/images/geoversity-cover.jpg', caption: 'Pembukaan Geoversity 2026.' }
        ],
        linkAksi: { label: 'Daftar Peserta / Unduh Guidebook', url: 'https://undip.ac.id' }
      },
      {
        id: 'oprec-survey-team-2027',
        judul: 'Open Recruitment Tim Survei & Pemetaan Lapangan 2027',
        subjudul: 'Pelatihan intensif Total Station, GNSS RTK, dan drone fotogrametri.',
        tipe: 'proker',
        kategori: 'Pelatihan',
        status: 'ongoing',
        isFeatured: false,
        isRelevant: true,
        bidang: 'Riset & Keilmuan',
        penanggungJawab: 'Nadia Larasati (Geodesi 2023)',
        tanggalMulai: '2026-12-10',
        tanggalSelesai: '2026-12-26',
        bulan: 'Desember',
        lokasi: 'Pelataran Gedung Teknik Geodesi FT UNDIP',
        gambarUtama: 'assets/images/surveying-campus.jpg',
        ringkasan: 'Rekrutmen terbuka bagi mahasiswa untuk mengasah keterampilan survei terestris dan kolaborasi riset lapangan.',
        kontenLengkap: ['Peserta terpilih memperoleh sesi praktik Total Station, GNSS RTK, dan drone UAV.'],
        dokumentasi: [{ url: 'assets/images/surveying-campus.jpg', caption: 'Simulasi penggunaan Total Station.' }],
        linkAksi: { label: 'Isi Formulir Pendaftaran', url: 'https://undip.ac.id' }
      }
    ]
  };

  let cachedPromise = null;

  /**
   * Escape string HTML untuk mencegah XSS saat merender konten JSON.
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Validasi URL aman (hanya izinkan http/https atau path relatif lokal).
   */
  function safeUrl(url, fallback = '#') {
    if (!url || typeof url !== 'string') return fallback;
    const trimmed = url.trim();
    if (
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('mailto:') ||
      (!trimmed.includes(':') && !trimmed.startsWith('//'))
    ) {
      return trimmed;
    }
    return fallback;
  }

  /**
   * Memuat database JSON utama.
   */
  async function loadGeotinData() {
    if (cachedPromise) return cachedPromise;

    cachedPromise = (async () => {
      try {
        const response = await fetch(DATA_URL, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!data || !Array.isArray(data.items)) {
          throw new Error('Format JSON tidak valid (items tidak ditemukan)');
        }
        return { ...data, _isFallback: false };
      } catch (err) {
        console.warn('[GEOTIN] Gagal fetch data/proker.json, menggunakan fallback lokal:', err);
        return { ...FALLBACK_DATA, _isFallback: true };
      }
    })();

    return cachedPromise;
  }

  /**
   * Parse YYYY-MM-DD tanpa masalah pergeseran timezone UTC.
   */
  function parseLocalDate(isoStr) {
    if (!isoStr || typeof isoStr !== 'string') return null;
    const parts = isoStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatDateId(isoStr, { shortMonth = false } = {}) {
    const dt = parseLocalDate(isoStr);
    if (!dt) return isoStr || '-';
    const months = shortMonth ? MONTHS_SHORT_ID : MONTHS_ORDER;
    return `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  function formatDateRange(startIso, endIso, { shortMonth = true } = {}) {
    const start = parseLocalDate(startIso);
    const end = parseLocalDate(endIso);
    if (!start) return '-';
    if (!end || startIso === endIso) return formatDateId(startIso, { shortMonth });

    const months = shortMonth ? MONTHS_SHORT_ID : MONTHS_ORDER;
    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
      return `${start.getDate()}–${end.getDate()} ${months[end.getMonth()]} ${end.getFullYear()}`;
    }
    if (start.getFullYear() === end.getFullYear()) {
      return `${start.getDate()} ${months[start.getMonth()]} – ${end.getDate()} ${months[end.getMonth()]} ${end.getFullYear()}`;
    }
    return `${formatDateId(startIso, { shortMonth })} – ${formatDateId(endIso, { shortMonth })}`;
  }

  function getStatusMeta(status) {
    return STATUS_META[status] || STATUS_META.upcoming;
  }

  function renderStatusBadge(status) {
    const meta = getStatusMeta(status);
    return `<span class="status-badge ${meta.badgeClass}"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(meta.label)}</span>`;
  }

  /**
   * Menghitung statistik proker untuk Bento Card & ringkasan.
   */
  function computeStats(data) {
    const items = Array.isArray(data.items) ? data.items : [];
    const totalItems = items.length;
    const ongoing = items.filter((i) => i.status === 'ongoing').length;
    const upcoming = items.filter((i) => i.status === 'upcoming').length;
    const completed = items.filter((i) => i.status === 'completed').length;
    const target = Number(data.meta && data.meta.totalTargetProker) || totalItems || 1;
    const realizedPercent = Math.min(100, Math.round(((completed + ongoing) / Math.max(totalItems, 1)) * 100));
    const uniqueBidang = new Set(items.map((i) => i.bidang).filter(Boolean));
    return {
      totalItems,
      ongoing,
      upcoming,
      completed,
      target,
      realizedPercent,
      bidangCount: uniqueBidang.size
    };
  }

  /**
   * Inisialisasi toast stack di pojok kanan bawah.
   */
  function showToast(message) {
    let stack = document.getElementById('geotin-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'geotin-toast-stack';
      stack.className = 'geotin-toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }

    const toast = document.createElement('div');
    toast.className = 'geotin-toast';
    toast.textContent = message;
    stack.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      window.setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  /**
   * Refresh ikon Lucide apabila CDN sudah termuat.
   */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /**
   * Inisialisasi header sticky, tombol mobile menu hamburger, dan penanda halaman aktif.
   */
  function initShell() {
    const header = document.querySelector('.geotin-header');
    if (header) {
      const handleScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
    }

    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const mobilePanel = document.getElementById('mobile-nav-panel');
    if (toggleBtn && mobilePanel) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = mobilePanel.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
        toggleBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
        const iconName = isOpen ? 'x' : 'menu';
        toggleBtn.innerHTML = `<i data-lucide="${iconName}" class="w-5 h-5" aria-hidden="true"></i>`;
        refreshIcons();
      });

      mobilePanel.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobilePanel.classList.remove('is-open');
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.innerHTML = '<i data-lucide="menu" class="w-5 h-5" aria-hidden="true"></i>';
          refreshIcons();
        });
      });
    }

    // Populate current year in footer if placeholder exists
    document.querySelectorAll('[data-current-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });

    refreshIcons();
  }

  /**
   * Tampilkan banner lembut apabila fallback file:// aktif.
   */
  function maybeShowFallbackNotice(data) {
    if (!data || !data._isFallback) return;
    if (document.getElementById('geotin-fallback-notice')) return;
    const notice = document.createElement('div');
    notice.id = 'geotin-fallback-notice';
    notice.className = 'bg-ink text-white text-xs sm:text-sm py-2 px-4 text-center border-b-2 border-[#FFD400]';
    notice.style.backgroundColor = '#130F26';
    notice.innerHTML = 'Mode pratinjau langsung aktif. Untuk membaca perubahan di <strong>data/proker.json</strong> secara real-time, buka proyek ini melalui <strong>VS Code Live Server</strong>.';
    document.body.prepend(notice);
  }

  /**
   * Sortir item berdasarkan tanggalMulai (descending atau ascending).
   */
  function sortByStartDate(items, direction = 'desc') {
    return [...items].sort((a, b) => {
      const da = parseLocalDate(a.tanggalMulai)?.getTime() || 0;
      const db = parseLocalDate(b.tanggalMulai)?.getTime() || 0;
      return direction === 'asc' ? da - db : db - da;
    });
  }

  document.addEventListener('DOMContentLoaded', initShell);

  window.Geotin = {
    MONTHS_ORDER,
    STATUS_META,
    escapeHtml,
    safeUrl,
    loadGeotinData,
    parseLocalDate,
    formatDateId,
    formatDateRange,
    getStatusMeta,
    renderStatusBadge,
    computeStats,
    showToast,
    refreshIcons,
    maybeShowFallbackNotice,
    sortByStartDate
  };
})();
