import React, { useState } from 'react'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId, fmtDec } from '../../utils/format'

type SortMetric = 'jumlah' | 'meninggal' | 'pengungsi'

const allTypes = rawData.jenis_2026
const beforeTop8 = allTypes.slice(0, 8)
const maxBefore = beforeTop8[0].jumlah // 1693

interface BarRow {
  nama: string
  val: number
  pct: number
  kejadian: number
  meninggal: number
  pengungsi: number
  isOther?: boolean
  isHighlight?: boolean
}

function getMetricMeta(metric: SortMetric) {
  if (metric === 'meninggal') {
    const total = allTypes.reduce((s, r) => s + r.meninggal, 0) // 496
    return {
      unit: 'Jumlah korban meninggal (jiwa)',
      total,
      takeaway:
        'Paradoks fatalitas 2026*: Gempa Bumi & Tsunami (hanya 10 kejadian, tersembunyi di tampilan lama) menyumbang 30,6% dari 496 kematian nasional',
      subtitle:
        'Diurutkan berdasarkan jumlah korban meninggal. Dua penyebab fatalitas teratas (#1 Gempa & Tsunami, #3 Kecelakaan Laut-Udara) sebelumnya hilang terpotong di daftar Top 8 frekuensi!',
      highlightNote:
        'Temuan kritis (Sec 5.1): Karhutla mendominasi 43,4% frekuensi kejadian (1.693), namun hanya 1,2% kematian (6 jiwa). Sebaliknya, 10 kejadian Gempa & Tsunami menyebabkan 152 kematian (30,6%).',
      xTicks: [0, 40, 80, 120, 160],
      xMax: 170,
    }
  }
  if (metric === 'pengungsi') {
    const total = allTypes.reduce((s, r) => s + r.pengungsi, 0) // 287561
    return {
      unit: 'Jumlah pengungsi (jiwa)',
      total,
      takeaway:
        'Dua jenis bencana memicu 83,7% pengungsi nasional 2026*: Gempa Bumi & Tsunami (57,2%) dan Banjir (26,5%)',
      subtitle:
        'Diurutkan berdasarkan total pengungsi. Gempa Bumi & Tsunami (164.447 jiwa) sebelumnya tidak muncul sama sekali karena hanya terjadi 10 kali.',
      highlightNote:
        'Temuan kritis (Sec 5.1): Beban pengungsian terkonsentrasi ekstrem pada Gempa Bumi & Tsunami (164.447 jiwa) dan Banjir (76.263 jiwa).',
      xTicks: [0, 50000, 100000, 150000, 200000],
      xMax: 185000,
    }
  }
  const total = rawData.meta.total_events // 3903
  return {
    unit: 'Jumlah kejadian (N = 3.903)',
    total,
    takeaway:
      'Kebakaran Hutan dan Lahan mendominasi 43,4% kejadian terpantau di Indonesia (2026*), diikuti Banjir (17,9%) dan Angin Puting Beliung (13,2%)',
    subtitle:
      'Bar chart horizontal berstandar WHO-EURO (Fig. 6 & Fig. 11): label nominal rata kanan, skala kuantitatif mulai dari 0, serta kategori "Lainnya (11 jenis)" agar seluruh 3.903 kejadian tetap terwakili.',
    highlightNote:
      'Catatan Sec 4.7: Kategori "Lainnya (11 jenis)" hanya 5,6% dari frekuensi (218 kejadian), tetapi memuat Gempa Bumi & Tsunami (10 kejadian) yang menyumbang 30,6% kematian dan 57,2% pengungsi nasional! Klik tab "Korban Meninggal" di atas untuk melihatnya.',
    xTicks: [0, 400, 800, 1200, 1600, 2000],
    xMax: 1950,
  }
}

