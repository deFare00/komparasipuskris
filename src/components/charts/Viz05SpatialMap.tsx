import React, { useMemo, useState } from 'react'
import { geoMercator, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, Geometry } from 'geojson'
import idTopoRaw from '@highcharts/map-collection/countries/id/id-all.topo.json'
import rawData from '../../data/puskrisData.json'
import { ComparisonSection } from '../ComparisonSection'
import { WhoChartFrame } from '../WhoChartFrame'
import { fmtId, fmtDec } from '../../utils/format'

type MapMetric = 'kejadian_2026' | 'meninggal_2026' | 'pengungsi_2026' | 'krisis_2026'

interface ProvRow {
  code: string
  nama: string
  kejadian_2026: number
  krisis_2026: number
  meninggal_2026: number
  pengungsi_2026: number
  terdampak_2026: number
  korban_2026: number
  faskes_rusak_2026: number
}

// Map Highcharts hc-key (34 polygon base) -> BPS 2-digit province codes (all 38 provinces mapped!)
const HC_TO_BPS: Record<string, { label: string; codes: string[] }> = {
  'id-ac': { label: 'Aceh', codes: ['11'] },
  'id-su': { label: 'Sumatera Utara', codes: ['12'] },
  'id-sb': { label: 'Sumatera Barat', codes: ['13'] },
  'id-ri': { label: 'Riau', codes: ['14'] },
  'id-ja': { label: 'Jambi', codes: ['15'] },
  'id-sl': { label: 'Sumatera Selatan', codes: ['16'] },
  'id-be': { label: 'Bengkulu', codes: ['17'] },
  'id-1024': { label: 'Lampung', codes: ['18'] },
  'id-bb': { label: 'Kep. Bangka Belitung', codes: ['19'] },
  'id-kr': { label: 'Kepulauan Riau', codes: ['21'] },
  'id-jk': { label: 'DKI Jakarta', codes: ['31'] },
  'id-jr': { label: 'Jawa Barat', codes: ['32'] },
  'id-jt': { label: 'Jawa Tengah', codes: ['33'] },
  'id-yo': { label: 'DI Yogyakarta', codes: ['34'] },
  'id-ji': { label: 'Jawa Timur', codes: ['35'] },
  'id-bt': { label: 'Banten', codes: ['36'] },
  'id-ba': { label: 'Bali', codes: ['51'] },
  'id-nb': { label: 'Nusa Tenggara Barat', codes: ['52'] },
  'id-nt': { label: 'Nusa Tenggara Timur', codes: ['53'] },
  'id-kb': { label: 'Kalimantan Barat', codes: ['61'] },
  'id-kt': { label: 'Kalimantan Tengah', codes: ['62'] },
  'id-ks': { label: 'Kalimantan Selatan', codes: ['63'] },
  'id-ki': { label: 'Kalimantan Timur', codes: ['64'] },
  'id-ku': { label: 'Kalimantan Utara', codes: ['65'] },
  'id-sw': { label: 'Sulawesi Utara', codes: ['71'] },
  'id-st': { label: 'Sulawesi Tengah', codes: ['72'] },
  'id-se': { label: 'Sulawesi Selatan', codes: ['73'] },
  'id-sg': { label: 'Sulawesi Tenggara', codes: ['74'] },
  'id-go': { label: 'Gorontalo', codes: ['75'] },
  'id-sr': { label: 'Sulawesi Barat', codes: ['76'] },
  'id-ma': { label: 'Maluku', codes: ['81'] },
  'id-la': { label: 'Maluku Utara', codes: ['82'] },
  'id-ib': { label: 'Papua Barat & Papua Barat Daya (2 Prov)', codes: ['92', '96'] },
  'id-pa': { label: 'Wilayah Papua Induk + 3 DOB (4 Prov)', codes: ['91', '93', '94', '95'] },
}

const provList = rawData.provinsi_2026 as ProvRow[]
const provByCode = new Map(provList.map((p) => [p.code, p]))

