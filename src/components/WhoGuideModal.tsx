import React from 'react'
import { X, BookOpen, CheckCircle2, AlertTriangle } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
}

const RULES = [
  {
    sec: 'Bab 2 (hal. 7–9)',
    title: 'Karakteristik Data & Skala Pengukuran (Stevens)',
    items: [
      'Nominal (tanpa urutan alami: jenis bencana, provinsi) → Bar Chart Horizontal (Sec 2.2.1, hal. 7–8 & Sec 3.5, hal. 13); dapat diurutkan berdasarkan nilai.',
      'Ordinal (memiliki urutan alami: kelompok umur, bulan/tahun) → Column Chart Vertikal (Sec 2.2.2, hal. 8 & Sec 3.4, hal. 12).',
      'Interval & Rasio (skala kontinu, deret waktu) → Line Chart (Sec 2.2.3–2.2.4, hal. 8–9 & Sec 3.1, hal. 10).',
    ],
  },
  {
    sec: 'Bab 3 (hal. 10–23)',
    title: 'Pemilihan Tipe Visualisasi yang Tepat (13 Tipe Utama)',
    items: [
      'Line Chart (Sec 3.1, Fig. 2, hal. 10): Perubahan tren kontinu terhadap waktu; hindari spaghetti plot—gunakan fokus garis atau Heatmap (Sec 1.2.1, hal. 5 & Sec 3.12, Fig. 13, hal. 20).',
      'Area Chart (Sec 3.2, Fig. 3, hal. 11): Jika >1 seri, harus stacked dan tiap komponen menjumlah tepat ke total tanpa garis total tambahan.',
      'Column Chart (Sec 3.4, Fig. 5, hal. 12) & Bar Chart (Sec 3.5, Fig. 6, hal. 13): Label kategori rata kanan pada sumbu Y agar mudah dibaca; dilarang merotasi label miring.',
      'Bullet Chart (Sec 3.6, Fig. 7, hal. 14): Bar chart dengan garis penanda target/benchmark.',
      'Pie Chart (Sec 3.10, Fig. 11, hal. 18 & Sec 5.6, hal. 32): Hindari pie chart; ganti dengan Horizontal Bar Chart berskala kuantitatif.',
      'Map / Koroplet (Sec 3.13, Fig. 14–15, hal. 21–23): Peta tematik bersih dengan skala warna sekuensial, kelas "No data", dan legenda interval jelas.',
    ],
  },
  {
    sec: 'Bab 4 (hal. 24–26)',
    title: 'Kelengkapan Side Information (Informasi Pendukung)',
    items: [
      'Judul & Subjudul (Sec 4.1, hal. 24–25): Ringkas, deskriptif (bukan sekadar angka), memuat subjek, wilayah (Indonesia), dan periode.',
      'Judul Sumbu X (Sec 4.2, hal. 25): Sertakan satuan bila perlu; hilangkan jika sudah jelas (mis. tahun/bulan atau kategori nominal).',
      'Judul Sumbu Y (Sec 4.3, hal. 25): Wajib ada & menyatakan satuan (mis. "Jumlah kejadian", "Jiwa") — ditempatkan horizontal pada puncak sumbu Y.',
      'Legenda (Sec 4.4, hal. 25): Hilangkan legenda jika hanya 1 seri data; buat ringkas tanpa kotak bila >=2 seri.',
      'Sumber (Sec 4.5, hal. 26), Pembuat/Creator (Sec 4.6, hal. 26), dan Anotasi (Sec 4.7, hal. 26): Wajib dicantumkan utuh agar grafik valid saat dikutip di luar konteks.',
    ],
  },
  {
    sec: 'Bab 5 (hal. 27–32)',
    title: 'Best Practice & Anti-Distorsi Visual',
    items: [
      'Dukung pesan secara langsung (Sec 5.1, Fig. 16–17, hal. 27–28): Jangan ciptakan "hidden picture" yang memaksa pembaca mengekstrapolasi.',
      'Hindari Chartjunk & maksimalkan Data-Ink Ratio Tufte (Sec 5.2, Fig. 18, hal. 28–29): Hilangkan latar berlebih, border batang, grid padat, warna pelangi.',
      'Rentang Sumbu Y & Aspect Ratio (Sec 5.3, Fig. 19–20, hal. 29–30): Terapkan banking to 45°; jangan memelintir atau menggepengkan skala.',
      'Hindari 2 Sumbu Y (Sec 5.4, Fig. 21, hal. 31): Pisahkan menjadi 2 grafik terpisah atau gunakan indeks (base = 100).',
      'Hindari grafik 3D (Sec 5.5, hal. 31) dan Pie Chart (Sec 5.6, hal. 32).',
    ],
  },
  {
    sec: 'Bab 6 (hal. 33)',
    title: 'Creating Unity in Chart Layouts (Kesatuan Tata Letak)',
    items: [
      'Tipografi seragam dengan hierarki ukuran jelas (hal. 33): Judul > Subjudul > Judul Sumbu > Label Sumbu > Sumber.',
      'Margin, penempatan judul/label, gaya sumbu, tick marks, ketebalan garis, dan lebar batang konsisten di seluruh grafik (hal. 33).',
      'Palet warna data visualisasi terpadu — warna brand sering tidak cocok untuk visualisasi data (hal. 33).',
    ],
  },
]

export const WhoGuideModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#0B4F78] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-sky-200" />
            <div>
              <h2 className="text-base font-bold">
                Ringkasan Pedoman WHO-EURO 2021
              </h2>
              <p className="text-xs text-sky-100">
                Tools for making good data visualizations: the art of charting (WHO/EURO:2021-1998-41753-57181)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-sky-100 hover:bg-white/15 hover:text-white transition"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {RULES.map((r) => (
            <div
              key={r.sec}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded bg-[#0093D5]/15 px-2 py-0.5 text-xs font-bold text-[#124E78]">
                  {r.sec}
                </span>
                <h3 className="text-sm font-bold text-slate-800">{r.title}</h3>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                {r.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0093D5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Catatan Konsistensi Warna (Bab 6, hal. 33):</strong> Pedoman WHO-EURO menegaskan bahwa <em>&ldquo;brand colours do not normally work for data visualization&rdquo;</em>. Pada bagian <strong>After</strong>, seluruh grafik mengadopsi palet data visualisasi terpadu WHO-EURO (biru primer <code className="font-mono">#0093D5</code>, biru aksen <code className="font-mono">#124E78</code>, kontras kategorikal ramah buta warna, dan abu netral untuk konteks) serta hierarki tipografi seragam.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
