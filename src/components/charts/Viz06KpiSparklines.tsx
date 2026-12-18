import React from 'react'
import { AlertTriangle, PhoneCall, Ambulance } from 'lucide-react'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId, fmtDec, fmtCompactId } from '../../utils/format'

const k26 = rawData.nasional.kejadian_tahun
const s25 = rawData.nasional.banding_tahun_lalu.semua
const psc = rawData.psc_summary
const ncc = rawData.ncc

// 7 Dampak cards data (exact 5-year sparkline values 2022–2026)
const YEARS = ['2022', '2023', '2024', '2025', '2026*']

const DAMPAK_ITEMS = [
  {
    beforeTitle: 'KORBAN TOTAL',
    afterTitle: 'Total Korban Langsung',
    val26: k26.korban_total,
    val25: s25.korban_total,
    deltaPct: ((k26.korban_total - s25.korban_total) / s25.korban_total) * 100,
    beforeColor: '#0D6B67',
    series: rawData.nasional.tren_5_tahun_korban_total.map((r) => r.jumlah),
    group: 'summary' as const,
    shareOfKorban: 100,
  },
  {
    beforeTitle: 'MENINGGAL',
    afterTitle: 'Meninggal Dunia',
    val26: k26.meninggal,
    val25: s25.meninggal,
    deltaPct: ((k26.meninggal - s25.meninggal) / s25.meninggal) * 100,
    beforeColor: '#be123c',
    series: rawData.nasional.tren_5_tahun_meninggal.map((r) => r.jumlah),
    group: 'component' as const,
    isFatality: true,
    shareOfKorban: (k26.meninggal / k26.korban_total) * 100,
  },
  {
    beforeTitle: 'HILANG',
    afterTitle: 'Hilang',
    val26: k26.hilang,
    val25: s25.hilang,
    deltaPct: ((k26.hilang - s25.hilang) / s25.hilang) * 100,
    beforeColor: '#7c3aed',
    series: rawData.nasional.tren_5_tahun_hilang.map((r) => r.jumlah),
    group: 'component' as const,
    shareOfKorban: (k26.hilang / k26.korban_total) * 100,
  },
  {
    beforeTitle: 'LUKA BERAT (LB/RI)',
    afterTitle: 'Luka Berat / Rawat Inap',
    val26: k26.luka_berat,
    val25: s25.luka_berat,
    deltaPct: ((k26.luka_berat - s25.luka_berat) / s25.luka_berat) * 100,
    beforeColor: '#ea580c',
    series: rawData.nasional.tren_5_tahun_luka_berat.map((r) => r.jumlah),
    group: 'component' as const,
    shareOfKorban: (k26.luka_berat / k26.korban_total) * 100,
  },
  {
    beforeTitle: 'LUKA RINGAN (LR/RJ)',
    afterTitle: 'Luka Ringan / Rawat Jalan',
    val26: k26.luka_ringan,
    val25: s25.luka_ringan,
    deltaPct: ((k26.luka_ringan - s25.luka_ringan) / s25.luka_ringan) * 100,
    beforeColor: '#d97706',
    series: rawData.nasional.tren_5_tahun_luka_ringan.map((r) => r.jumlah),
    group: 'component' as const,
    shareOfKorban: (k26.luka_ringan / k26.korban_total) * 100,
  },
  {
    beforeTitle: 'PENGUNGSI',
    afterTitle: 'Pengungsi',
    val26: k26.pengungsi,
    val25: s25.pengungsi,
    deltaPct: ((k26.pengungsi - s25.pengungsi) / s25.pengungsi) * 100,
    beforeColor: '#0284c7',
    series: rawData.nasional.tren_5_tahun_pengungsi.map((r) => r.jumlah),
    group: 'component' as const,
    shareOfKorban: (k26.pengungsi / k26.korban_total) * 100,
  },
  {
    beforeTitle: 'PENDUDUK TERDAMPAK',
    afterTitle: 'Penduduk Terdampak (Populasi Luas)',
    val26: k26.terdampak,
    val25: s25.terdampak,
    deltaPct: ((k26.terdampak - s25.terdampak) / s25.terdampak) * 100,
    beforeColor: '#0f766e',
    series: rawData.nasional.tren_5_tahun_terdampak.map((r) => r.jumlah),
    group: 'superset' as const,
    shareOfKorban: 0,
  },
]

