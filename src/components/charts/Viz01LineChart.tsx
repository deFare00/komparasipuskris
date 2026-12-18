import React, { useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  LabelList,
} from 'recharts'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId, fmtDec } from '../../utils/format'

const trend5y = rawData.nasional.tren_5_tahun_terpantau.map((item, idx) => {
  const krisis = rawData.nasional.tren_5_tahun_krisis[idx].jumlah
  const tidakKrisis = item.jumlah - krisis
  const pctKrisis = (krisis / item.jumlah) * 100
  const baseTotal = rawData.nasional.tren_5_tahun_terpantau[0].jumlah
  const baseKrisis = rawData.nasional.tren_5_tahun_krisis[0].jumlah
  return {
    tahun: String(item.tahun),
    tahunLabel: item.tahun === 2026 ? '2026*' : String(item.tahun),
    total: item.jumlah,
    krisis,
    tidakKrisis,
    pctKrisis: Number(pctKrisis.toFixed(1)),
    idxTotal: Number(((item.jumlah / baseTotal) * 100).toFixed(1)),
    idxKrisis: Number(((krisis / baseKrisis) * 100).toFixed(1)),
    // Split series for solid 2022-2025 vs dashed 2025-2026*
    totalSolid: item.tahun <= 2025 ? item.jumlah : null,
    totalDashed: item.tahun >= 2025 ? item.jumlah : null,
    krisisSolid: item.tahun <= 2025 ? krisis : null,
    krisisDashed: item.tahun >= 2025 ? krisis : null,
    idxTotalSolid: item.tahun <= 2025 ? Number(((item.jumlah / baseTotal) * 100).toFixed(1)) : null,
    idxTotalDashed: item.tahun >= 2025 ? Number(((item.jumlah / baseTotal) * 100).toFixed(1)) : null,
    idxKrisisSolid: item.tahun <= 2025 ? Number(((krisis / baseKrisis) * 100).toFixed(1)) : null,
    idxKrisisDashed: item.tahun >= 2025 ? Number(((krisis / baseKrisis) * 100).toFixed(1)) : null,
  }
})

