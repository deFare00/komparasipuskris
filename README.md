# Komparasi Visualisasi Data Before vs After — Dashboard Pusat Krisis Kesehatan (WHO-EURO 2021)

Aplikasi web interaktif yang membandingkan **Before** dan **After** untuk seluruh visualisasi data pada halaman live [`https://pusatkrisis.kemkes.go.id/dashboard/ringkasan`](https://pusatkrisis.kemkes.go.id/dashboard/ringkasan) berdasarkan pedoman **WHO Regional Office for Europe (2021)**: *Tools for making good data visualizations: the art of charting* (`rules/WHO-EURO-2021-1998-41753-57181-eng.pdf`).

## Visualisasi yang Dikomparasi (7 Bagian)
1. **Line Chart — Tren 5 Tahun Kejadian Berdampak Krisis & Tidak**: Multi-line terkompresi → Split Line Panel sejajar + Opsi Indeks `2022 = 100` (Sec 3.1, 4.1–4.7, 5.1, 5.3–5.4 Fig. 21, 6 — **Hal. 10, 24–31, 33**).
2. **Stacked Area Chart — Tren Bulanan Kejadian per Jenis**: Stacked Area 7 warna pelangi monotone → Stacked Area Chart berstandar WHO-EURO Fig. 3 (5 kategori linear, palet & legenda 2 kolom Fig. 3, tanpa garis total redundan + opsi Multi-Line & Heatmap Fig. 13 — **Hal. 11, 20, 24–29, 33**).
3. **Grouped Column Chart + 4 Kartu Rasio — Tren 5 Tahun Korban & Pengungsi**: Double-counted grouped bars + interval 350 rb → Honest Stacked Part-to-Whole Columns + rasio bersatuan & YoY (Sec 2.2.2, 3.4 Fig. 5, 4.3, 5.1–5.2, 6 — **Hal. 8, 12, 24–29, 33**).
4. **Horizontal Bar Chart — Distribusi Jenis Kejadian (Nominal)**: Progress bar Top 8 yang diam-diam memotong 11 kategori (termasuk Gempa & Tsunami — 30,6% kematian!) → WHO Horizontal Bar Chart label rata kanan + `Lainnya (11 jenis)` + switcher metrik (Sec 2.2.1, 3.5 Fig. 6, 3.10 Fig. 11, 5.6 — **Hal. 7–8, 13, 18, 24–28, 32**).
5. **Peta Spasial Tematik (38 Provinsi Indonesia)**: Peta multi-layer padat (klaster + ikon tengkorak + tanpa legenda) → Koroplet tematik WHO Fig. 14 bersih + legenda interval eksplisit + Top 6 Bar Chart sinkron (Sec 1.2.4, 3.13 Fig. 14, 4.4, 5.1–5.2 — **Hal. 6, 21–23, 24–29, 33**).
6. **KPI Eksekutif & Strip 7 Sparkline (+ Bullet Chart)**: Pencampuran sumber PSC 119 vs NCC 119 + 7 sparkline pelangi tanpa label + catatan terpotong → Kartu sumber terpisah jujur + Bullet Chart kesiapan PSC (Sec 3.6 Fig. 7) + trendline 5 tahun berlabel & catatan utuh (**Hal. 6, 10, 14, 24–29, 33**).
7. **Column Chart Bulanan (Panel Analisa Wilayah)**: Sumbu Y melompat tak seragam (`0, 150, 300, 600` melewati `450`) → Column Chart WHO Fig. 5 & Fig. 18 dengan sorotan bulan puncak (Agustus: 578) & garis rata-rata (**Hal. 8, 12, 24–30, 33**).

## Menjalankan di Local PC

```bash
npm install
npm run dev
```

Buka di browser: `http://127.0.0.1:5173`

## Build Produksi

```bash
npm run build
npm run preview
```

## Sumber Data & Referensi
- **Data Aktual:** Snapshot live API `https://pusatkrisis.kemkes.go.id/dashboard/api/puskris/ringkasan` (18 Desember 2026, `N = 3.903` kejadian di 38 provinsi).
- **Pedoman Acuan:** World Health Organization Regional Office for Europe (2021). *Tools for making good data visualizations: the art of charting* (`WHO/EURO:2021-1998-41753-57181`). File tersedia di `rules/WHO-EURO-2021-1998-41753-57181-eng.pdf`.
