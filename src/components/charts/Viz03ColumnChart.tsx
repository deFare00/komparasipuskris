import React, { useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
  Cell,
} from 'recharts'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId, fmtCompactId, fmtDec } from '../../utils/format'

type MetricKey = 'pengungsi' | 'meninggal' | 'luka_berat' | 'luka_ringan' | 'terdampak'

interface MetricConfig {
  key: MetricKey
  label: string
  beforeColor: string
  ticksBefore: number[]
  domainBefore: [number, number]
  ticksAfter: number[]
  domainAfter: [number, number]
  surgeNote: string
  takeaway: string
  rows: { tahun: string; tahunLabel: string; semua: number; krisis: number; nonKrisis: number; pctKrisis: number }[]
}

function buildRows(
  arr: { tahun: number; jumlah: number; krisis?: number }[],
  krisisArr?: { tahun: number; jumlah: number }[]
) {
  return arr.map((r, i) => {
    const k = krisisArr ? krisisArr[i].jumlah : (r.krisis ?? 0)
    const nk = Math.max(0, r.jumlah - k)
    const pct = r.jumlah > 0 ? (k / r.jumlah) * 100 : 0
    return {
      tahun: String(r.tahun),
      tahunLabel: r.tahun === 2026 ? '2026*' : String(r.tahun),
      semua: r.jumlah,
      krisis: k,
      nonKrisis: nk,
      pctKrisis: Number(pct.toFixed(1)),
    }
  })
}

const METRICS: Record<MetricKey, MetricConfig> = {
  pengungsi: {
    key: 'pengungsi',
    label: 'Pengungsi',
    beforeColor: '#2563eb',
    ticksBefore: [0, 350000, 700000, 1050000, 1400000],
    domainBefore: [0, 1400000],
    ticksAfter: [0, 500000, 1000000, 1500000],
    domainAfter: [0, 1500000],
    surgeNote: 'Lonjakan ekstrem 2025: 1,34 jt pengungsi (3,4× rata-rata 2022–2024)',
    takeaway: 'Jumlah pengungsi melonjak ekstrem ke 1,34 juta pada 2025 lalu turun ke 287,6 ribu pada 2026* — mayoritas berasal dari kejadian krisis (75–99%)',
    rows: buildRows(rawData.nasional.tren_5_tahun_pengungsi),
  },
  meninggal: {
    key: 'meninggal',
    label: 'Meninggal',
    beforeColor: '#e11d48',
    ticksBefore: [0, 450, 900, 1350, 1800],
    domainBefore: [0, 1800],
    ticksAfter: [0, 500, 1000, 1500, 2000],
    domainAfter: [0, 2000],
    surgeNote: 'Puncak fatalitas 2025 (1.619 jiwa); pada 2026* turun menjadi 496 jiwa',
    takeaway: 'Korban meninggal memuncak di 1.619 jiwa pada 2025 dan menurun menjadi 496 jiwa pada 2026*, dengan 58,7% dari kejadian krisis',
    rows: buildRows(rawData.nasional.tren_5_tahun_meninggal, rawData.nasional.tren_5_tahun_meninggal_krisis),
  },
  luka_berat: {
    key: 'luka_berat',
    label: 'Luka Berat / Rawat Inap',
    beforeColor: '#d97706',
    ticksBefore: [0, 600, 1200, 1800, 2400],
    domainBefore: [0, 2400],
    ticksAfter: [0, 500, 1000, 1500, 2000, 2500],
    domainAfter: [0, 2500],
    surgeNote: 'Puncak 2024 (2.218 jiwa); proporsi krisis turun dari 96,2% (2022) ke 50,8% (2026*)',
    takeaway: 'Korban luka berat/rawat inap tertinggi pada 2024 (2.218 jiwa) dan menurun tajam ke 679 jiwa pada 2026*',
    rows: buildRows(rawData.nasional.tren_5_tahun_luka_berat),
  },
  luka_ringan: {
    key: 'luka_ringan',
    label: 'Luka Ringan / Rawat Jalan',
    beforeColor: '#0ea5e9',
    ticksBefore: [0, 35000, 70000, 105000, 140000],
    domainBefore: [0, 140000],
    ticksAfter: [0, 40000, 80000, 120000, 160000],
    domainAfter: [0, 160000],
    surgeNote: 'Lonjakan 2024–2025 (>108 rb/tahun) turun ke 32,6 ribu pada 2026*',
    takeaway: 'Luka ringan/rawat jalan meningkat tajam pada 2024–2025 (108–120 ribu/tahun) lalu menurun menjadi 32,6 ribu pada 2026*',
    rows: buildRows(rawData.nasional.tren_5_tahun_luka_ringan),
  },
  terdampak: {
    key: 'terdampak',
    label: 'Penduduk terdampak',
    beforeColor: '#047D78',
    ticksBefore: [0, 3000000, 6000000, 9000000, 12000000],
    domainBefore: [0, 12000000],
    ticksAfter: [0, 3000000, 6000000, 9000000, 12000000],
    domainAfter: [0, 12000000],
    surgeNote: 'Lebih dari separuh (59,5%) penduduk terdampak 2026* berasal dari kejadian non-krisis',
    takeaway: 'Penduduk terdampak memuncak 11,08 juta pada 2025 dan mencapai 7,79 juta pada 2026* — porsi kejadian krisis turun dari 56,3% menjadi 40,5%',
    rows: buildRows(rawData.nasional.tren_5_tahun_terdampak),
  },
}