export const Viz01LineChart: React.FC = () => {
  const [afterMode, setAfterMode] = useState<'split' | 'indexed'>('split')

  const beforeContent = (
    <div className="max-w-2xl mx-auto rounded-xl border border-[#E4E5E7] bg-white p-5">
      <div className="text-[10px] font-bold uppercase tracking-wider text-[#16B3AC]">
        PANTAUAN BENCANA
      </div>
      <h4 className="mt-0.5 text-[14px] font-extrabold uppercase tracking-tight text-[#0f172a]">
        TREN 5 TAHUN KEJADIAN BERDAMPAK KRISIS DAN TIDAK
      </h4>
      <p className="mt-1 text-[11px] text-[#64748b]">
        Perbandingan tahunan kejadian berdampak krisis kesehatan dan tidak berdampak krisis (tanpa kurva meninggal), dihitung langsung dari API EOC.
      </p>

      <div className="mt-4 h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend5y} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="tahun" tick={{ fontSize: 10, fill: '#64748b' }} />
            <YAxis
              domain={[0, 4000]}
              ticks={[0, 1000, 2000, 3000, 4000]}
              tickFormatter={(v) => fmtId(v)}
              tick={{ fontSize: 10, fill: '#64748b' }}
              width={46}
            />
            <Tooltip
              formatter={(value: number, name: string) => [fmtId(value), name]}
              contentStyle={{ fontSize: 11, borderRadius: 8 }}
            />
            <Legend
              verticalAlign="bottom"
              wrapperStyle={{ fontSize: 10, paddingTop: 8 }}
            />
            <Line
              type="monotone"
              dataKey="tidakKrisis"
              name="Tidak berdampak krisis"
              stroke="#047D78"
              strokeWidth={2.2}
              dot={{ r: 3, fill: '#fff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="krisis"
              name="Berdampak krisis"
              stroke="#d97706"
              strokeWidth={2.2}
              dot={{ r: 3, fill: '#fff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="total"
              name="Total terpantau"
              stroke="#64748b"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-[10px] text-[#64748b]">
        Tahun 2026 masih berjalan (data API EOC sampai 2026-12-18). Angka nasional.
      </p>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title="Kejadian terpantau di Indonesia naik 42%, namun yang berdampak krisis kesehatan turun tajam 77% (2022–2026*)"
      subtitle={
        afterMode === 'split'
          ? 'Dua panel terpisah dengan skala Y proporsional agar penurunan tajam kejadian krisis (418 → 95) tidak terkompresi oleh total terpantau (2.739 → 3.903).'
          : 'Pendekatan indeks berbasis tahun awal (2022 = 100) sesuai Fig. 21 WHO-EURO Sec 5.4 untuk membandingkan laju perubahan dua seri berskala berbeda tanpa dua sumbu Y.'
      }
      controls={
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setAfterMode('split')}
            className={`rounded-md px-2.5 py-1 transition ${
              afterMode === 'split'
                ? 'bg-[#0093D5] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Panel Terpisah (Sec 5.4)
          </button>
          <button
            type="button"
            onClick={() => setAfterMode('indexed')}
            className={`rounded-md px-2.5 py-1 transition ${
              afterMode === 'indexed'
                ? 'bg-[#0093D5] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Indeks 2022 = 100 (Fig. 21)
          </button>
        </div>
      }
      footnote="*Tahun 2026 merupakan data berjalan (1 Januari–18 Desember 2026), ditandai garis putus-putus dan titik terbuka. Proporsi kejadian berdampak krisis terhadap total terpantau menyusut konsisten dari 15,3% (2022) menjadi 2,4% (2026*)."
      source="API EOC Pusat Krisis Kesehatan, Kementerian Kesehatan RI (diakses 18 Desember 2026)"
    >
      {afterMode === 'split' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Panel A: Total Terpantau */}
          <div className="rounded-lg border border-slate-100 bg-white p-3">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-[13px] font-bold text-[#124E78]">
                A. Total Kejadian Terpantau
              </div>
              <span className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0093D5]">
                +42,5% (2022–2026*)
              </span>
            </div>
            <div className="mt-2 mb-1 text-[11px] font-medium text-[#5A6577]">
              Jumlah kejadian
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend5y} margin={{ top: 20, right: 26, left: 4, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="#CBD5E1" strokeWidth={0.8} />
                  <XAxis
                    dataKey="tahunLabel"
                    axisLine={{ stroke: '#334155', strokeWidth: 1.2 }}
                    tickLine={{ stroke: '#334155', strokeWidth: 1 }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    padding={{ left: 16, right: 16 }}
                  />
                  <YAxis
                    domain={[2000, 4500]}
                    ticks={[2000, 2500, 3000, 3500, 4000, 4500]}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => fmtId(v)}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    width={46}
                  />
                  <Tooltip
                    formatter={(value: number) => [`${fmtId(value)} kejadian`, 'Total terpantau']}
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#cbd5e1' }}
                  />
                  <Line
                    type="linear"
                    dataKey="totalSolid"
                    stroke="#0093D5"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0093D5', stroke: '#fff', strokeWidth: 1.5 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="totalSolid"
                      position="top"
                      offset={9}
                      formatter={(v: number) => (v ? fmtId(v) : '')}
                      style={{ fontSize: 11, fontWeight: 700, fill: '#124E78' }}
                    />
                  </Line>
                  <Line
                    type="linear"
                    dataKey="totalDashed"
                    stroke="#0093D5"
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                    dot={(props: { cx?: number; cy?: number; payload?: { tahun: string } }) => {
                      if (props.payload?.tahun !== '2026' || props.cx == null || props.cy == null) {
                        return <g key={`empty-${props.payload?.tahun}`} />
                      }
                      return (
                        <circle
                          key="dot-2026"
                          cx={props.cx}
                          cy={props.cy}
                          r={4.5}
                          fill="#ffffff"
                          stroke="#0093D5"
                          strokeWidth={2.5}
                        />
                      )
                    }}
                    connectNulls={false}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="totalDashed"
                      position="top"
                      offset={9}
                      formatter={(v: number, entry?: unknown) => {
                        void entry
                        return v === 3903 ? `${fmtId(v)}*` : ''
                      }}
                      style={{ fontSize: 11, fontWeight: 700, fill: '#0093D5' }}
                    />
                  </Line>
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-1 text-[10.5px] text-[#5A6577]">
              Skala Y dimulai dari 2.000 (diperbolehkan untuk Line Chart pada WHO-EURO Sec 5.3 agar kemiringan mendekati sudut 45°). Tanpa legenda karena hanya 1 seri (Sec 4.4).
            </p>
          </div>

          {/* Panel B: Kejadian Berdampak Krisis */}
          <div className="rounded-lg border border-slate-100 bg-white p-3">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-[13px] font-bold text-[#124E78]">
                B. Kejadian Berdampak Krisis Kesehatan
              </div>
              <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-[#B45309]">
                -77,3% (porsi 15,3% → 2,4%)
              </span>
            </div>
            <div className="mt-2 mb-1 text-[11px] font-medium text-[#5A6577]">
              Jumlah kejadian krisis (% dari total)
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend5y} margin={{ top: 20, right: 26, left: 4, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="#CBD5E1" strokeWidth={0.8} />
                  <XAxis
                    dataKey="tahunLabel"
                    axisLine={{ stroke: '#334155', strokeWidth: 1.2 }}
                    tickLine={{ stroke: '#334155', strokeWidth: 1 }}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    padding={{ left: 16, right: 16 }}
                  />
                  <YAxis
                    domain={[0, 500]}
                    ticks={[0, 100, 200, 300, 400, 500]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    width={36}
                  />
                  <Tooltip
                    formatter={(value: number, _n: string, props: { payload?: { pctKrisis: number } }) => [
                      `${fmtId(value)} kejadian (${fmtDec(props.payload?.pctKrisis ?? 0)}%)`,
                      'Berdampak krisis',
                    ]}
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#cbd5e1' }}
                  />
                  <Line
                    type="linear"
                    dataKey="krisisSolid"
                    stroke="#D97706"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#D97706', stroke: '#fff', strokeWidth: 1.5 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="krisisSolid"
                      position="top"
                      offset={9}
                      content={(props: { x?: number | string; y?: number | string; value?: number | string; index?: number }) => {
                        if (props.value == null || props.index == null) return null
                        const row = trend5y[props.index]
                        const x = Number(props.x)
                        const y = Number(props.y)
                        return (
                          <text x={x + (props.index === 2 ? 6 : 0)} y={y - 13} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#92400E">
                            {`${fmtId(row.krisis)} (${fmtDec(row.pctKrisis)}%)`}
                          </text>
                        )
                      }}
                    />
                  </Line>
                  <Line
                    type="linear"
                    dataKey="krisisDashed"
                    stroke="#D97706"
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                    dot={(props: { cx?: number; cy?: number; payload?: { tahun: string } }) => {
                      if (props.payload?.tahun !== '2026' || props.cx == null || props.cy == null) {
                        return <g key={`empty-k-${props.payload?.tahun}`} />
                      }
                      return (
                        <circle
                          key="dot-k-2026"
                          cx={props.cx}
                          cy={props.cy}
                          r={4.5}
                          fill="#ffffff"
                          stroke="#D97706"
                          strokeWidth={2.5}
                        />
                      )
                    }}
                    connectNulls={false}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="krisisDashed"
                      content={(props: { x?: number | string; y?: number | string; index?: number }) => {
                        if (props.index !== 4) return null
                        const row = trend5y[4]
                        const x = Number(props.x)
                        const y = Number(props.y)
                        return (
                          <text x={x} y={y - 10} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#B45309">
                            {`${fmtId(row.krisis)}* (${fmtDec(row.pctKrisis)}%)`}
                          </text>
                        )
                      }}
                    />
                  </Line>
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-1 text-[10.5px] text-[#5A6577]">
              Penurunan konsisten 4 tahun berturut-turut kini terlihat jelas tanpa terdistorsi skala ribuan.
            </p>
          </div>
        </div>
      ) : (
        /* Indexed View matching WHO-EURO Fig. 21 */
        <div>
          <div className="mb-1 text-[11.5px] font-medium text-[#5A6577]">
            Indeks (2022 = 100)
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend5y} margin={{ top: 18, right: 145, left: 6, bottom: 8 }}>
                <CartesianGrid vertical={false} stroke="#CBD5E1" strokeWidth={0.8} />
                <ReferenceLine
                  y={100}
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Basis 2022 = 100',
                    position: 'insideTopRight',
                    fill: '#64748B',
                    fontSize: 10.5,
                  }}
                />
                <XAxis
                  dataKey="tahunLabel"
                  axisLine={{ stroke: '#334155', strokeWidth: 1.2 }}
                  tickLine={{ stroke: '#334155', strokeWidth: 1 }}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  padding={{ left: 16, right: 16 }}
                />
                <YAxis
                  domain={[0, 160]}
                  ticks={[0, 40, 80, 100, 120, 160]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  width={38}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [`Indeks ${fmtDec(value)}`, name]}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Line
                  type="linear"
                  dataKey="idxTotalSolid"
                  name="Total terpantau"
                  stroke="#0093D5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0093D5', stroke: '#fff', strokeWidth: 1.5 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
                <Line
                  type="linear"
                  dataKey="idxTotalDashed"
                  name="Total terpantau (2026*)"
                  stroke="#0093D5"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={(props: { cx?: number; cy?: number; payload?: { tahun: string } }) => {
                    if (props.payload?.tahun !== '2026' || props.cx == null || props.cy == null) {
                      return <g key={`idx-t-${props.payload?.tahun}`} />
                    }
                    return (
                      <circle
                        key="idx-t-2026"
                        cx={props.cx}
                        cy={props.cy}
                        r={4.5}
                        fill="#ffffff"
                        stroke="#0093D5"
                        strokeWidth={2.5}
                      />
                    )
                  }}
                  connectNulls={false}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey="idxTotalDashed"
                    content={(props: { x?: number | string; y?: number | string; index?: number }) => {
                      if (props.index !== 4) return null
                      return (
                        <text x={Number(props.x) + 10} y={Number(props.y) + 4} fontSize={11.5} fontWeight={700} fill="#0093D5">
                          Total terpantau (142,5*)
                        </text>
                      )
                    }}
                  />
                </Line>
                <Line
                  type="linear"
                  dataKey="idxKrisisSolid"
                  name="Berdampak krisis"
                  stroke="#D6286C"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#D6286C', stroke: '#fff', strokeWidth: 1.5 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
                <Line
                  type="linear"
                  dataKey="idxKrisisDashed"
                  name="Berdampak krisis (2026*)"
                  stroke="#D6286C"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={(props: { cx?: number; cy?: number; payload?: { tahun: string } }) => {
                    if (props.payload?.tahun !== '2026' || props.cx == null || props.cy == null) {
                      return <g key={`idx-k-${props.payload?.tahun}`} />
                    }
                    return (
                      <circle
                        key="idx-k-2026"
                        cx={props.cx}
                        cy={props.cy}
                        r={4.5}
                        fill="#ffffff"
                        stroke="#D6286C"
                        strokeWidth={2.5}
                      />
                    )
                  }}
                  connectNulls={false}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey="idxKrisisDashed"
                    content={(props: { x?: number | string; y?: number | string; index?: number }) => {
                      if (props.index !== 4) return null
                      return (
                        <text x={Number(props.x) + 10} y={Number(props.y) + 4} fontSize={11.5} fontWeight={700} fill="#D6286C">
                          Berdampak krisis (22,7*)
                        </text>
                      )
                    }}
                  />
                </Line>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-line-chart"
      number="01"
      title="Line Chart — Tren 5 Tahun Kejadian Berdampak Krisis & Tidak"
      subtitle="Grafik garis di bagian kanan bawah halaman ringkasan yang membandingkan tren tahunan kejadian terpantau dan kejadian berdampak krisis (2022–2026)."
      chartShift="Multi-Line Terkompresi → Split Line + Indeks 2022=100"
      whoPages="Hal. 10, 24–31, 33"
      whoRefs={[
        'Sec 3.1 (hal. 10)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.1 (hal. 27–28)',
        'Sec 5.3 (hal. 29–30)',
        'Sec 5.4 · Fig. 21 (hal. 31)',
        'Sec 6 (hal. 33)',
      ]}
      evidenceImg="/evidence/before-bottom.png"
      evidenceCaption="Tampilan asli bagian bawah halaman /dashboard/ringkasan (panel kanan bawah: Tren 5 Tahun Kejadian Berdampak Krisis dan Tidak)."
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 5.1 (hal. 27–28) & Sec 5.3 (hal. 29–30) — Hidden Picture & Skala Y',
          detail:
            'Kurva "Berdampak krisis" (418 → 95, turun -77%) tergepeng di dekat garis nol karena berbagi skala 0–4.000 dengan total terpantau, sementara garis "Total" dan "Tidak krisis" hampir bertumpuk di 2026.',
        },
        {
          rule: 'Sec 4.1 (hal. 24–25) — Judul & Subjudul',
          detail:
            'Judul hanya label generik tanpa pesan utama; subjudul memuat catatan teknis internal "(tanpa kurva meninggal)" yang membingungkan pembaca publik.',
        },
        {
          rule: 'Sec 4.3 (hal. 25) & Sec 4.5–4.6 (hal. 26) — Unit Sumbu Y & Sumber/Creator',
          detail:
            'Tidak ada label satuan pada sumbu Y ("Jumlah kejadian") dan hanya menyebut "API EOC" tanpa nama instansi/sumber publikasi lengkap.',
        },
        {
          rule: 'Sec 5.2 (hal. 28–29) & Sec 4.7 (hal. 26) — Chartjunk & Anotasi',
          detail:
            'Grid vertikal putus-putus menambah noise, kurva monotone melengkungkan 5 titik tahunan diskret, tanpa direct label dan tanpa pembedaan visual pada garis untuk tahun 2026 yang masih berjalan.',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 5.1 (hal. 27–28) & Sec 5.4 · Fig. 21 (hal. 31) — Split Panels / Indeks',
          detail:
            'Memisahkan tren "Total Terpantau" dan "Berdampak Krisis" ke dua panel sejajar (plus opsi Indeks 2022=100 ala Fig. 21, hal. 31) agar kedua pola terbaca jelas tanpa dual Y-axis.',
        },
        {
          rule: 'Sec 4.1 (hal. 24) & Sec 4.3 (hal. 25) — Takeaway Title & Unit Horizontal',
          detail:
            'Judul langsung menyampaikan insight (+42% terpantau vs -77% krisis, Indonesia 2022–2026*); satuan "Jumlah kejadian" diletakkan horizontal pada puncak sumbu Y.',
        },
        {
          rule: 'Sec 4.4 (hal. 25) & Sec 5.2 (hal. 28–29) — Hapus Legenda Redundan & Chartjunk',
          detail:
            'Menghilangkan legenda pada grafik 1 seri, menghapus garis grid vertikal, mengganti kurva monotone dengan segmen linear jujur, dan menambahkan label nilai + % langsung di titik data.',
        },
        {
          rule: 'Sec 4.7 & Sec 4.5–4.6 (hal. 26) & Sec 6 (hal. 33) — Penanda 2026* & Sitasi Utuh',
          detail:
            'Segmen 2025→2026* digambar putus-putus dengan titik terbuka sebagai tanda data berjalan (s.d. 18 Des 2026), disertai blok catatan dan sumber resmi Kemenkes RI.',
        },
      ]}
    />
  )
}