// Authentic WHO-EURO Fig. 14 sequential blue scale
const WHO_BLUES = ['#F1F5F9', '#DCEEF5', '#9AD0EC', '#4CA8DC', '#1C7BB7', '#0C4C8A']

interface MetricInfo {
  key: MapMetric
  label: string
  unit: string
  total: number
  breaks: [number, number, number, number] // 5 positive classes + 0 class
  legendLabels: string[]
  title: string
  subtitle: string
  callout: string
}

const MAP_METRICS: Record<MapMetric, MetricInfo> = {
  kejadian_2026: {
    key: 'kejadian_2026',
    label: 'Jumlah Kejadian',
    unit: 'kejadian',
    total: 3903,
    breaks: [25, 75, 150, 300],
    legendLabels: ['0 (Tidak ada)', '1 – 25', '26 – 75', '76 – 150', '151 – 300', '> 300'],
    title: 'Frekuensi kejadian 2026* terkonsentrasi di Jawa Timur (499), Sumatera Selatan (436), dan Jawa Tengah (398)',
    subtitle: 'Peta koroplet tematik 38 provinsi Indonesia berstandar WHO-EURO (Fig. 14): bebas klaster bertumpuk, fokus wilayah Indonesia, dilengkapi legenda kelas interval & peringkat Top 6.',
    callout: '5 provinsi teratas (Jatim, Sumsel, Jateng, Jabar, Kalsel) menyumbang 49,0% (1.912) dari seluruh kejadian nasional.',
  },
  meninggal_2026: {
    key: 'meninggal_2026',
    label: 'Korban Meninggal',
    unit: 'jiwa meninggal',
    total: 496,
    breaks: [5, 15, 50, 100],
    legendLabels: ['0 (Tidak ada)', '1 – 5', '6 – 15', '16 – 50', '51 – 100', '> 100'],
    title: 'Fatalitas 2026* terkonsentrasi ekstrem di Nusa Tenggara Timur (152 jiwa / 30,6% nasional) dan Jawa Barat (106 jiwa)',
    subtitle: 'Mengubah fokus peta ke korban meninggal langsung mengungkap outlier NTT (hanya 66 kejadian, tetapi 152 korban jiwa & 25 faskes rusak) yang sebelumnya tertutup gelembung klaster.',
    callout: 'Outlier kritis: NTT (152), Jabar (106), dan Kalsel (82) menyumbang 68,5% dari 496 kematian nasional 2026*.',
  },
  pengungsi_2026: {
    key: 'pengungsi_2026',
    label: 'Pengungsi',
    unit: 'jiwa pengungsi',
    total: 287561,
    breaks: [500, 3000, 15000, 50000],
    legendLabels: ['0 (Tidak ada)', '1 – 500', '501 – 3.000', '3.001 – 15.000', '15.001 – 50.000', '> 50.000'],
    title: 'Lebih dari separuh pengungsi nasional 2026* berada di Nusa Tenggara Timur (165.965 jiwa / 57,7%)',
    subtitle: 'Distribusi spasial pengungsi menunjukkan konsentrasi ekstrem di Indonesia Timur (NTT) diikuti Jawa Barat (28.050) dan Jawa Tengah (19.669).',
    callout: 'NTT mencatat 165.965 pengungsi (57,7% nasional) — hampir 6× lebih besar dibanding provinsi peringkat kedua (Jawa Barat: 28.050).',
  },
  krisis_2026: {
    key: 'krisis_2026',
    label: 'Kejadian Krisis',
    unit: 'kejadian krisis',
    total: 95,
    breaks: [1, 3, 6, 10],
    legendLabels: ['0 (Tidak ada)', '1', '2 – 3', '4 – 6', '7 – 10', '> 10'],
    title: 'Kejadian berdampak krisis kesehatan 2026* (N = 95) terbanyak di Jawa Tengah (15), NTT (8), dan Sulawesi Utara (8)',
    subtitle: 'Berbeda dengan peta total kejadian (didominasi Karhutla di Sumsel/Jatim), kejadian yang benar-benar memicu krisis kesehatan tersebar kuat di Jateng, NTT, Sulut, Jabar, dan Aceh.',
    callout: 'Jawa Tengah (15 krisis), NTT (8), Sulawesi Utara (8), Jawa Barat (7), dan Aceh (7) mencakup 47,4% kejadian krisis nasional.',
  },
}