const TAB_ORDER: MetricKey[] = ['meninggal', 'luka_berat', 'luka_ringan', 'pengungsi', 'terdampak']

// Compute 2025 vs 2026 severity ratios from exact live API
const k26 = rawData.nasional.kejadian_tahun
const kr26 = rawData.nasional.krisis_tahun
const s25 = rawData.nasional.banding_tahun_lalu.semua
const kr25 = rawData.nasional.banding_tahun_lalu.krisis

const RATIOS = [
  {
    beforeLabel: 'PENGUNGSI PER KEJADIAN KRISIS',
    afterLabel: 'Rata-rata Pengungsi per Kejadian Krisis',
    val26: Math.round(kr26.pengungsi / kr26.kejadian),
    val25: Math.round(kr25.pengungsi / kr25.terpantau),
    display: fmtId(Math.round(kr26.pengungsi / kr26.kejadian)),
    unit: 'jiwa / kejadian krisis',
    prevText: `vs ${fmtId(Math.round(kr25.pengungsi / kr25.terpantau))} (2025 YTD)`,
    deltaPct: ((kr26.pengungsi / kr26.kejadian - kr25.pengungsi / kr25.terpantau) / (kr25.pengungsi / kr25.terpantau)) * 100,
  },
  {
    beforeLabel: 'TERDAMPAK PER KEJADIAN',
    afterLabel: 'Rata-rata Penduduk Terdampak per Kejadian',
    val26: Math.round(k26.terdampak / k26.terpantau),
    val25: Math.round(s25.terdampak / s25.terpantau),
    display: fmtId(Math.round(k26.terdampak / k26.terpantau)),
    unit: 'jiwa / kejadian terpantau',
    prevText: `vs ${fmtId(Math.round(s25.terdampak / s25.terpantau))} (2025 YTD)`,
    deltaPct: ((k26.terdampak / k26.terpantau - s25.terdampak / s25.terpantau) / (s25.terdampak / s25.terpantau)) * 100,
  },
  {
    beforeLabel: 'PORSI LUKA DIRAWAT INAP',
    afterLabel: 'Proporsi Korban Luka Dirawat Inap (LB)',
    val26: (k26.luka_berat / (k26.luka_berat + k26.luka_ringan)) * 100,
    val25: (s25.luka_berat / (s25.luka_berat + s25.luka_ringan)) * 100,
    display: '2%',
    afterDisplay: `${fmtDec((k26.luka_berat / (k26.luka_berat + k26.luka_ringan)) * 100, 1)}%`,
    unit: 'dari total 33.281 korban luka',
    prevText: `vs ${fmtDec((s25.luka_berat / (s25.luka_berat + s25.luka_ringan)) * 100, 1)}% (2025 YTD)`,
    deltaPct:
      ((k26.luka_berat / (k26.luka_berat + k26.luka_ringan) -
        s25.luka_berat / (s25.luka_berat + s25.luka_ringan)) /
        (s25.luka_berat / (s25.luka_berat + s25.luka_ringan))) *
      100,
  },
  {
    beforeLabel: 'MENINGGAL PER 100 RB TERDAMPAK',
    afterLabel: 'Rasio Fatalitas per 100 Ribu Terdampak',
    val26: (k26.meninggal / k26.terdampak) * 100000,
    val25: (s25.meninggal / s25.terdampak) * 100000,
    display: '6,4',
    afterDisplay: fmtDec((k26.meninggal / k26.terdampak) * 100000, 1),
    unit: 'jiwa meninggal / 100.000 terdampak',
    prevText: `vs ${fmtDec((s25.meninggal / s25.terdampak) * 100000, 1)} (2025 YTD)`,
    deltaPct:
      (((k26.meninggal / k26.terdampak) - (s25.meninggal / s25.terdampak)) /
        (s25.meninggal / s25.terdampak)) *
      100,
  },
]