function SparklineBefore({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1)
  const pts = values
    .map((v, i) => {
      const x = 2 + (i / (values.length - 1)) * 52
      const y = 16 - (v / max) * 13
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg width={56} height={18} viewBox="0 0 56 18" className="shrink-0">
      <polyline fill="none" stroke={color} strokeWidth={1.6} points={pts} />
    </svg>
  )
}

function LabeledTrendMini({
  values,
  stroke,
}: {
  values: number[]
  stroke: string
}) {
  const max = Math.max(...values, 1)
  const maxIdx = values.indexOf(max)
  const w = 136
  const h = 40
  const coords = values.map((v, i) => ({
    x: 8 + (i / (values.length - 1)) * (w - 16),
    y: h - 12 - (v / max) * (h - 20),
    v,
    yr: YEARS[i],
  }))
  const solidPts = coords
    .slice(0, 4)
    .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ')
  const lastDash = `${coords[3].x.toFixed(1)},${coords[3].y.toFixed(1)} ${coords[4].x.toFixed(1)},${coords[4].y.toFixed(1)}`

  return (
    <div className="mt-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-11 overflow-visible">
        <line x1={8} y1={h - 12} x2={w - 8} y2={h - 12} stroke="#CBD5E1" strokeWidth={0.8} />
        <polyline fill="none" stroke={stroke} strokeWidth={2} points={solidPts} />
        <polyline
          fill="none"
          stroke={stroke}
          strokeWidth={2}
          strokeDasharray="3 2.5"
          points={lastDash}
        />
        {/* Peak marker */}
        <circle cx={coords[maxIdx].x} cy={coords[maxIdx].y} r={2.6} fill={stroke} />
        {/* End marker (open circle for 2026* YTD) */}
        <circle
          cx={coords[4].x}
          cy={coords[4].y}
          r={3}
          fill="#ffffff"
          stroke={stroke}
          strokeWidth={1.8}
        />
        {/* Start & End Year labels */}
        <text x={8} y={h - 1} fontSize={8.5} fill="#64748B">
          2022
        </text>
        <text x={coords[maxIdx].x} y={coords[maxIdx].y - 5} textAnchor="middle" fontSize={8} fontWeight={700} fill="#475569">
          {maxIdx !== 4 ? fmtCompactId(max) : ''}
        </text>
        <text x={w - 8} y={h - 1} textAnchor="end" fontSize={8.5} fontWeight={600} fill="#334155">
          2026*
        </text>
      </svg>
    </div>
  )
}

export const Viz06KpiSparklines: React.FC = () => {
  const pscActivePct = (psc.psc_aktif / psc.total_psc) * 100 // 87.1%
  const ambGoodPct = (psc.ambulans_baik / psc.total_ambulan) * 100 // 66.2%
  const ambActivePct = (psc.ambulans_aktif / psc.total_ambulan) * 100 // 71.5%

  const beforeContent = (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#16B3AC]">
          INDIKATOR UTAMA
        </div>
        <h4 className="text-[15px] font-extrabold uppercase tracking-tight text-[#0f172a]">
          KINERJA NASIONAL KRISIS KESEHATAN
        </h4>
      </div>

      {/* 3 Top KPI Cards (Faithful Before Replica including Data Conflation & Mixed Decimals) */}
      <div className="grid gap-3 md:grid-cols-3">
        {/* Card 1 */}
        <div className="rounded-xl border border-[#E4E5E7] border-l-4 border-l-[#16B3AC] bg-white p-4">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
              PANTAUAN BENCANA/KRISIS KESEHATAN
            </span>
            <span className="rounded-lg bg-[#16B3AC]/10 p-1.5 text-[#16B3AC]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-[#0f172a]">3.903</span>
            <span className="text-xs text-slate-500">kejadian</span>
          </div>
          <div className="mt-1 text-xs font-medium text-slate-700">95 berdampak krisis</div>
          <div className="mt-2 inline-block rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
            ▲ Naik 12% vs 1 Jan–18 Des 2025
          </div>
          <div className="mt-2 text-[10px] text-[#94a3b8]">
            Sumber: Sistem Informasi Penanggulangan Krisis Kesehatan
          </div>
        </div>

        {/* Card 2 (Conflated PSC 119 count + NCC 119 SCR + English dot decimals!) */}
        <div className="rounded-xl border border-[#E4E5E7] border-l-4 border-l-[#F59E0B] bg-white p-4">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
              PANGGILAN NCC 119
            </span>
            <span className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
              <PhoneCall className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-[#0f172a]">132.944</span>
            <span className="text-xs text-slate-500">panggilan</span>
          </div>
          <div className="mt-1 text-xs font-medium text-slate-700">
            Tingkat Keberhasilan Layanan 92.3% · darurat ≈ 42.7%
          </div>
          <div className="mt-2 inline-block rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
            224% dari total 2025 (setahun penuh)
          </div>
          <div className="mt-2 text-[10px] text-[#94a3b8]">
            Sumber: NCC 119 melalui Aplikasi SIAP PSC 119
          </div>
        </div>

        {/* Card 3 */}
        <div className="rounded-xl border border-[#E4E5E7] border-l-4 border-l-[#10B981] bg-white p-4">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
              PSC
            </span>
            <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
              <Ambulance className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-center gap-4">
            <div>
              <div className="text-2xl font-black text-[#0f172a]">392</div>
              <div className="text-[9.5px] font-bold uppercase text-slate-500">PSC AKTIF</div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <div className="text-2xl font-black text-[#0f172a]">1.637</div>
              <div className="text-[9.5px] font-bold uppercase text-slate-500">AMBULANS</div>
            </div>
          </div>
          <div className="mt-2 text-xs font-bold text-[#1e293b]">392 dari 450 PSC aktif</div>
          <div className="mt-2 text-[10px] text-[#94a3b8]">Sumber: Aplikasi SIAP PSC 119</div>
        </div>
      </div>

      {/* 7 Rainbow Sparkline Cards Strip */}
      <div>
        <div className="mb-1.5 flex items-center gap-2 text-[10px]">
          <span className="font-bold uppercase tracking-wider text-slate-500">
            DAMPAK TERHADAP PENDUDUK
          </span>
          <span className="text-slate-400">API EOC Pusat Krisis (langsung), tahun 2026</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
          {DAMPAK_ITEMS.map((d) => (
            <div
              key={d.beforeTitle}
              className="rounded-lg border border-slate-200 border-t-2 bg-white p-2.5"
              style={{ borderTopColor: d.beforeColor }}
            >
              <div className="text-[9px] font-bold uppercase text-slate-500 truncate">
                {d.beforeTitle}
              </div>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="text-sm font-black tabular-nums text-slate-900">
                  {fmtId(d.val26)}
                </span>
                <SparklineBefore values={d.series} color={d.beforeColor} />
              </div>
              <div className="mt-1 text-[9.5px] font-bold text-emerald-700">
                ▼ {fmtDec(Math.abs(d.deltaPct), d.beforeTitle === 'HILANG' ? 0 : 1)}% vs s.d. 18 Des 2025
              </div>
            </div>
          ))}
        </div>

        {/* Literally truncated 10px footnote as in live dashboard */}
        <p className="mt-2 line-clamp-1 text-[10px] text-[#94a3b8]">
          Panggilan PSC 119 adalah hitungan tahun 2026 langsung dari API PSC 119 (belum bisa disaring per bulan/minggu). Data NCC 119 langsung dari API NCC (1 Oktober 2026 – 17 November 2026), tingkat nasional. Asistensi Risiko diambil langsung dari API rekapitulasi Asistensi 2026. Titik kejadian memakai koordinat dari API EOC; kejadian tanpa koordinat dipetakan ke pusat kabupaten/kota.
        </p>
      </div>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title="Ringkasan Kinerja Nasional & Dampak Penduduk Indonesia (2026*): sumber dipisahkan jujur, kesiapan PSC dalam Bullet Chart, dan tren 5 tahun berlabel"
      subtitle="Memperbaiki pencampuran data PSC 119 vs NCC 119, menghilangkan palet 7 warna pelangi, memisahkan hierarki Penduduk Terdampak vs Korban Langsung, serta menampilkan catatan metodologi utuh."
      source="API EOC Pusat Krisis Kesehatan, Aplikasi SIAP PSC 119, & API Call Center NCC 119 — Kementerian Kesehatan RI (diakses 18 Des 2026)"
    >
      {/* PART A: 4 Honest, Unified Executive Cards incl. WHO Fig. 7 Bullet Chart */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Pantauan Bencana (EOC) */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold text-[#1A5C8E]">
            1. Pantauan Kejadian & Krisis (EOC)
          </div>
          <div className="text-[10.5px] text-[#5A6577]">1 Jan – 18 Des 2026 · Nasional</div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold tabular-nums text-[#124E78]">3.903</span>
            <span className="text-xs font-medium text-[#5A6577]">kejadian</span>
          </div>
          <div className="mt-1 text-[11.5px] text-slate-700">
            <strong className="text-[#124E78]">95</strong> berdampak krisis (<strong>2,4%</strong>, turun dari 4,8% di 2025)
          </div>
          <div className="mt-2 text-[11px] text-[#5A6577] border-t border-slate-100 pt-1.5">
            <span className="font-bold text-[#B45309]">▲ +12,0%</span> dibanding periode sama 2025 (3.486)
          </div>
        </div>

        {/* 2. Panggilan PSC 119 (Separated cleanly from NCC!) */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold text-[#1A5C8E]">
            2. Panggilan PSC 119 Daerah (SIAP PSC)
          </div>
          <div className="text-[10.5px] text-[#5A6577]">Tahun berjalan 2026 · Cakupan PSC aktif</div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold tabular-nums text-[#124E78]">132.944</span>
            <span className="text-xs font-medium text-[#5A6577]">panggilan</span>
          </div>
          <div className="mt-1 text-[11.5px] text-slate-700">
            Perkiraan gawat darurat: <strong>42,7%</strong> (56.805 panggilan)
          </div>
          <div className="mt-2 text-[10.5px] text-[#5A6577] border-t border-slate-100 pt-1.5">
            Total 2025 setahun penuh: 59.345 <span className="italic">(kenaikan mencerminkan ekspansi pelaporan)</span>
          </div>
        </div>

        {/* 3. NCC 119 Call Center (Honest own card with exact 43-day window!) */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-bold text-[#1A5C8E]">
            3. Layanan Call Center NCC 119 (API NCC)
          </div>
          <div className="text-[10.5px] text-[#5A6577]">1 Okt – 17 Nov 2026 (43 hari data tersedia)</div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold tabular-nums text-[#124E78]">
              {fmtId(ncc.totals.cof)}
            </span>
            <span className="text-xs font-medium text-[#5A6577]">panggilan masuk</span>
          </div>
          <div className="mt-1 text-[11.5px] text-slate-700">
            Keberhasilan layanan (SCR): <strong className="text-[#0093D5]">{fmtDec(ncc.totals.scr, 1)}%</strong> ({fmtId(ncc.totals.acd)} terjawab)
          </div>
          <div className="mt-2 text-[10.5px] text-[#5A6577] border-t border-slate-100 pt-1.5">
            Rata-rata waktu tunggu: <strong>{ncc.totals.asa} dtk</strong> · Durasi bicara: <strong>{ncc.totals.aht} dtk</strong>
          </div>
        </div>

        {/* 4. WHO-EURO Sec 3.6 Fig. 7 Bullet Chart for PSC & Ambulance Readiness */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold text-[#1A5C8E]">
              4. Kesiapan PSC 119 (Bullet Chart · Fig. 7)
            </span>
          </div>
          <div className="text-[10.5px] text-[#5A6577]">Persentase capaian vs garis target</div>

          <div className="mt-3 space-y-3">
            {/* Bullet 1: PSC Aktif */}
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="font-semibold text-[#334155]">PSC Aktif (392/450)</span>
                <span className="font-bold tabular-nums text-[#124E78]">{fmtDec(pscActivePct, 1)}%</span>
              </div>
              <div className="relative mt-1 h-3.5 w-full bg-[#DCEEF5]">
                <div className="h-full bg-[#0093D5]" style={{ width: `${pscActivePct}%` }} />
                {/* Target marker line at 95% */}
                <div
                  className="absolute -top-0.5 -bottom-0.5 w-[2.5px] bg-[#124E78]"
                  style={{ left: '95%' }}
                  title="Target operasional: 95%"
                />
              </div>
            </div>

            {/* Bullet 2: Ambulans Kondisi Baik */}
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="font-semibold text-[#334155]">Ambulans Baik (1.084/1.637)</span>
                <span className="font-bold tabular-nums text-[#124E78]">{fmtDec(ambGoodPct, 1)}%</span>
              </div>
              <div className="relative mt-1 h-3.5 w-full bg-[#DCEEF5]">
                <div className="h-full bg-[#6CB4E4]" style={{ width: `${ambActivePct}%` }} title={`Aktif: ${fmtDec(ambActivePct)}%`} />
                <div className="absolute inset-y-0 left-0 bg-[#0093D5]" style={{ width: `${ambGoodPct}%` }} />
                {/* Target marker line at 85% */}
                <div
                  className="absolute -top-0.5 -bottom-0.5 w-[2.5px] bg-[#124E78]"
                  style={{ left: '85%' }}
                  title="Target kelayakan armada: 85%"
                />
              </div>
              <div className="mt-1 flex items-center justify-between text-[9.5px] text-[#5A6577]">
                <span>458 ambulans belum terisi kondisinya</span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-[2.5px] bg-[#124E78]" /> Target
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PART B: Hierarchical Impact Strip (Unified WHO Blue + Fatality Accent + Labeled 2022–2026* Mini-Lines) */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-[#FAFCFE] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <div className="text-[12.5px] font-bold text-[#124E78]">
              Dampak Terhadap Penduduk Indonesia (1 Jan – 18 Des 2026* · Tren 5 Tahun 2022–2026*)
            </div>
            <p className="text-[11px] text-[#5A6577]">
              Dipisahkan jelas antara populasi terdampak luas (7,79 jt jiwa), total korban langsung (321.490 jiwa), dan 5 komponen penyusunnya. Garis putus-putus menandakan 2026* berjalan.
            </p>
          </div>
          <span className="text-[10.5px] font-medium text-[#5A6577]">
            Satuan: <strong>jiwa</strong> · Pembanding: 1 Jan–18 Des 2025
          </span>
        </div>

        {/* Row 1: Two Macro Totals */}
        <div className="grid gap-3 md:grid-cols-2 mb-3">
          {DAMPAK_ITEMS.filter((d) => d.group !== 'component').map((d) => (
            <div
              key={d.afterTitle}
              className="rounded-lg border border-sky-200/80 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-[11.5px] font-bold text-[#1A5C8E]">{d.afterTitle}</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold tabular-nums text-[#124E78]">
                    {fmtId(d.val26)}
                  </span>
                  <span className="text-xs text-[#5A6577]">jiwa</span>
                </div>
                <div className="mt-1 text-[11px] text-[#5A6577]">
                  <strong className="text-[#0077B6]">▼ {fmtDec(Math.abs(d.deltaPct), 1)}%</strong> vs {fmtCompactId(d.val25)} (2025 YTD — tahun lonjakan ekstrem)
                </div>
              </div>
              <div className="w-full sm:w-44 shrink-0">
                <LabeledTrendMini values={d.series} stroke="#124E78" />
              </div>
            </div>
          ))}
        </div>

        {/* Row 2: 5 Additive Components of Korban Langsung (sorted clearly with % share) */}
        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#5A6577] mb-2">
          Rincian 5 Komponen Total Korban Langsung (321.490 jiwa = 100%)
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {[
            DAMPAK_ITEMS[5], // Pengungsi (89.4%)
            DAMPAK_ITEMS[4], // Luka Ringan (10.1%)
            DAMPAK_ITEMS[3], // Luka Berat (0.2%)
            DAMPAK_ITEMS[1], // Meninggal (0.2% - highlighted!)
            DAMPAK_ITEMS[2], // Hilang (0.05%)
          ].map((d) => {
            const isFatal = Boolean(d.isFatality)
            return (
              <div
                key={d.afterTitle}
                className={`rounded-lg border p-3 bg-white ${
                  isFatal ? 'border-rose-200 ring-1 ring-rose-100' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span
                    className={`text-[11px] font-bold leading-snug ${
                      isFatal ? 'text-[#9F1239]' : 'text-[#334155]'
                    }`}
                  >
                    {d.afterTitle}
                  </span>
                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-semibold tabular-nums text-[#475569]">
                    {d.shareOfKorban < 0.1 ? '<0,1%' : `${fmtDec(d.shareOfKorban, 1)}%`}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span
                    className={`text-lg font-extrabold tabular-nums ${
                      isFatal ? 'text-[#9F1239]' : 'text-[#124E78]'
                    }`}
                  >
                    {fmtId(d.val26)}
                  </span>
                  <span className="text-[10.5px] text-[#5A6577]">jiwa</span>
                </div>
                <LabeledTrendMini
                  values={d.series}
                  stroke={isFatal ? '#C81E4A' : '#0093D5'}
                />
                <div className="mt-1 text-[10px] text-[#5A6577]">
                  <strong className={isFatal ? 'text-[#9F1239]' : 'text-[#0077B6]'}>
                    ▼ {fmtDec(Math.abs(d.deltaPct), 1)}%
                  </strong>{' '}
                  vs {fmtId(d.val25)}
                </div>
              </div>
            )
          })}
        </div>

        {/* Full, Un-truncated Methodology Notes (fixes line-clamp-1!) */}
        <div className="mt-3.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[11px] leading-relaxed text-[#475569]">
          <strong className="text-[#124E78]">Catatan Metodologi & Cakupan Data (Utuh, Tidak Terpotong):</strong>{' '}
          (1) Data kejadian & korban berasal dari API EOC Pusat Krisis Kesehatan periode 1 Jan–18 Des 2026; penurunan tajam dibanding 2025 dipengaruhi tingginya lonjakan pengungsi pada 2025 (1,34 juta jiwa). (2) Data panggilan PSC 119 (132.944) berasal dari rekapitulasi aplikasi SIAP PSC 119 tahun 2026, sedangkan data NCC 119 (208.208 panggilan, SCR 92,3%) berasal dari API Call Center NCC periode 1 Okt–17 Nov 2026 (43 hari) — keduanya dipisahkan agar tidak mencampur denominator berbeda.
        </div>
      </div>
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-kpi-sparklines"
      number="06"
      title="KPI Eksekutif & Strip 7 Sparkline (+ Bullet Chart Kesiapan PSC)"
      subtitle="3 kartu indikator utama dan 7 kartu sparkline Dampak Terhadap Penduduk di bagian paling atas dashboard."
      chartShift="Conflated KPI + 7 Rainbow Sparklines → Honest Cards + Bullet Chart + Labeled Trends"
      whoPages="Hal. 6, 10, 14, 24–29, 33"
      whoRefs={[
        'Sec 3.1 (hal. 10)',
        'Sec 3.6 · Fig. 7 (hal. 14)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.1–5.2 (hal. 27–29)',
        'Sec 6 (hal. 33)',
      ]}
      evidenceImg="/evidence/before-top.png"
      evidenceCaption="Tampilan asli bagian atas /dashboard/ringkasan: 3 KPI Cards (termasuk pencampuran NCC/PSC 119) + 7 sparkline pelangi + catatan terpotong."
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 4.5 (hal. 26) & Sec 5.1 (hal. 27) — Pencampuran Sumber Data Kartu NCC 119',
          detail:
            'Judul kartu "PANGGILAN NCC 119", tetapi angka utama 132.944 berasal dari PSC 119 daerah sementara SCR 92,3% berasal dari NCC 119 (hanya 43 hari: 1 Okt–17 Nov, 208.208 panggilan)!',
        },
        {
          rule: 'Sec 6 (hal. 33) — Palet 7 Warna Pelangi & Format Desimal Campur Aduk',
          detail:
            '7 kartu dampak memakai 7 warna border & garis berbeda tanpa makna semantik; Kartu 2 memakai desimal titik Inggris (92.3%, 42.7%) sementara kartu lainnya memakai koma Indonesia (78,1%).',
        },
        {
          rule: 'Sec 4.2–4.3 (hal. 25) & Sec 5.2 (hal. 28) — Sparkline Mikro 56×18px Tanpa Konteks',
          detail:
            '7 sparkline tidak memiliki label tahun (2022–2026), tanpa titik nilai, tanpa tooltip, tanpa satuan "jiwa", memakai singkatan teknis (LB/RI, LR/RJ), serta menyetarakan "Penduduk Terdampak" dengan komponen "Korban Total".',
        },
        {
          rule: 'Sec 4.5 & Sec 4.7 (hal. 26) — Catatan Metodologi Terpotong line-clamp-1',
          detail:
            'Catatan keterbatasan data penting di bawah strip dipotong paksa 1 baris dengan "..." pada ukuran 10px abu pudar (#94a3b8).',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 4.5 (hal. 26) & Sec 5.1 (hal. 27) — Pemisahan Jujur PSC 119 vs NCC 119',
          detail:
            'PSC 119 (132.944 panggilan, 2026) dan NCC 119 (208.208 panggilan, SCR 92,3%, 1 Okt–17 Nov 2026) ditempatkan pada kartu terpisah dengan periode & sumber transparan.',
        },
        {
          rule: 'Sec 3.6 · Fig. 7 (hal. 14) — Bullet Chart Kesiapan PSC & Ambulans',
          detail:
            'Mengganti angka redundan ("392 PSC aktif" diulang 2×) menjadi Bullet Chart berstandar WHO-EURO (hal. 14) yang langsung membandingkan capaian PSC aktif (87,1%) dan ambulans layak (66,2%) terhadap target.',
        },
        {
          rule: 'Sec 6 (hal. 33) — Hierarki Dampak, Warna Terpadu & Trendline Berlabel',
          detail:
            'Memisahkan Ringkasan Makro vs 5 komponen penyusun (dengan % proporsi), menyatukan warna ke biru WHO dengan 1 aksen merah hanya untuk Meninggal, serta memberi label tahun 2022–2026*, nilai puncak, dan satuan "jiwa".',
        },
        {
          rule: 'Sec 4.7 (hal. 26) & Sec 6 (hal. 33) — Desimal Konsisten & Catatan Utuh',
          detail:
            'Menyeragamkan format angka koma Indonesia di seluruh kartu serta menyajikan catatan metodologi utuh yang terbaca jelas.',
        },
      ]}
    />
  )
}
