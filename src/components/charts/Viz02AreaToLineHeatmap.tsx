import React, { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceArea,
  ReferenceLine,
  LabelList,
} from 'recharts'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId, fmtDec } from '../../utils/format'

const monthlyTop6 = rawData.bulanan_per_jenis_top6
const heatmapRows = rawData.heatmap_top8
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des*']

// Exact 5 mutually exclusive categories summing to 100% (3.903 events)
// Modeled directly after WHO-EURO Sec 3.2, Fig. 3 (hal. 11):
// Stable smaller categories on bottom -> dominant seasonal surge (Karhutla) on top
const whoStackedMonthly = monthlyTop6.map((m) => {
  const lainnya15 = m.gempaBumi + m.tanahLongsor + m.lainnya
  const totalCheck = m.karhutla + m.banjir + m.putingBeliung + m.kebakaran + lainnya15
  return {
    bulan: m.bulan,
    axisLabel: m.partial ? 'Des*' : m.shortLabel,
    partial: m.partial,
    karhutla: m.karhutla, // Top (#F29933 WHO Amber)
    banjir: m.banjir, // 4th (#E6007E WHO Magenta)
    putingBeliung: m.putingBeliung, // 3rd (#124E78 WHO Deep Navy)
    kebakaran: m.kebakaran, // 2nd (#8BC53F WHO Olive Green)
    lainnya15, // Bottom (#0093D5 WHO Cyan-Blue)
    total: totalCheck,
  }
})

// Focus multi-line data (optional secondary view)
const focusMonthly = monthlyTop6.map((m) => {
  const lainnya16 = m.kebakaran + m.gempaBumi + m.tanahLongsor + m.lainnya
  const isPartial = m.partial
  return {
    ...m,
    axisLabel: isPartial ? 'Des*' : m.shortLabel,
    lainnya16,
    karhutlaSolid: !isPartial ? m.karhutla : null,
    karhutlaDashed: m.bulan >= '2026-11' ? m.karhutla : null,
    banjirSolid: !isPartial ? m.banjir : null,
    banjirDashed: m.bulan >= '2026-11' ? m.banjir : null,
    putingSolid: !isPartial ? m.putingBeliung : null,
    putingDashed: m.bulan >= '2026-11' ? m.putingBeliung : null,
  }
})

// WHO Fig. 3 exact 5-color palette legend items (2-column layout like Fig. 3, hal. 11)
const FIG3_LEGEND = [
  { key: 'karhutla', label: 'Kebakaran Hutan & Lahan', count: 1693, color: '#F29933' },
  { key: 'banjir', label: 'Banjir', count: 700, color: '#E6007E' },
  { key: 'putingBeliung', label: 'Angin Puting Beliung', count: 514, color: '#124E78' },
  { key: 'kebakaran', label: 'Kebakaran', count: 264, color: '#8BC53F' },
  { key: 'lainnya15', label: 'Jenis kejadian lainnya (15 jenis)', count: 732, color: '#0093D5' },
]

// WHO Fig. 13 Heatmap diverging color scale
function getHeatColor(val: number): { bg: string; text: string } {
  if (val === 0) return { bg: '#F8FAFC', text: '#94A3B8' }
  if (val <= 15) return { bg: '#DCEEF8', text: '#1E3A5F' }
  if (val <= 35) return { bg: '#9AD0EC', text: '#0F2942' }
  if (val <= 70) return { bg: '#4CA8DC', text: '#FFFFFF' }
  if (val <= 115) return { bg: '#F5D742', text: '#3F2E00' }
  if (val <= 200) return { bg: '#F28C28', text: '#FFFFFF' }
  if (val <= 350) return { bg: '#D9381E', text: '#FFFFFF' }
  return { bg: '#7A1212', text: '#FFFFFF' }
}

