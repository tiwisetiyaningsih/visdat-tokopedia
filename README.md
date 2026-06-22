# TokoInsight

> Dashboard visualisasi interaktif untuk menganalisis harga, rating, volume penjualan, dan kategori produk Tokopedia, menggunakan dataset Kaggle Indonesia E-Commerce: Tokopedia Listings.

🌐 Demo: https://tokopedia-dashboard.vercel.app

## Isi Dashboard

- Chart 1: Bar Chart (vertikal) — Jumlah produk per kategori, menampilkan kategori mana yang paling banyak terdaftar di dataset.
- Chart 2: Bar Chart Horizontal — Rata-rata rating per kategori, diurutkan dari yang tertinggi ke terendah.
- Chart 3: Doughnut Chart — Distribusi segmen harga produk (Budget ≤ Rp50rb, Ekonomis Rp50rb–150rb, Premium > Rp150rb).
- Chart 4: Scatter Plot — Korelasi antara harga produk dan rating konsumen (full-width, ditampilkan per kategori dengan warna berbeda).
- Fitur interaktif: Tooltip hover (bawaan Chart.js di semua chart), Filter Kategori (dropdown, update semua chart & tabel secara real-time), Dropdown Urutkan (sorting tabel produk berdasarkan rating, terlaris, ulasan, harga, atau diskon).
- Animasi: Entrance animation bawaan Chart.js (bar tumbuh, doughnut berputar, scatter scale-in) + CSS fade-in (@keyframes opacity & translateY) pada header, filter bar, KPI strip, dan card chart saat halaman pertama dimuat.

## Sumber Data

- Nama dataset: Indonesia E-Commerce Dataset: Tokopedia Listings
- URL sumber: https://www.kaggle.com/datasets/pandaa12/indonesia-e-commerce-dataset-tokopedia-listings
- Lisensi: Public Domain (CC0)
- Jumlah data: 29.484 listing produk

## Cara Jalankan di Lokal

# Jalur A (static):
Buka index.html langsung di browser (atau pakai Live Server di VS Code)

## Teknologi

- Chart.js 4.4.0 (visualisasi)
- HTML + CSS + JavaScript (PapaParse untuk parsing CSV)
- Vercel (deployment)

## Anggota

- Diandra Lestari (103012300125)
- Rosalina Siagian (103012300324)
- Gisela Sesaria Kusthika Putri (103012300331)
- Tiwi Arum Setyaningsih (103012330171)
