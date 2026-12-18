import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  LabelList,
} from 'recharts'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId } from '../../utils/format'

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

const monthlyData = rawData.bulanan_2026.map((m, idx) => ({
  bulan: m.bulan,
  beforeLabel: `${MONTH_SHORT[idx]} 2026`,
  shortLabel: idx === 11 ? 'Des*' : MONTH_SHORT[idx],
  kejadian: m.kejadian,
  krisis: m.krisis,
  meninggal: m.meninggal,
  isPeak: m.bulan === '2026-08',
  isPartial: m.bulan === '2026-12',
}))

const avgJanNov = Math.round(
  monthlyData.slice(0, 11).reduce((s, r) => s + r.kejadian, 0) / 11
) // 341

export const Viz07MonthlyColumn: React.FC = () => {
  const beforeContent = (
    <div className="max-w-md mx-auto rounded-xl border border-[#E4E5E7] bg-white p-4">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        ANALISA WILAYAH · PANEL KIRI PETA
      </div>
      <h4 className="mt-1 text-[11px] font-black uppercase tracking-wide text-slate-700">
        TREN BULANAN
      </h4>
      <div className="mt-2 h-[155px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} margin={{ top: 8, right: 6, left: -10, bottom: 0 }} barSize={10}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="beforeLabel"
              ticks={['Jan 2026', 'Apr 2026', 'Jul 2026', 'Sep 2026', 'Des 2026']}
              tick={{ fontSize: 8.5, fill: '#64748b' }}
            />
            {/* Exact live bug captured in screenshot steps/161/media_0.png: skips 450! */}
            <YAxis
              domain={[0, 600]}
              ticks={[0, 150, 300, 600]}
              tick={{ fontSize: 8.5, fill: '#64748b' }}
              width={36}
            />
            <Tooltip
              formatter={(v: number) => [fmtId(v), 'Kejadian']}
              contentStyle={{ fontSize: 11, borderRadius: 8 }}
            />
            <Bar dataKey="kejadian" fill="#0F766E" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-1.5 text-[10px] text-rose-600 font-medium">
        Perhatikan sumbu Y di screenshot asli: tick melompat tidak seragam 0 → 150 → 300 → 600 (melewati 450!).
      </div>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title="Kejadian bulanan di Indonesia melonjak di atas rata-rata pada Jul–Nov 2026, memuncak 578 kejadian di Agustus"
      subtitle="Column Chart ordinal berstandar WHO-EURO (Fig. 5 & Fig. 18): interval sumbu Y seragam, sorotan satu warna pada bulan puncak (Agustus), garis rata-rata Jan–Nov, serta penanda parsial Des*."
      yUnit="Jumlah kejadian"
      footnote={`*Desember 2026 baru mencakup 18 hari (1–18 Des, 155 kejadian; setara proyeksi ±267 kejadian sebulan penuh). Garis putus-putus menunjukkan rata-rata 11 bulan penuh Jan–Nov 2026 (${avgJanNov} kejadian/bulan).`}
      source="API EOC Pusat Krisis Kesehatan, Kementerian Kesehatan RI (1 Jan–18 Des 2026, N = 3.903)"
    >
      <div className="h-[268px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} margin={{ top: 28, right: 20, left: 4, bottom: 8 }} barCategoryGap="24%">
            <CartesianGrid vertical={false} stroke="#CBD5E1" strokeWidth={0.8} />
            <XAxis
              dataKey="shortLabel"
              axisLine={{ stroke: '#334155', strokeWidth: 1.2 }}
              tickLine={{ stroke: '#334155', strokeWidth: 1 }}
              tick={{ fontSize: 11, fill: '#334155' }}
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
              formatter={(v: number, _n: string, props: { payload?: { krisis: number; meninggal: number; isPartial: boolean } }) => [
                `${fmtId(v)} kejadian${props.payload?.isPartial ? ' (s.d. 18 Des)' : ''} · ${props.payload?.krisis ?? 0} krisis · ${props.payload?.meninggal ?? 0} meninggal`,
                'Rekap Bulanan',
              ]}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#cbd5e1' }}
            />
            <ReferenceLine
              y={avgJanNov}
              stroke="#64748B"
              strokeDasharray="4 4"
              strokeWidth={1.2}
              label={{
                value: `Rata-rata Jan–Nov: ${avgJanNov}/bln`,
                position: 'insideBottomLeft',
                fill: '#475569',
                fontSize: 10.5,
                fontWeight: 600,
                dx: 56,
                dy: -4,
              }}
            />
            <Bar dataKey="kejadian" isAnimationActive={false}>
              {monthlyData.map((m) => (
                <Cell
                  key={m.bulan}
                  fill={m.isPeak ? '#124E78' : m.isPartial ? '#CBD5E1' : '#0093D5'}
                  stroke={m.isPartial ? '#64748B' : 'none'}
                  strokeDasharray={m.isPartial ? '3 2' : undefined}
                  strokeWidth={m.isPartial ? 1.2 : 0}
                />
              ))}
              <LabelList
                dataKey="kejadian"
                position="top"
                offset={6}
                formatter={(v: number) => fmtId(v)}
                style={{ fontSize: 10.5, fontWeight: 700, fill: '#124E78' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Compact color meaning strip */}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-5 text-[11px] text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 bg-[#124E78]" /> Puncak bulanan (Agustus: 578)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 bg-[#0093D5]" /> Bulan penuh lainnya
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 bg-[#CBD5E1] border border-dashed border-[#64748B]" /> Desember* parsial (18 hari)
        </span>
      </div>
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-monthly-column"
      number="07"
      title="Column Chart Bulanan — Tren Bulanan (Panel Analisa Wilayah)"
      subtitle="Grafik kolom bulanan yang muncul saat membuka drawer kiri 'Analisa Wilayah' di samping peta spasial."
      chartShift="Non-Uniform Y-Ticks Column → WHO Fig. 5 & Fig. 18 Highlighted Column"
      whoPages="Hal. 8, 12, 24–30, 33"
      whoRefs={[
        'Sec 2.2.2 (hal. 8)',
        'Sec 3.4 · Fig. 5 (hal. 12)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.2 · Fig. 18 (hal. 28–29)',
        'Sec 5.3 (hal. 29–30)',
      ]}
      evidenceImg="/evidence/before-map-drawers.png"
      evidenceCaption="Tampilan asli saat drawer kiri 'Analisa Wilayah' dibuka: perhatikan sumbu Y 'TREN BULANAN' melompat 0, 150, 300, 600!"
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 5.3 (hal. 29–30) — Interval Sumbu Y Tidak Seragam (Distorsi Skala)',
          detail:
            'Tick sumbu Y pada tampilan asli adalah 0, 150, 300, 600 (melewati 450!) dan jarak antar label bulan di sumbu X tidak merata (Jan, Apr, Jul, Sep, Des).',
        },
        {
          rule: 'Sec 4.1 (hal. 24) & Sec 4.3 (hal. 25) — Judul Generik & Tanpa Unit Sumbu Y',
          detail:
            'Hanya berjudul "TREN BULANAN" tanpa periode/wilayah, tanpa satuan "Jumlah kejadian", dan tanpa sumber data.',
        },
        {
          rule: 'Sec 4.7 (hal. 26) — Tanpa Nilai Langsung & Tanpa Penanda Bulan Parsial',
          detail:
            'Batang Desember tampak anjlok ekstrem tanpa keterangan bahwa baru 18 hari berjalan; tidak ada angka di puncak kolom maupun garis rata-rata pembanding.',
        },
        {
          rule: 'Sec 5.2 · Fig. 18 (hal. 28–29) — Batang Terlalu Kurus & Tanpa Fokus Pesan',
          detail:
            'Semua 12 batang berwarna sama tanpa menyoroti puncak Agustus (578) sebagaimana dicontohkan WHO-EURO Fig. 18 kanan (hal. 29).',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 3.4 · Fig. 5 (hal. 12) & Sec 5.3 (hal. 29–30) — Skala Y Seragam & 12 Bulan Rapi',
          detail:
            'Interval Y konsisten 0, 200, 400, 600 dengan label seluruh 12 bulan (Jan–Des*) horizontal rapi tanpa tumpang tindih.',
        },
        {
          rule: 'Sec 5.2 · Fig. 18 (hal. 28–29) — Sorotan Satu Kolom Puncak',
          detail:
            'Menyoroti puncak Agustus (578) dengan biru tua #124E78 sementara bulan lain biru primer #0093D5 — tepat mengikuti prinsip sorotan bersih WHO-EURO Fig. 18 (hal. 29).',
        },
        {
          rule: 'Sec 4.7 (hal. 26) — Garis Rata-Rata & Penanda Des* Parsial',
          detail:
            'Menambahkan garis referensi rata-rata Jan–Nov (341/bln) serta membedakan batang Des* (155, garis tepi putus-putus) lengkap dengan proyeksi bulanan di catatan.',
        },
        {
          rule: 'Sec 4.1, 4.3, 4.5–4.6 (hal. 24–26) — Informasi Pendukung Lengkap',
          detail:
            'Judul menyampaikan temuan utama, satuan "Jumlah kejadian" horizontal pada puncak sumbu Y, nilai tepat di puncak setiap kolom, dan sitasi resmi.',
        },
      ]}
    />
  )
}
