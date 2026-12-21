# GEOTIN — Portal Informasi & Dokumentasi Program Kerja HMTG UNDIP

Versi: **1.0 (MVP — HTML Fungsional)**  
Gaya Visual: **Solid Vibrant Editorial** (60% Kuning `#FFD400` / Krem `#FFFBEB` • 25% Violet `#4C1D95` • 15% Biru `#2563EB`)

## Struktur Proyek

```text
GEOTIN/
├── index.html               # Beranda (Hero Circular + Bento Grid + Timeline Strip + Berita)
├── timeline.html            # Timeline vertikal lengkap dengan filter bulan/bidang/status/search
├── dokumentasi.html         # Arsip Berita Acara & galeri foto dengan filter kategori
├── detail.html              # Template dinamis detail (?id=...) + Lightbox + Share WhatsApp
├── admin-generator.html     # Alat bantu lokal pembuat entri JSON valid (tidak di-link di menu publik)
├── css/
│   └── style.css            # Design tokens, color-blocking, animasi, lightbox & responsive CSS
├── js/
│   ├── data-loader.js       # Fetch data/proker.json, escapeHtml, format tanggal & shell UI
│   ├── home.js              # Render index.html
│   ├── timeline.js          # Filter & grouping timeline.html
│   ├── dokumentasi.js       # Filter kategori & pencarian dokumentasi.html
│   └── detail.js            # Render detail.html, native <dialog> lightbox & quick share
├── data/
│   └── proker.json          # Database utama (meta, infoLain, items)
└── assets/
    ├── logo/                # SVG vector logo GEOTIN & HMTG UNDIP
    └── images/              # Foto cover proker & dokumentasi kegiatan
```

## Cara Menjalankan Lokal

1. Buka folder `GEOTIN` di **Visual Studio Code**.
2. Pasang ekstensi **Live Server** (Ritwick Dey), lalu klik kanan `index.html` → **Open with Live Server**.
   - Alternatif via terminal: `python -m http.server 8080` lalu buka `http://localhost:8080`.
3. Halaman admin lokal dapat dibuka di `http://localhost:5500/admin-generator.html` (atau `/admin-generator.html` sesuai port server).

## Cara Menambah Program Kerja / Berita Acara Baru

1. Simpan foto terkompresi (`< 500KB`) ke `assets/images/`.
2. Buka `admin-generator.html` di browser lokal.
3. Isi formulir → klik **Generate Kode JSON** → klik **Salin JSON**.
4. Tempel hasilnya ke dalam array `"items"` pada file `data/proker.json`.
5. Upload atau *push* perubahan ke GitHub Pages / Netlify / Vercel.

## Opsi Deploy Gratis

- **GitHub Pages**: Push folder ini ke repository GitHub → *Settings* → *Pages* → pilih branch `main`.
- **Netlify / Vercel**: *Drag-and-drop* folder `GEOTIN` ke dashboard Netlify Drop atau hubungkan repository GitHub.