export const Viz02AreaToLineHeatmap: React.FC = () => {
  const [afterView, setAfterView] = useState<'area' | 'multiline' | 'heatmap'>('area')

  const beforeContent = (
    <div className="max-w-3xl mx-auto rounded-xl border border-[#E4E5E7] bg-white p-4">
      <h4 className="text-[11px] font-black uppercase tracking-wide text-[#334155]">
        TREN KEJADIAN PER JENIS
      </h4>
      <p className="mt-0.5 text-[10px] text-[#64748b]">
        Jumlah kejadian per jenis per bulan dari 3.903 kejadian API EOC (data_krisis), mengikuti filter periode, wilayah, dan jenis.
      </p>

      <div className="mt-3 h-[196px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyTop6} margin={{ top: 6, right: 10, left: 0, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} />
            <YAxis
              domain={[0, 600]}
              ticks={[0, 150, 300, 450, 600]}
              tick={{ fontSize: 9, fill: '#64748b' }}
              width={32}
            />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            <Legend
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: 10, paddingTop: 6 }}
            />
            <Area type="monotone" dataKey="karhutla" name="Kebakaran Hutan dan Lahan" stackId="jenis" stroke="#16B3AC" fill="#16B3AC" fillOpacity={0.85} />
            <Area type="monotone" dataKey="banjir" name="Banjir" stackId="jenis" stroke="#3899FE" fill="#3899FE" fillOpacity={0.85} />
            <Area type="monotone" dataKey="putingBeliung" name="Angin Puting Beliung" stackId="jenis" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.85} />
            <Area type="monotone" dataKey="kebakaran" name="Kebakaran" stackId="jenis" stroke="#DC2626" fill="#DC2626" fillOpacity={0.85} />
            <Area type="monotone" dataKey="gempaBumi" name="Gempa Bumi" stackId="jenis" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.85} />
            <Area type="monotone" dataKey="tanahLongsor" name="Tanah Longsor" stackId="jenis" stroke="#0F766E" fill="#0F766E" fillOpacity={0.85} />
            <Area type="monotone" dataKey="lainnya" name="Lainnya" stackId="jenis" stroke="#64748B" fill="#64748B" fillOpacity={0.85} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title={
        afterView === 'area'
          ? 'Kejadian bencana menurut jenis di Indonesia, Jan–Des 2026*: total memuncak 578 pada Agustus didorong lonjakan Karhutla (78%)'
          : 'Pola musiman jelas di Indonesia 2026*: Banjir mendominasi musim hujan, Karhutla melonjak di Jul–Okt (puncak 451 di Agu)'
      }
      subtitle={
        afterView === 'area'
          ? 'Stacked Area Chart berstandar WHO-EURO Sec 3.2 (Fig. 3, hal. 11): 5 kategori saling melengkapi yang menjumlah tepat ke total tanpa garis total tambahan, segmen linear jujur, palet resmi Fig. 3, serta legenda 2 kolom rapi.'
          : afterView === 'multiline'
            ? 'Alternatif Multi-Line Fokus (Sec 3.1, hal. 10) untuk membandingkan tren masing-masing jenis dari garis dasar nol.'
            : 'Alternatif Matriks Heatmap (Sec 3.12 · Fig. 13, hal. 20) untuk memvisualisasikan seluruh 8 jenis utama + Lainnya sepanjang 12 bulan tanpa spaghetti plot.'
      }
      yUnit={afterView !== 'heatmap' ? 'Jumlah kejadian per bulan' : undefined}
      controls={
        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setAfterView('area')}
            className={`rounded-md px-2.5 py-1 transition ${
              afterView === 'area'
                ? 'bg-[#0093D5] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stacked Area (Fig. 3 · Hal. 11)
          </button>
          <button
            type="button"
            onClick={() => setAfterView('multiline')}
            className={`rounded-md px-2.5 py-1 transition ${
              afterView === 'multiline'
                ? 'bg-[#0093D5] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Multi-Line (Sec 3.1)
          </button>
          <button
            type="button"
            onClick={() => setAfterView('heatmap')}
            className={`rounded-md px-2.5 py-1 transition ${
              afterView === 'heatmap'
                ? 'bg-[#0093D5] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Heatmap (Fig. 13)
          </button>
        </div>
      }
      footnote="*Desember 2026 merupakan bulan berjalan (1–18 Desember, 18 hari; total sementara 155 kejadian), ditandai garis pemisah vertikal agar penurunan di Desember tidak disalahartikan sebagai penurunan tren bulanan penuh. Seluruh 5 lapisan menjumlah tepat ke total bulanan (N = 3.903)."
      source="API EOC Pusat Krisis Kesehatan, Kementerian Kesehatan RI (1 Jan–18 Des 2026, N = 3.903 kejadian)"
    >
      {afterView === 'area' ? (
        /* ================= PRIMARY: EXACT WHO-EURO SEC 3.2 FIG. 3 STACKED AREA CHART ================= */
        <div>
          <div className="h-[295px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={whoStackedMonthly} margin={{ top: 28, right: 20, left: 4, bottom: 8 }}>
                {/* Horizontal thin gray gridlines ONLY (exact Fig. 3 style) */}
                <CartesianGrid vertical={false} stroke="#B8C2CC" strokeWidth={0.9} />
                <XAxis
                  dataKey="axisLabel"
                  axisLine={{ stroke: '#334155', strokeWidth: 1.4 }}
                  tickLine={{ stroke: '#334155', strokeWidth: 1.1 }}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  domain={[0, 600]}
                  ticks={[0, 200, 400, 600]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  width={36}
                />
                <Tooltip
                  formatter={(v: number, name: string) => [`${fmtId(v)} kejadian`, name]}
                  labelFormatter={(lbl) => `${lbl} 2026`}
                  contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#cbd5e1' }}
                />

                {/* Subtle divider noting partial December 2026* */}
                <ReferenceLine
                  x="Nov"
                  stroke="#64748B"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
                <ReferenceArea
                  x1="Nov"
                  x2="Des*"
                  fill="#F1F5F9"
                  fillOpacity={0.45}
                  label={{
                    value: 'Des* (18 hr)',
                    position: 'insideTopRight',
                    fill: '#64748B',
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                />

                {/* 5 Clean Linear Stacked Areas in exact WHO-EURO Fig. 3 palette (bottom to top) */}
                <Area
                  type="linear"
                  dataKey="lainnya15"
                  name="Jenis kejadian lainnya (15 jenis)"
                  stackId="who"
                  stroke="none"
                  fill="#0093D5"
                  fillOpacity={0.92}
                  isAnimationActive={false}
                />
                <Area
                  type="linear"
                  dataKey="kebakaran"
                  name="Kebakaran"
                  stackId="who"
                  stroke="none"
                  fill="#8BC53F"
                  fillOpacity={0.94}
                  isAnimationActive={false}
                />
                <Area
                  type="linear"
                  dataKey="putingBeliung"
                  name="Angin Puting Beliung"
                  stackId="who"
                  stroke="none"
                  fill="#124E78"
                  fillOpacity={0.92}
                  isAnimationActive={false}
                />
                <Area
                  type="linear"
                  dataKey="banjir"
                  name="Banjir"
                  stackId="who"
                  stroke="none"
                  fill="#E6007E"
                  fillOpacity={0.9}
                  isAnimationActive={false}
                />
                <Area
                  type="linear"
                  dataKey="karhutla"
                  name="Kebakaran Hutan & Lahan"
                  stackId="who"
                  stroke="none"
                  fill="#F29933"
                  fillOpacity={0.92}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey="total"
                    content={(props: { x?: number | string; y?: number | string; index?: number }) => {
                      if (props.index !== 7) return null
                      return (
                        <text
                          x={Number(props.x)}
                          y={Number(props.y) - 13}
                          textAnchor="middle"
                          fontSize={11}
                          fontWeight={700}
                          fill="#92400E"
                        >
                          Puncak: 578 (Karhutla 451)
                        </text>
                      )
                    }}
                  />
                </Area>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Exact WHO-EURO Fig. 3 Two-Column Legend with Solid Rectangular Swatches (no box/border) */}
          <div className="mt-3 mx-auto max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2 px-4 text-[11.5px] text-[#334155]">
            {FIG3_LEGEND.map((item) => (
              <div key={item.key} className="flex items-center gap-2.5">
                <span
                  className="inline-block h-3 w-7 shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">
                  <strong className="font-semibold text-slate-800">{item.label}</strong>{' '}
                  <span className="text-[#5A6577] tabular-nums">
                    ({fmtId(item.count)} · {fmtDec((item.count / 3903) * 100)}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : afterView === 'multiline' ? (
        /* Secondary Alternative: Focused Multi-Line (Sec 3.1) */
        <div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={focusMonthly} margin={{ top: 22, right: 24, left: 4, bottom: 8 }}>
                <ReferenceArea
                  x1="Jul"
                  x2="Okt"
                  fill="#FEF3C7"
                  fillOpacity={0.45}
                  label={{
                    value: 'Musim Kemarau (Jul–Okt)',
                    position: 'insideTop',
                    fill: '#92400E',
                    fontSize: 10.5,
                    fontWeight: 600,
                    dy: 4,
                  }}
                />
                <ReferenceLine x="Nov" stroke="#94A3B8" strokeDasharray="3 3" />
                <ReferenceArea
                  x1="Nov"
                  x2="Des*"
                  fill="#F1F5F9"
                  fillOpacity={0.65}
                  label={{
                    value: 'Des* parsial (18 hr)',
                    position: 'insideTopRight',
                    fill: '#64748B',
                    fontSize: 10,
                  }}
                />
                <CartesianGrid vertical={false} stroke="#CBD5E1" strokeWidth={0.8} />
                <XAxis
                  dataKey="axisLabel"
                  axisLine={{ stroke: '#334155', strokeWidth: 1.2 }}
                  tickLine={{ stroke: '#334155', strokeWidth: 1 }}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  domain={[0, 600]}
                  ticks={[0, 150, 300, 450, 600]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  width={36}
                />
                <Tooltip
                  formatter={(v: number, name: string) => [`${fmtId(v)} kejadian`, name]}
                  contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#cbd5e1' }}
                />
                <Line type="linear" dataKey="lainnya16" name="16 jenis lainnya (gabungan)" stroke="#CBD5E1" strokeWidth={1.6} dot={false} isAnimationActive={false} />
                <Line type="linear" dataKey="putingSolid" name="Angin Puting Beliung (514)" stroke="#124E78" strokeWidth={2.2} dot={{ r: 3, fill: '#124E78' }} isAnimationActive={false} />
                <Line type="linear" dataKey="putingDashed" name="Angin Puting Beliung (Des*)" stroke="#124E78" strokeWidth={2.2} strokeDasharray="4 4" dot={false} legendType="none" isAnimationActive={false} />
                <Line type="linear" dataKey="banjirSolid" name="Banjir (700)" stroke="#0093D5" strokeWidth={2.4} dot={{ r: 3.2, fill: '#0093D5' }} isAnimationActive={false}>
                  <LabelList
                    dataKey="banjirSolid"
                    content={(props: { x?: number | string; y?: number | string; index?: number; value?: number | string }) => {
                      if (props.index !== 0 && props.index !== 10) return null
                      return (
                        <text x={Number(props.x)} y={Number(props.y) - 9} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0077B6">
                          {props.value}
                        </text>
                      )
                    }}
                  />
                </Line>
                <Line type="linear" dataKey="banjirDashed" name="Banjir (Des*)" stroke="#0093D5" strokeWidth={2.4} strokeDasharray="4 4" dot={false} legendType="none" isAnimationActive={false} />
                <Line type="linear" dataKey="karhutlaSolid" name="Kebakaran Hutan & Lahan (1.693)" stroke="#F29933" strokeWidth={2.8} dot={{ r: 3.5, fill: '#F29933', stroke: '#fff', strokeWidth: 1 }} isAnimationActive={false}>
                  <LabelList
                    dataKey="karhutlaSolid"
                    content={(props: { x?: number | string; y?: number | string; index?: number; value?: number | string }) => {
                      if (props.index !== 7) return null
                      return (
                        <text x={Number(props.x)} y={Number(props.y) - 10} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="#B45309">
                          Puncak: 451
                        </text>
                      )
                    }}
                  />
                </Line>
                <Line type="linear" dataKey="karhutlaDashed" name="Karhutla (Des*)" stroke="#F29933" strokeWidth={2.8} strokeDasharray="4 4" dot={false} legendType="none" isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-[11.5px] text-[#334155]">
            <span className="inline-flex items-center gap-2"><span className="h-[3px] w-5 rounded bg-[#F29933]" /><strong>Karhutla</strong> (1.693 · 43,4%)</span>
            <span className="inline-flex items-center gap-2"><span className="h-[3px] w-5 rounded bg-[#0093D5]" /><strong>Banjir</strong> (700 · 17,9%)</span>
            <span className="inline-flex items-center gap-2"><span className="h-[3px] w-5 rounded bg-[#124E78]" /><strong>Angin Puting Beliung</strong> (514 · 13,2%)</span>
            <span className="inline-flex items-center gap-2 text-slate-500"><span className="h-[2px] w-5 rounded bg-[#CBD5E1]" />16 jenis lainnya gabungan (996 · 25,5%)</span>
          </div>
        </div>
      ) : (
        /* WHO-EURO Fig. 13 Heatmap */
        <div className="overflow-x-auto">
          <div className="mb-2 text-[11.5px] font-medium text-[#5A6577]">
            Jumlah kejadian per jenis per bulan (sel gelap = konsentrasi kejadian tertinggi)
          </div>
          <table className="w-full min-w-[640px] border-separate border-spacing-[3px] text-[11px]">
            <thead>
              <tr>
                <th className="w-40 text-right pr-3 pb-1.5 font-semibold text-[#5A6577]">Jenis Kejadian</th>
                {MONTHS.map((m) => (
                  <th key={m} className={`pb-1.5 text-center font-semibold ${m === 'Des*' ? 'text-slate-400 italic' : 'text-[#475569]'}`}>{m}</th>
                ))}
                <th className="pl-2 pb-1.5 text-right font-bold text-[#124E78]">Total</th>
              </tr>
            </thead>
            <tbody>
              {heatmapRows.map((row) => (
                <tr key={row.jenis}>
                  <td className="pr-3 text-right font-medium text-[#334155] whitespace-nowrap">{row.shortName}</td>
                  {row.months.map((val, idx) => {
                    const c = getHeatColor(val)
                    return (
                      <td
                        key={idx}
                        title={`${row.jenis} — ${MONTHS[idx]} 2026: ${fmtId(val)} kejadian`}
                        className="h-8 rounded-[4px] text-center font-semibold tabular-nums transition hover:ring-2 hover:ring-[#124E78]"
                        style={{ backgroundColor: c.bg, color: c.text }}
                      >
                        {val}
                      </td>
                    )
                  })}
                  <td className="pl-2 text-right font-bold tabular-nums text-[#124E78]">{fmtId(row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[10.5px] text-[#5A6577]">
            <span className="font-medium">Skala kejadian/bulan:</span>
            {[
              { label: '0', bg: '#F8FAFC' },
              { label: '1–15', bg: '#DCEEF8' },
              { label: '16–35', bg: '#9AD0EC' },
              { label: '36–70', bg: '#4CA8DC' },
              { label: '71–115', bg: '#F5D742' },
              { label: '116–200', bg: '#F28C28' },
              { label: '201–350', bg: '#D9381E' },
              { label: '>350', bg: '#7A1212' },
            ].map((b) => (
              <span key={b.label} className="inline-flex items-center gap-1">
                <span className="inline-block h-3.5 w-6 rounded-[2px] border border-slate-200" style={{ backgroundColor: b.bg }} />
                <span>{b.label}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-area-chart"
      number="02"
      title="Stacked Area Chart — Tren Bulanan Kejadian per Jenis"
      subtitle="Grafik area bertumpuk di bagian kanan tengah (Rekap Ringkas) yang menampilkan kontribusi bulanan tiap jenis kejadian terhadap total nasional 2026."
      chartShift="7-Layer Monotone Area → WHO Fig. 3 Stacked Area (5 Kategori Linear)"
      whoPages="Hal. 11, 20, 24–29, 33"
      whoRefs={[
        'Sec 3.2 · Fig. 3 (hal. 11)',
        'Sec 3.1 (hal. 10)',
        'Sec 3.12 · Fig. 13 (hal. 20)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.2 (hal. 28–29)',
        'Sec 6 (hal. 33)',
      ]}
      evidenceImg="/evidence/before-bottom.png"
      evidenceCaption="Tampilan asli kanan atas screenshot bagian bawah: Stacked Area Chart 7 seri (TREN KEJADIAN PER JENIS)."
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 3.2 · Fig. 3 (hal. 11) — Terlalu Banyak Lapisan & Urutan Tumpukan Tidak Stabil',
          detail:
            'Menumpuk 7 kategori dengan Karhutla yang berfluktuasi tajam (5 → 451) diletakkan di paling bawah, sehingga 6 lapisan di atasnya ikut terombang-ambing dan sulit dibaca.',
        },
        {
          rule: 'Sec 3.2 (hal. 11) & Sec 5.2 (hal. 28–29) — Kurva Monotone & 7 Warna Bertabrakan',
          detail:
            'Spline monotone melengkungkan data bulanan diskret secara artifisial; 7 warna memuat 2 teal hampir identik (#16B3AC & #0F766E) dan kontras merah-hijau, ditambah grid vertikal putus-putus.',
        },
        {
          rule: 'Sec 4.7 (hal. 26) — Bulan Parsial Desember Tidak Dianotasi',
          detail:
            'Penurunan tajam pada Des 2026 (baru 18 hari) tampak seolah total kejadian anjlok drastis karena tidak diberi penanda batas bulan berjalan.',
        },
        {
          rule: 'Sec 4.1 (hal. 24), Sec 4.3 (hal. 25) & Sec 4.5 (hal. 26) — Jargon Database & Tanpa Satuan',
          detail:
            'Subjudul mengekspos nama tabel teknis "(data_krisis)", tanpa satuan sumbu Y, font sumbu 9px terlalu kecil, legenda 1 baris sempit, dan tanpa sitasi sumber resmi.',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 3.2 · Fig. 3 (hal. 11) — Stacked Area Linear 5 Kategori + Urutan Stabil',
          detail:
            'Mengikuti persis Fig. 3 (hal. 11): 5 kategori terstruktur yang menjumlah tepat ke total tanpa garis total redundan, segmen linear tajam (tanpa monotone), kategori stabil di bawah & lonjakan Karhutla di puncak.',
        },
        {
          rule: 'Sec 3.2 · Fig. 3 (hal. 11) & Sec 6 (hal. 33) — Palet Resmi Fig. 3 & Legenda 2 Kolom',
          detail:
            'Menerapkan 5 warna terpadu WHO-EURO Fig. 3 (#0093D5, #8BC53F, #124E78, #E6007E, #F29933) tanpa stroke border berlebih, garis grid horizontal tipis saja, serta legenda 2 kolom berpetak lebar di bawah sumbu X.',
        },
        {
          rule: 'Sec 4.1, 4.3, 4.5–4.7 (hal. 24–26) — Judul Pesan, Unit Horizontal & Penanda Des*',
          detail:
            'Menambahkan judul takeaway + wilayah/periode, satuan horizontal "Jumlah kejadian per bulan" di puncak sumbu Y, anotasi puncak 578 (Agu), penanda Des* parsial (18 hr), dan sumber resmi.',
        },
        {
          rule: 'Sec 3.1 (hal. 10) & Sec 3.12 · Fig. 13 (hal. 20) — Opsi Eksplorasi Multi-Line & Heatmap',
          detail:
            'Tetap menyediakan tab alternatif Multi-Line Fokus dan Heatmap 9×12 bila pembaca ingin membandingkan tren masing-masing jenis secara terpisah.',
        },
      ]}
    />
  )
}