function getColorForVal(val: number, breaks: [number, number, number, number]): string {
  if (val <= 0) return WHO_BLUES[0]
  if (val <= breaks[0]) return WHO_BLUES[1]
  if (val <= breaks[1]) return WHO_BLUES[2]
  if (val <= breaks[2]) return WHO_BLUES[3]
  if (val <= breaks[3]) return WHO_BLUES[4]
  return WHO_BLUES[5]
}

// Cluttered mock cluster bubbles for the faithful Before replica (matching live screenshot)
const BEFORE_CLUSTERS = [
  { lon: 96.8, lat: 4.5, count: 115, r: 16 },
  { lon: 99.1, lat: 2.2, count: 99, r: 14 },
  { lon: 100.3, lat: -0.9, count: 51, r: 13 },
  { lon: 103.9, lat: -3.2, count: 288, r: 18 },
  { lon: 104.2, lat: -3.9, count: 130, r: 16 },
  { lon: 107.6, lat: -6.9, count: 418, r: 20 },
  { lon: 110.2, lat: -7.2, count: 430, r: 20 },
  { lon: 112.7, lat: -7.6, count: 410, r: 20 },
  { lon: 115.6, lat: -8.5, count: 91, r: 15 },
  { lon: 111.3, lat: 0.2, count: 72, r: 14 },
  { lon: 114.6, lat: -2.8, count: 264, r: 18 },
  { lon: 116.5, lat: 0.5, count: 78, r: 14 },
  { lon: 119.9, lat: -3.5, count: 182, r: 17 },
  { lon: 119.5, lat: -5.2, count: 70, r: 14 },
  { lon: 127.6, lat: 0.8, count: 53, r: 13 },
  { lon: 123.5, lat: -9.8, count: 34, r: 12 },
]

const BEFORE_NOISE_ICONS = [
  { lon: 104.1, lat: 4.1, bg: '#111827', sym: '☠' },
  { lon: 106.2, lat: 4.5, bg: '#16a34a', sym: '🔥' },
  { lon: 95.8, lat: 2.2, bg: '#ec4899', sym: '🏥' },
  { lon: 102.5, lat: -5.1, bg: '#ec4899', sym: '🏥' },
  { lon: 124.2, lat: -2.2, bg: '#dc2626', sym: '🌊' },
  { lon: 128.4, lat: -7.2, bg: '#ec4899', sym: '🏥' },
  { lon: 135.2, lat: -5.2, bg: '#16a34a', sym: '🔥' },
  { lon: 115.0, lat: 5.5, bg: '#f59e0b', sym: '⚠' },
  { lon: 121.0, lat: 1.5, bg: '#dc2626', sym: '🔥' },
]