export const Viz04BarChart: React.FC = () => {
  const [metric, setMetric] = useState<SortMetric>('jumlah')
  const [showAll19, setShowAll19] = useState(false)

  const meta = getMetricMeta(metric)

  const sorted = [...allTypes].sort((a, b) => b[metric] - a[metric])
  const rows: BarRow[] = (() => {
    if (showAll19) {
      return sorted
        .filter((r) => metric === 'jumlah' || r[metric] > 0)
        .map((r, i) => ({
          nama: r.nama,
          val: r[metric],
          pct: (r[metric] / meta.total) * 100,
          kejadian: r.jumlah,
          meninggal: r.meninggal,
          pengungsi: r.pengungsi,
          isHighlight: i === 0,
        }))
    }
    const top8 = sorted.slice(0, 8)
    const rest = sorted.slice(8)
    const restVal = rest.reduce((s, r) => s + r[metric], 0)
    const list: BarRow[] = top8
      .filter((r) => metric === 'jumlah' || r[metric] > 0)
      .map((r, i) => ({
        nama: r.nama,
        val: r[metric],
        pct: (r[metric] / meta.total) * 100,
        kejadian: r.jumlah,
        meninggal: r.meninggal,
        pengungsi: r.pengungsi,
        isHighlight: i === 0,
      }))
    if (restVal > 0) {
      list.push({
        nama: `Lainnya (${rest.length} jenis kejadian)`,
        val: restVal,
        pct: (restVal / meta.total) * 100,
        kejadian: rest.reduce((s, r) => s + r.jumlah, 0),
        meninggal: rest.reduce((s, r) => s + r.meninggal, 0),
        pengungsi: rest.reduce((s, r) => s + r.pengungsi, 0),
        isOther: true,
      })
    }
    return list
  })()

  const beforeContent = (
    <div className="max-w-2xl mx-auto rounded-xl border border-[#E4E5E7] bg-white p-4">
      <h4 className="text-[11px] font-black uppercase tracking-wide text-[#334155]">
        JENIS KEJADIAN
      </h4>
      <ul className="mt-3 space-y-2.5">
        {beforeTop8.map((item) => {
          const widthPct = (item.jumlah / maxBefore) * 100
          return (
            <li key={item.nama} className="flex items-center gap-3 text-[12px]">
              <span className="w-[46%] shrink-0 truncate font-medium text-slate-700">
                {item.nama}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F1F5F9]">
                <div
                  className="h-full rounded-full bg-[#16B3AC]"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right font-bold tabular-nums text-slate-800">
                {fmtId(item.jumlah)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title={meta.takeaway}
      subtitle={meta.subtitle}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
            {(
              [
                ['jumlah', 'Frekuensi Kejadian'],
                ['meninggal', 'Korban Meninggal'],
                ['pengungsi', 'Pengungsi'],
              ] as [SortMetric, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMetric(k)}
                className={`rounded-md px-2.5 py-1 transition ${
                  metric === k
                    ? 'bg-[#0093D5] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAll19((v) => !v)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#124E78] hover:bg-slate-50 transition"
          >
            {showAll19 ? 'Ringkas Top 8 + Lainnya' : 'Bentangkan Semua (19 Jenis)'}
          </button>
        </div>
      }
      annotationBanner={
        <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2 text-[11.5px] leading-relaxed text-amber-950">
          {meta.highlightNote}
        </div>
      }
      footnote="Mengikuti WHO-EURO Sec 3.5 & 5.6 (Fig. 6 & Fig. 11): variabel nominal diurutkan menurun pada Horizontal Bar Chart (bukan Pie Chart), label kategori rata kanan agar dekat dengan batang, satu warna primer biru WHO (#0093D5) dengan satu warna sorotan (#124E78) untuk kontributor terbesar."
      source="API EOC Pusat Krisis Kesehatan, Kementerian Kesehatan RI (1 Jan–18 Des 2026, 19 jenis kejadian)"
    >
      {/* Pure WHO-EURO Horizontal Bar Chart with Right-Aligned Labels & Bottom Quantitative Axis */}
      <div className="mt-2 overflow-x-auto">
        <div className="min-w-[540px]">
          <div className="relative">
            {/* Vertical gridlines overlay aligned to bar column */}
            <div className="grid grid-cols-[200px_1fr] sm:grid-cols-[235px_1fr] items-stretch">
              <div />
              <div className="relative">
                {/* Background vertical gridlines */}
                <div className="pointer-events-none absolute inset-0">
                  {meta.xTicks.map((t) => {
                    const leftPct = (t / meta.xMax) * 100
                    if (leftPct > 100) return null
                    return (
                      <div
                        key={t}
                        className={`absolute top-0 bottom-0 ${
                          t === 0
                            ? 'w-[1.5px] bg-[#334155]'
                            : 'w-px bg-[#CBD5E1]/80'
                        }`}
                        style={{ left: `${leftPct}%` }}
                      />
                    )
                  })}
                </div>

                {/* Bars */}
                <div className="relative space-y-2 py-1">
                  {rows.map((row) => {
                    const barPct = Math.min(100, (row.val / meta.xMax) * 100)
                    const barColor = row.isOther
                      ? '#94A3B8'
                      : row.isHighlight
                        ? '#124E78'
                        : '#0093D5'
                    return (
                      <div key={row.nama} className="group relative flex items-center h-7">
                        {/* Right-aligned category label pulled into left grid col via negative margin */}
                        <div
                          className={`absolute -left-[208px] sm:-left-[243px] w-[196px] sm:w-[231px] pr-1 text-right text-[12px] leading-tight truncate ${
                            row.isOther
                              ? 'italic text-slate-500'
                              : row.isHighlight
                                ? 'font-bold text-[#124E78]'
                                : 'font-medium text-[#334155]'
                          }`}
                          title={row.nama}
                        >
                          {row.nama}
                        </div>

                        {/* Horizontal Bar */}
                        <div className="relative flex w-full items-center">
                          <div
                            className="h-[22px] transition-all duration-300 group-hover:opacity-90"
                            style={{
                              width: `${Math.max(barPct, row.val > 0 ? 0.6 : 0)}%`,
                              backgroundColor: barColor,
                            }}
                            title={`${row.nama}: ${fmtId(row.val)} (${fmtDec(row.pct)}%) · Kejadian: ${fmtId(row.kejadian)}, Meninggal: ${fmtId(row.meninggal)}, Pengungsi: ${fmtId(row.pengungsi)}`}
                          />
                          <span
                            className={`ml-2 whitespace-nowrap text-[11.5px] tabular-nums ${
                              row.isHighlight
                                ? 'font-bold text-[#124E78]'
                                : row.isOther
                                  ? 'font-semibold text-slate-500'
                                  : 'font-semibold text-[#334155]'
                            }`}
                          >
                            {fmtId(row.val)}{' '}
                            <span className="font-normal text-[#5A6577]">
                              ({fmtDec(row.pct)}%)
                            </span>
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Quantitative Scale Ticks & Axis Unit */}
            <div className="grid grid-cols-[200px_1fr] sm:grid-cols-[235px_1fr] pt-1.5">
              <div />
              <div className="relative h-9 border-t border-[#334155]">
                {meta.xTicks.map((t) => {
                  const leftPct = (t / meta.xMax) * 100
                  if (leftPct > 100) return null
                  return (
                    <div
                      key={t}
                      className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                      style={{ left: `${leftPct}%` }}
                    >
                      <span className="h-1.5 w-px bg-[#334155]" />
                      <span className="mt-0.5 text-[10.5px] tabular-nums text-[#475569]">
                        {fmtId(t)}
                      </span>
                    </div>
                  )
                })}
                <div className="absolute right-0 bottom-0 text-[11px] font-medium text-[#5A6577]">
                  {meta.unit}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-bar-chart"
      number="04"
      title="Horizontal Bar Chart — Distribusi Jenis Kejadian Bencana (Nominal)"
      subtitle="Daftar distribusi jenis kejadian di sisi kiri tengah (Rekap Ringkas) untuk variabel nominal 19 kategori."
      chartShift="Truncated Progress Bars (Top 8) → WHO Bar Chart + Dampak"
      whoPages="Hal. 7–8, 13, 18, 24–28, 32"
      whoRefs={[
        'Sec 2.2.1 (hal. 7–8)',
        'Sec 3.5 · Fig. 6 (hal. 13)',
        'Sec 3.10 · Fig. 11 (hal. 18)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.1 (hal. 27)',
        'Sec 5.6 (hal. 32)',
      ]}
      evidenceImg="/evidence/before-bottom.png"
      evidenceCaption="Tampilan asli kiri atas screenshot bagian bawah: daftar progress bar JENIS KEJADIAN (hanya Top 8)."
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 5.1 (hal. 27–28) — Pemotongan Diam-Diam 11 Kategori Kritis',
          detail:
            'Hanya menampilkan 8 dari 19 jenis kejadian tanpa kategori "Lainnya" dan tanpa total (N=3.903). Akibatnya Gempa & Tsunami (152 meninggal / 30,6%) & Kecelakaan Laut-Udara (92 meninggal) lenyap total dari grafik!',
        },
        {
          rule: 'Sec 5.2 (hal. 28–29) — Progress Track Menipu Persepsi 100%',
          detail:
            'Trek abu penuh 100% (rounded-full) membuat Karhutla (1.693) terlihat seperti "100%" padahal porsinya 43,4%. Kolom label fixed 46% rata kiri meninggalkan celah putih sangat lebar.',
        },
        {
          rule: 'Sec 3.5 (hal. 13) & Sec 4.3 (hal. 25) — Tanpa Sumbu Kuantitatif & Satuan',
          detail:
            'Tidak memiliki garis sumbu dasar, tick skala numerik, satuan ("kejadian"), maupun persentase kontribusi masing-masing jenis.',
        },
        {
          rule: 'Sec 4.1 (hal. 24) & Sec 4.5 (hal. 26) — Tanpa Konteks Wilayah, Periode & Sumber',
          detail:
            'Judul hanya dua kata "JENIS KEJADIAN" tanpa menjelaskan wilayah (Indonesia), periode (2026), total kejadian, maupun sumber data.',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 3.5 · Fig. 6 (hal. 13) — Label Rata Kanan & Sumbu Skala Nol',
          detail:
            'Label kategori diratakan kanan menempel ke sumbu dasar vertikal sehingga mata lebih cepat mencocokkan label dengan panjang batang, lengkap dengan skala kuantitatif horizontal mulai dari 0.',
        },
        {
          rule: 'Sec 3.10 · Fig. 11 (hal. 18) & Sec 5.6 (hal. 32) — Satu Warna + Sorotan Strategis',
          detail:
            'Menggunakan satu warna biru WHO (#0093D5) tanpa warna pelangi (dan tanpa Pie Chart), dengan biru gelap (#124E78) khusus untuk menyoroti kontributor teratas.',
        },
        {
          rule: 'Sec 5.1 (hal. 27–28) — Transparansi Penuh 19 Kategori + Switcher Dampak',
          detail:
            'Menambahkan baris agregat "Lainnya (11 jenis)" + tombol bentangkan seluruh 19 jenis, serta pemilih metrik Frekuensi / Meninggal / Pengungsi untuk mengungkap paradoks fatalitas Gempa & Tsunami.',
        },
        {
          rule: 'Sec 4.1 (hal. 24) & Sec 4.5–4.7 (hal. 26) — Judul Pesan, Persentase & Anotasi',
          detail:
            'Menampilkan angka absolut dan persentase langsung di ujung batang, anotasi peringatan fatalitas, serta sitasi sumber lengkap.',
        },
      ]}
    />
  )
}