export const Viz03ColumnChart: React.FC = () => {
  const [beforeTab, setBeforeTab] = useState<MetricKey>('pengungsi')
  const [afterTab, setAfterTab] = useState<MetricKey>('pengungsi')

  const bCfg = METRICS[beforeTab]
  const aCfg = METRICS[afterTab]

  const beforeContent = (
    <div className="max-w-3xl mx-auto rounded-xl border border-[#E4E5E7] bg-white p-5">
      <div className="text-[10px] font-bold uppercase tracking-wider text-[#16B3AC]">
        DAMPAK TERHADAP PENDUDUK
      </div>
      <h4 className="mt-0.5 text-[14px] font-extrabold uppercase tracking-tight text-[#0f172a]">
        TREN 5 TAHUN KORBAN, PENGUNGSI, DAN PENDUDUK TERDAMPAK
      </h4>
      <p className="mt-1 text-[11px] text-[#64748b]">
        Semua kejadian terpantau dibanding yang berdampak krisis kesehatan. Sumber: API EOC Pusat Krisis Kesehatan.
      </p>

      {/* Tabs */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {TAB_ORDER.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setBeforeTab(k)}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              beforeTab === k
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {METRICS[k].label}
          </button>
        ))}
      </div>

      {/* Grouped Bar Chart (Part-whole double plotted side-by-side!) */}
      <div className="mt-3 h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={bCfg.rows} margin={{ top: 10, right: 12, left: 6, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="tahun" tick={{ fontSize: 10, fill: '#64748b' }} />
            <YAxis
              domain={bCfg.domainBefore}
              ticks={bCfg.ticksBefore}
              tickFormatter={(v) => fmtId(v)}
              tick={{ fontSize: 10, fill: '#64748b' }}
              width={62}
            />
            <Tooltip
              formatter={(v: number, name: string) => [fmtId(v), name]}
              contentStyle={{ fontSize: 11, borderRadius: 8 }}
            />
            <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 10, paddingTop: 6 }} />
            <Bar dataKey="semua" name="Semua kejadian" fill={bCfg.beforeColor} radius={[4, 4, 0, 0]} />
            <Bar dataKey="krisis" name="Kejadian berdampak krisis" fill="#64748b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-1.5 text-[10px] text-[#64748b]">
        Tahun 2026 masih berjalan (data API EOC sampai 2026-12-18). Angka nasional.
      </p>

      {/* 4 Unitless Ratio Cards */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {RATIOS.map((r) => (
          <div
            key={r.beforeLabel}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
          >
            <div className="text-[9.5px] font-bold uppercase tracking-wide text-slate-500">
              {r.beforeLabel}
            </div>
            <div className="mt-1.5 text-lg font-black text-slate-900">
              {r.display}
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title={aCfg.takeaway}
      subtitle="Komposisi jujur bagian-dari-keseluruhan (Stacked Column Chart): setiap kolom menjumlah tepat ke total kejadian tanpa penggandaan visual."
      yUnit={`Jumlah jiwa (${aCfg.label.toLowerCase()})`}
      controls={
        <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
          {TAB_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setAfterTab(k)}
              className={`rounded-md px-2.5 py-1 transition ${
                afterTab === k
                  ? 'bg-[#0093D5] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {METRICS[k].label}
            </button>
          ))}
        </div>
      }
      annotationBanner={
        <div className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-[#F0F9FF] px-3 py-1.5 text-[11.5px] text-[#124E78]">
          <span className="h-2 w-2 rounded-full bg-[#0093D5]" />
          <span>{aCfg.surgeNote}</span>
        </div>
      }
      footnote="*Tahun 2026 masih berjalan (1 Jan–18 Des 2026) sehingga total tahunan belum final; kolom 2026* ditampilkan dengan transparansi lebih ringan untuk menandai status berjalan."
      source="API EOC Pusat Krisis Kesehatan, Kementerian Kesehatan RI (2022–2026*, diakses 18 Des 2026)"
    >
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={aCfg.rows} margin={{ top: 38, right: 20, left: 6, bottom: 8 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="#CBD5E1" strokeWidth={0.8} />
            <XAxis
              dataKey="tahunLabel"
              axisLine={{ stroke: '#334155', strokeWidth: 1.2 }}
              tickLine={{ stroke: '#334155', strokeWidth: 1 }}
              tick={{ fontSize: 11.5, fill: '#334155', fontWeight: 600 }}
            />
            <YAxis
              domain={aCfg.domainAfter}
              ticks={aCfg.ticksAfter}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => (v === 0 ? '0' : fmtCompactId(v))}
              tick={{ fontSize: 11, fill: '#475569' }}
              width={52}
            />
            <Tooltip
              formatter={(v: number, name: string) => [`${fmtId(v)} jiwa`, name]}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#cbd5e1' }}
            />
            {/* Part 1 (bottom): Berdampak Krisis */}
            <Bar dataKey="krisis" name="Kejadian berdampak krisis" stackId="total" isAnimationActive={false}>
              {aCfg.rows.map((row) => (
                <Cell
                  key={row.tahun}
                  fill="#124E78"
                  fillOpacity={row.tahun === '2026' ? 0.72 : 1}
                />
              ))}
            </Bar>
            {/* Part 2 (top): Tidak Berdampak Krisis */}
            <Bar dataKey="nonKrisis" name="Kejadian tidak berdampak krisis" stackId="total" isAnimationActive={false}>
              {aCfg.rows.map((row) => (
                <Cell
                  key={row.tahun}
                  fill="#9AD0EC"
                  fillOpacity={row.tahun === '2026' ? 0.72 : 1}
                />
              ))}
              <LabelList
                dataKey="semua"
                position="top"
                content={(props: { x?: number | string; y?: number | string; width?: number | string; index?: number }) => {
                  if (props.index == null) return null
                  const row = aCfg.rows[props.index]
                  const cx = Number(props.x) + Number(props.width) / 2
                  const y = Number(props.y)
                  return (
                    <g>
                      <text x={cx} y={y - 16} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#124E78">
                        {fmtCompactId(row.semua)}
                      </text>
                      <text x={cx} y={y - 4} textAnchor="middle" fontSize={9.5} fill="#5A6577">
                        {`(${fmtDec(row.pctKrisis)}% krisis)`}
                      </text>
                    </g>
                  )
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Unified WHO Legend */}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-6 text-[11.5px] text-[#334155]">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 bg-[#124E78]" />
          Kejadian berdampak krisis
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 bg-[#9AD0EC]" />
          Kejadian tidak berdampak krisis
        </span>
        <span className="inline-flex items-center gap-2 text-[#5A6577]">
          <span className="h-3 w-3 bg-[#124E78]/70 border border-dashed border-[#124E78]" />
          2026* (tahun berjalan s.d. 18 Des)
        </span>
      </div>

      {/* Contextualized 4 Severity Ratio Cards with Units & YoY Benchmark */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#1A5C8E]">
          Indikator Rasio Keparahan Dampak (2026* dibanding Periode Sama 2025)
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RATIOS.map((r) => {
            const isDown = r.deltaPct < 0
            return (
              <div
                key={r.afterLabel}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="text-[11px] font-semibold leading-snug text-[#475569]">
                  {r.afterLabel}
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-xl font-extrabold tabular-nums text-[#124E78]">
                    {r.afterDisplay ?? r.display}
                  </span>
                </div>
                <div className="text-[10.5px] text-[#5A6577]">{r.unit}</div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[10.5px]">
                  <span className="text-slate-500">{r.prevText}</span>
                  <span
                    className={`font-bold ${
                      isDown ? 'text-[#0077B6]' : 'text-[#B45309]'
                    }`}
                  >
                    {isDown ? '▼' : '▲'} {fmtDec(Math.abs(r.deltaPct), 0)}%
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-column-chart"
      number="03"
      title="Column Chart — Tren 5 Tahun Korban, Pengungsi, & Rasio Keparahan"
      subtitle="Grafik kolom berkelompok 5 tab metrik + 4 kartu rasio keparahan di kiri bawah halaman ringkasan."
      chartShift="Grouped Double-Counted Columns → Honest Stacked Columns"
      whoPages="Hal. 8, 12, 24–29, 33"
      whoRefs={[
        'Sec 2.2.2 (hal. 8)',
        'Sec 3.4 · Fig. 5 (hal. 12)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.1–5.2 (hal. 27–29)',
        'Sec 6 (hal. 33)',
      ]}
      evidenceImg="/evidence/before-bottom.png"
      evidenceCaption="Tampilan asli kiri bawah halaman /dashboard/ringkasan: Grouped Column Chart + 4 kartu rasio."
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 5.1 (hal. 27–28) — Penggandaan Visual Bagian-Keseluruhan',
          detail:
            '"Kejadian berdampak krisis" (75–99% bagian dari total) digambar berdampingan dengan "Semua kejadian" seolah dua kategori terpisah, menciptakan kesan volume ganda.',
        },
        {
          rule: 'Sec 4.3 (hal. 25) & Sec 5.2 (hal. 28–29) — Interval Sumbu Y Janggal & Chartjunk',
          detail:
            'Interval Y memakai kelipatan aneh 350.000 (0, 350 rb, 700 rb, 1,05 jt, 1,4 jt), tanpa satuan "jiwa", penuh grid vertikal putus-putus, dan tidak ada label angka langsung.',
        },
        {
          rule: 'Sec 6 (hal. 33) — Warna Tidak Konsisten Antar Grafik',
          detail:
            'Tab default Pengungsi tiba-tiba memakai biru terang #2563eb yang berbeda dari warna grafik lain; tiap tab berubah ke 5 warna tak seragam (#e11d48, #d97706, #0ea5e9, #2563eb, #047D78).',
        },
        {
          rule: 'Sec 4.3 (hal. 25) & Sec 4.7 (hal. 26) — 4 Kartu Rasio Tanpa Satuan & Benchmark',
          detail:
            'Angka "2.274", "1.995", "2%", "6,4" tampil tanpa satuan eksplisit (jiwa/kejadian) dan tanpa pembanding tahun sebelumnya sehingga pembaca tak tahu apakah membaik atau memburuk.',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 3.4 · Fig. 5 (hal. 12) & Sec 5.1 (hal. 27–28) — Stacked Part-to-Whole Akurat',
          detail:
            'Memecah total tahunan menjadi "Berdampak krisis" (#124E78) + "Tidak berdampak krisis" (#9AD0EC) yang menjumlah persis ke total, dilengkapi label total + % porsi krisis tepat di puncak tiap kolom.',
        },
        {
          rule: 'Sec 4.3 (hal. 25) & Sec 5.2 (hal. 28–29) — Skala Y Bulat & Kanvas Bersih',
          detail:
            'Menggunakan kelipatan skala manusiawi (0, 500 rb, 1,0 jt, 1,5 jt), menempatkan satuan "Jumlah jiwa" horizontal pada puncak sumbu Y, dan menghapus grid vertikal serta sudut bulat dekoratif.',
        },
        {
          rule: 'Sec 4.7 (hal. 26) — Anotasi Lonjakan 2025 & Penanda 2026*',
          detail:
            'Menyoroti secara eksplisit lonjakan ekstrem 2025 (3,4× rata-rata 2022–2024) dan membedakan transparansi batang 2026* untuk status tahun berjalan.',
        },
        {
          rule: 'Sec 4.3 (hal. 25) & Sec 6 (hal. 33) — Kartu Rasio Bersatuan & Komparatif',
          detail:
            'Keempat indikator keparahan dilengkapi satuan baku, desimal konsisten koma Indonesia (2,0% bukan 2%), dan pembanding langsung vs 2025 YTD.',
        },
      ]}
    />
  )
}