export const Viz05SpatialMap: React.FC = () => {
  const [metric, setMetric] = useState<MapMetric>('kejadian_2026')
  const [beforePill, setBeforePill] = useState<'Kejadian' | 'Korban' | 'Pengungsi'>('Kejadian')
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const width = 760
  const height = 320

  const { features, pathGen, projection } = useMemo(() => {
    const topo = idTopoRaw as unknown as Topology<{ default: GeometryCollection }>
    const fc = feature(topo, topo.objects.default) as unknown as FeatureCollection<
      Geometry,
      { 'hc-key'?: string; name?: string }
    >
    const validFeatures = fc.features.filter(
      (f) => f.properties && f.properties['hc-key'] && HC_TO_BPS[f.properties['hc-key']]
    )
    const cleanFc: FeatureCollection = { type: 'FeatureCollection', features: validFeatures }
    const proj = geoMercator().fitExtent(
      [
        [14, 14],
        [width - 14, height - 14],
      ],
      cleanFc
    )
    return {
      features: validFeatures,
      pathGen: geoPath().projection(proj),
      projection: proj,
    }
  }, [])

  const meta = MAP_METRICS[metric]

  // Aggregate values per hc-key polygon
  const polyStats = useMemo(() => {
    const map = new Map<
      string,
      {
        label: string
        value: number
        provs: ProvRow[]
      }
    >()
    Object.entries(HC_TO_BPS).forEach(([hcKey, info]) => {
      const provs = info.codes
        .map((c) => provByCode.get(c))
        .filter((p): p is ProvRow => Boolean(p))
      const value = provs.reduce((s, p) => s + p[metric], 0)
      map.set(hcKey, { label: info.label, value, provs })
    })
    return map
  }, [metric])

  const hoveredInfo = hoveredKey ? polyStats.get(hoveredKey) : null
  const top6Provs = useMemo(
    () => [...provList].sort((a, b) => b[metric] - a[metric]).slice(0, 6),
    [metric]
  )
  const maxTop6 = top6Provs[0]?.[metric] || 1

  const beforeContent = (
    <div className="rounded-xl border border-[#E4E5E7] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#16B3AC]">
            PETA SPASIAL
          </div>
          <h4 className="mt-0.5 text-[14px] font-extrabold uppercase tracking-tight text-[#0f172a]">
            SEBARAN KEJADIAN, KORBAN, LAYANAN 119, DAN KAPASITAS RESPONS
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['Kejadian', 'Korban', 'Pengungsi'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setBeforePill(p)}
                className={`rounded-md px-2 py-0.5 font-semibold ${
                  beforePill === p ? 'bg-white text-[#16B3AC] shadow-xs' : 'text-slate-500'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-600">
            Kejadian terpantau ▾
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">
            Tahun 2026
          </span>
        </div>
      </div>

      {/* Faithful Recreation of Cluttered Multi-Layer Map (Ocean + Foreign Labels + Oversized Clusters + Neon/Skull Icons + NO Legend!) */}
      <div className="relative mt-3 overflow-hidden rounded-lg border border-slate-200 bg-[#AAD3DF]">
        {/* Foreign OSM map label noise simulation */}
        <div className="pointer-events-none absolute inset-0 text-[9px] font-medium text-slate-600/70 select-none">
          <span className="absolute left-[18%] top-[5%]">Kuala Terengganu</span>
          <span className="absolute left-[14%] top-[15%]">Ipoh · Kuala Lumpur</span>
          <span className="absolute left-[22%] top-[28%]">Singapura</span>
          <span className="absolute left-[46%] top-[6%]">Brunei · Sabah · Sandakan</span>
          <span className="absolute left-[63%] top-[4%]">Zamboanga · Davao City</span>
          <span className="absolute left-[78%] top-[8%]">Belau · Micronesia</span>
          <span className="absolute left-[84%] top-[72%]">Papua New Guinea</span>
          <span className="absolute left-[60%] top-[84%]">Timor-Leste</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="relative z-10 w-full h-auto max-h-[340px]">
          {/* Base teal choropleth (obscured under clusters) */}
          {features.map((f) => {
            const hcKey = f.properties?.['hc-key'] as string
            const st = polyStats.get(hcKey)
            const v = st?.value ?? 0
            const tealScale =
              v > 300 ? '#062F2D' : v > 150 ? '#0D6B67' : v > 75 ? '#16B3AC' : v > 25 ? '#80DCD8' : '#E1FBFA'
            return (
              <path
                key={hcKey}
                d={pathGen(f) || ''}
                fill={tealScale}
                fillOpacity={0.78}
                stroke="#ffffff"
                strokeWidth={0.6}
              />
            )
          })}

          {/* Giant dark-teal overlapping cluster circles */}
          {BEFORE_CLUSTERS.map((c, idx) => {
            const pt = projection([c.lon, c.lat])
            if (!pt) return null
            return (
              <g key={idx}>
                <circle
                  cx={pt[0]}
                  cy={pt[1]}
                  r={c.r}
                  fill="#00705a"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <text
                  x={pt[0]}
                  y={pt[1] + 3.5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={10}
                  fontWeight={800}
                >
                  {c.count}
                </text>
              </g>
            )
          })}

          {/* Garish multicolored raster-like icons including skull over sea */}
          {BEFORE_NOISE_ICONS.map((ic, idx) => {
            const pt = projection([ic.lon, ic.lat])
            if (!pt) return null
            return (
              <g key={idx} transform={`translate(${pt[0] - 9}, ${pt[1] - 9})`}>
                <rect width={18} height={18} rx={4} fill={ic.bg} stroke="#fff" strokeWidth={1.5} />
                <text x={9} y={13} textAnchor="middle" fontSize={10} fill="#fff">
                  {ic.sym}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Missing Legend Callout Badge */}
        <div className="absolute bottom-2 left-2 z-20 rounded bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-rose-700 border border-rose-200 shadow-xs">
          ⚠ Legenda koroplet tidak tampil (hanya teks &ldquo;Kasus&rdquo; tanpa interval kelas)
        </div>
      </div>
    </div>
  )

  const afterContent = (
    <WhoChartFrame
      title={meta.title}
      subtitle={meta.subtitle}
      controls={
        <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
          {(
            [
              ['kejadian_2026', 'Kejadian'],
              ['meninggal_2026', 'Meninggal'],
              ['pengungsi_2026', 'Pengungsi'],
              ['krisis_2026', 'Krisis'],
            ] as [MapMetric, string][]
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
      }
      annotationBanner={
        <div className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-[#F0F9FF] px-3 py-1.5 text-[11.5px] text-[#124E78]">
          <span className="h-2 w-2 rounded-full bg-[#0093D5]" />
          <span>{meta.callout}</span>
        </div>
      }
      footnote="Arahkan kursor ke provinsi mana pun untuk detail lengkap. Peta dasar TopoJSON 34 poligon menggabungkan provinsi DOB Papua secara spasial (rincian seluruh 38 provinsi tersedia pada tooltip & peringkat). Disandingkan dengan Bar Chart Top 6 agar provinsi kecil berbeban tinggi (Jawa/NTT) tidak kalah luas visual."
      source="API EOC Pusat Krisis Kesehatan, Kemenkes RI (1 Jan–18 Des 2026, 38 provinsi)"
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_290px] items-start">
        {/* Clean WHO-EURO Fig. 14 Choropleth Map */}
        <div className="relative rounded-xl border border-slate-200/80 bg-[#FAFCFE] overflow-hidden">
          <div className="relative p-2">
            {/* Interactive Hover Readout (Top Right — clear open ocean above Maluku/Papua) */}
            <div className="sm:absolute sm:right-3 sm:top-3 z-20 mb-2 sm:mb-0 min-w-[205px] rounded-lg border border-slate-200/90 bg-white/95 px-3 py-2 text-[11px] shadow-xs">
              {hoveredInfo ? (
                <div>
                  <div className="font-bold text-[#124E78]">{hoveredInfo.label}</div>
                  <div className="mt-0.5 text-[12px] font-extrabold text-[#0093D5] tabular-nums">
                    {fmtId(hoveredInfo.value)} {meta.unit}{' '}
                    <span className="text-[10.5px] font-normal text-slate-500">
                      ({fmtDec((hoveredInfo.value / meta.total) * 100)}%)
                    </span>
                  </div>
                  {hoveredInfo.provs.length === 1 ? (
                    <div className="mt-1 flex flex-wrap gap-x-2.5 text-[10px] text-slate-500">
                      <span>Kejadian: {fmtId(hoveredInfo.provs[0].kejadian_2026)}</span>
                      <span>Krisis: {fmtId(hoveredInfo.provs[0].krisis_2026)}</span>
                      <span>Meninggal: {fmtId(hoveredInfo.provs[0].meninggal_2026)}</span>
                    </div>
                  ) : (
                    <div className="mt-1 space-y-0.5 text-[10px] text-slate-500">
                      {hoveredInfo.provs.map((p) => (
                        <div key={p.code} className="flex justify-between gap-2">
                          <span>{p.nama}</span>
                          <span className="font-semibold tabular-nums">{fmtId(p[metric])}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-slate-500">
                  <div className="font-semibold text-[#124E78]">Nasional (38 Provinsi)</div>
                  <div className="tabular-nums font-bold text-slate-800">
                    Total: {fmtId(meta.total)} {meta.unit}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Arahkan kursor ke provinsi di peta
                  </div>
                </div>
              )}
            </div>

            {/* Vector SVG Map — 100% unobstructed from Sabang to Merauke */}
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto"
              role="img"
              aria-label={`Peta koroplet ${meta.label} per provinsi Indonesia 2026`}
            >
              {features.map((f) => {
                const hcKey = f.properties?.['hc-key'] as string
                const st = polyStats.get(hcKey)
                const val = st?.value ?? 0
                const fill = getColorForVal(val, meta.breaks)
                const isHovered = hoveredKey === hcKey
                return (
                  <path
                    key={hcKey}
                    d={pathGen(f) || ''}
                    fill={fill}
                    stroke={isHovered ? '#124E78' : '#FFFFFF'}
                    strokeWidth={isHovered ? 1.8 : 0.75}
                    className="cursor-pointer transition-colors duration-150"
                    onMouseEnter={() => setHoveredKey(hcKey)}
                    onMouseLeave={() => setHoveredKey(null)}
                  />
                )
              })}
            </svg>
          </div>

          {/* Explicit WHO Fig. 14 Class-Interval Legend Bar below SVG (never obscures Sumatra!) */}
          <div className="border-t border-slate-200/80 bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-[#124E78]">
              Legenda {meta.label} ({meta.unit}):
            </span>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10.5px] text-[#475569]">
              {WHO_BLUES.map((color, idx) => (
                <div key={color} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-3 w-4 rounded-[2px] border border-slate-300/80 shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="tabular-nums">{meta.legendLabels[idx]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Paired Top 6 Provinces Horizontal Bar Chart */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <div className="text-[12px] font-bold text-[#124E78]">
            6 Provinsi Tertinggi ({meta.label})
          </div>
          <p className="text-[10.5px] text-[#5A6577] mt-0.5">
            Melengkapi peta agar perbandingan besar antar provinsi tetap presisi.
          </p>

          <div className="mt-3 space-y-2.5">
            {top6Provs.map((p, i) => {
              const v = p[metric]
              const pct = (v / meta.total) * 100
              const w = (v / maxTop6) * 100
              return (
                <div key={p.code} className="text-[11.5px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`truncate ${
                        i === 0 ? 'font-bold text-[#124E78]' : 'font-medium text-[#334155]'
                      }`}
                    >
                      {i + 1}. {p.nama}
                    </span>
                    <span className="shrink-0 tabular-nums font-bold text-[#124E78]">
                      {fmtId(v)}{' '}
                      <span className="font-normal text-[10.5px] text-[#5A6577]">
                        ({fmtDec(pct)}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full bg-slate-100">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${w}%`,
                        backgroundColor: i === 0 ? '#124E78' : '#0093D5',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-3 border-t border-slate-100 pt-2 text-[10.5px] text-[#5A6577]">
            Cakupan Top 6:{' '}
            <strong className="text-[#124E78]">
              {fmtDec((top6Provs.reduce((s, p) => s + p[metric], 0) / meta.total) * 100)}%
            </strong>{' '}
            dari total nasional ({fmtId(meta.total)}).
          </div>
        </div>
      </div>
    </WhoChartFrame>
  )

  return (
    <ComparisonSection
      id="viz-spatial-map"
      number="05"
      title="Peta Spasial Tematik — Sebaran Kejadian & Dampak per Provinsi"
      subtitle="Peta interaktif OpenLayers di bagian tengah dashboard yang memetakan sebaran spasial nasional 38 provinsi."
      chartShift="Cluttered Multi-Layer GIS → Clean WHO Fig. 14 Choropleth + Top 6"
      whoPages="Hal. 6, 21–23, 24–29, 33"
      whoRefs={[
        'Sec 1.2.4 (hal. 6)',
        'Sec 3.13 · Fig. 14 (hal. 21–23)',
        'Sec 4.1–4.7 (hal. 24–26)',
        'Sec 5.1–5.2 (hal. 27–29)',
        'Sec 6 (hal. 33)',
      ]}
      evidenceImg="/evidence/before-map.png"
      evidenceCaption="Tampilan asli Peta Spasial /dashboard/ringkasan: klaster hijau besar + ikon warna-warni/tengkorak + tanpa legenda."
      beforeContent={beforeContent}
      afterContent={afterContent}
      violations={[
        {
          rule: 'Sec 3.13 (hal. 21–23) & Sec 5.2 (hal. 28–29) — Overplotting Ekstrem / Visual Chaos',
          detail:
            'Menumpuk koroplet + gelembung klaster raksasa (#00705a) + 12+ ikon raster warna-warni (termasuk ikon tengkorak hitam di laut!) sehingga batas dan gradasi koroplet provinsi tertutup total.',
        },
        {
          rule: 'Sec 3.13 · Fig. 14 (hal. 21) & Sec 4.4 (hal. 25) — Legenda Koroplet Hilang',
          detail:
            'Panel pengaturan menyebut "legenda kiri bawah", tetapi di kanvas peta TIDAK ADA legenda kelas interval warna sama sekali — pembaca tidak bisa menerjemahkan arti gradasi warna wilayah.',
        },
        {
          rule: 'Sec 5.2 (hal. 28–29) — Noise Peta Dasar Negara Asing',
          detail:
            'Peta raster OSM zoom-5 menampilkan nama kota India, Malaysia, Thailand, Filipina, Mikronesia, dan PNG yang memakan ~50% area peta serta menurunkan data-ink ratio.',
        },
        {
          rule: 'Sec 4.1 (hal. 24) & Sec 5.1 (hal. 27) — Judul Tidak Sesuai Isi & Outlier Tersembunyi',
          detail:
            'Judul menjanjikan "Layanan 119 dan Kapasitas Respons" yang absen di tampilan publik; tumpukan klaster menyembunyikan outlier fatalitas NTT (30,6% kematian & 57,7% pengungsi nasional).',
        },
      ]}
      improvements={[
        {
          rule: 'Sec 3.13 · Fig. 14 (hal. 21–22) — Koroplet Tematik Bersih & Fokus Indonesia',
          detail:
            'Menghilangkan basemap negara asing, gelembung klaster, dan ikon dekoratif; hanya menampilkan poligon wilayah Indonesia dengan skala biru sekuensial 5 kelas + kelas 0 (palet resmi Fig. 14, hal. 21).',
        },
        {
          rule: 'Sec 4.4 (hal. 25) — Legenda Kelas Interval Eksplisit',
          detail:
            'Menempatkan bilah legenda kelas interval angka eksplisit tepat di dasar kanvas peta tanpa menutupi pulau mana pun, otomatis menyesuaikan metrik aktif.',
        },
        {
          rule: 'Sec 5.1 (hal. 27–28) — Sinkronisasi Peta + Bar Chart Top 6 Provinsi',
          detail:
            'Menyandingkan peta dengan Horizontal Bar Chart Top 6 agar ketimpangan luas geografis (Kalimantan/Papua vs Jawa/NTT) tidak membiaskan pembacaan besaran angka.',
        },
        {
          rule: 'Sec 4.1 (hal. 24) & Sec 4.7 (hal. 26) — Switcher Metrik Jujur & Sorotan Outlier NTT',
          detail:
            'Judul langsung menyatakan temuan sesuai metrik aktif (Kejadian, Meninggal, Pengungsi, Krisis) sehingga beban berat di NTT segera tertangkap pengambil keputusan.',
        },
      ]}
    />
  )
}
