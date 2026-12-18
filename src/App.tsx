import React, { useState } from 'react'
import {
  BookOpen,
  ExternalLink,
  Layers,
  BarChart3,
  BarChart2,
  Map as MapIcon,
  TrendingUp,
  Activity,
  LayoutGrid,
  AlignLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import rawData from './data/puskrisData.json'
import { WhoGuideModal } from './components/WhoGuideModal'
import { Viz01LineChart } from './components/charts/Viz01LineChart'
import { Viz02AreaToLineHeatmap } from './components/charts/Viz02AreaToLineHeatmap'
import { Viz03ColumnChart } from './components/charts/Viz03ColumnChart'
import { Viz04BarChart } from './components/charts/Viz04BarChart'
import { Viz05SpatialMap } from './components/charts/Viz05SpatialMap'
import { Viz06KpiSparklines } from './components/charts/Viz06KpiSparklines'
import { Viz07MonthlyColumn } from './components/charts/Viz07MonthlyColumn'
import { fmtId } from './utils/format'

type FilterId =
  | 'all'
  | 'viz-line-chart'
  | 'viz-area-chart'
  | 'viz-column-chart'
  | 'viz-bar-chart'
  | 'viz-spatial-map'
  | 'viz-kpi-sparklines'
  | 'viz-monthly-column'

interface NavItem {
  id: FilterId
  num?: string
  short: string
  label: string
  before: string
  after: string
  refs: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'all',
    short: 'Semua Visualisasi',
    label: 'Semua Visualisasi (7)',
    before: '',
    after: '',
    refs: '',
    icon: LayoutGrid,
  },
  {
    id: 'viz-line-chart',
    num: '01',
    short: 'Line Chart',
    label: 'Line Chart (Tren 5 Tahun)',
    before: 'Multi-line terkompresi skala 0–4.000 + jargon "(tanpa kurva meninggal)"',
    after: 'Split Line sejajar + opsi Indeks 2022=100 (Fig. 21)',
    refs: 'Sec 3.1, 4.1–4.7, 5.1, 5.3–5.4, 6 · Hal. 10, 24–31, 33',
    icon: TrendingUp,
  },
  {
    id: 'viz-area-chart',
    num: '02',
    short: 'Stacked Area Chart',
    label: 'Stacked Area Chart (Bulanan per Jenis)',
    before: 'Stacked Area 7 warna monotone + Karhutla di dasar menggoyang 6 lapis atas',
    after: 'Stacked Area WHO Fig. 3 (5 kategori linear + palet & legenda Fig. 3)',
    refs: 'Sec 3.2 · Fig. 3, 4.1–4.7, 5.2, 6 · Hal. 11, 20, 24–29, 33',
    icon: Layers,
  },
  {
    id: 'viz-column-chart',
    num: '03',
    short: 'Column 5 Tahun',
    label: 'Grouped Column (Korban 5 Thn)',
    before: 'Grouped bar double-counted + tick 350 rb + rasio tanpa satuan',
    after: 'Stacked Part-to-Whole jujur + tick bulat + rasio ber-YoY',
    refs: 'Sec 2.2.2, 3.4, 4.3, 5.1–5.2, 6 · Hal. 8, 12, 25, 27–29, 33',
    icon: BarChart3,
  },
  {
    id: 'viz-bar-chart',
    num: '04',
    short: 'Bar Jenis Kejadian',
    label: 'Horizontal Bar (Jenis Kejadian)',
    before: 'Progress track Top 8 diam-diam memotong 11 jenis (termasuk Tsunami)',
    after: 'WHO Bar Chart rata kanan + Lainnya (11) + Switcher Fatalitas',
    refs: 'Sec 2.2.1, 3.5, 3.10, 5.6 · Hal. 7–8, 13, 18, 32',
    icon: AlignLeft,
  },
  {
    id: 'viz-spatial-map',
    num: '05',
    short: 'Peta Spasial',
    label: 'Peta Spasial (38 Provinsi)',
    before: 'Koroplet + klaster raksasa + ikon tengkorak + tanpa legenda',
    after: 'Koroplet WHO Fig. 14 bersih + legenda interval + Top 6 Bar',
    refs: 'Sec 1.2.4, 3.13, 4.4, 5.1–5.2 · Hal. 6, 21–23, 25, 27–28',
    icon: MapIcon,
  },
  {
    id: 'viz-kpi-sparklines',
    num: '06',
    short: 'KPI & Sparkline',
    label: 'KPI Nasional & 7 Sparkline',
    before: 'Sumber NCC/PSC tercampur + 7 warna pelangi + catatan terpotong',
    after: 'Kartu terpisah jujur + Bullet Chart (Fig. 7) + Trendline berlabel',
    refs: 'Sec 3.1, 3.6, 4.5–4.7, 5.2, 6 · Hal. 10, 14, 26, 28, 33',
    icon: Activity,
  },
  {
    id: 'viz-monthly-column',
    num: '07',
    short: 'Column Bulanan',
    label: 'Column Bulanan (Analisa Wilayah)',
    before: 'Sumbu Y melompat 0–150–300–600 (skip 450) + tanpa label',
    after: 'Column Chart WHO Fig. 5 & 18 + sorotan puncak + rata-rata',
    refs: 'Sec 2.2.2, 3.4, 4.7, 5.2–5.3 · Hal. 8, 12, 26, 28–30',
    icon: BarChart2,
  },
]

export function App() {
  const [activeFilter, setActiveFilter] = useState<FilterId>('all')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [groupOpen, setGroupOpen] = useState(true)
  const [guideOpen, setGuideOpen] = useState(false)
  const [showMatrix, setShowMatrix] = useState(true)

  const shouldShow = (id: FilterId) => activeFilter === 'all' || activeFilter === id

  const handleSelectNav = (id: FilterId) => {
    setActiveFilter(id)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderSidebarContent = (collapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col bg-white">
      {/* Top Brand + Collapse Control (styled like Pusatkrisis sidebar) */}
      <div
        className={`border-b border-slate-200/80 ${
          collapsed ? 'flex flex-col items-center gap-2.5 px-2 py-3.5' : 'flex items-center justify-between gap-2 px-4 py-3.5'
        }`}
      >
        <div className={`flex items-center gap-2.5 min-w-0 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white shadow-xs">
            <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
              <rect x="4" y="17" width="5" height="10" rx="1.2" fill="#0093D5" />
              <rect x="13.5" y="11" width="5" height="16" rx="1.2" fill="#0093D5" />
              <rect x="23" y="5" width="5" height="22" rx="1.2" fill="#124E78" />
            </svg>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-[11px] font-extrabold uppercase tracking-wide text-slate-900">
                KOMPARASI PUSKRIS
              </div>
              <div className="truncate text-[10px] font-medium text-slate-500">
                Before &amp; After · WHO-EURO 2021
              </div>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Group */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        {!collapsed && (
          <button
            type="button"
            onClick={() => setGroupOpen((v) => !v)}
            className="mb-1.5 flex w-full items-center justify-between px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0D6B67] hover:text-[#124E78]"
          >
            <span>VISUALISASI (7)</span>
            {groupOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>
        )}

        {(collapsed || groupOpen) && (
          <nav className="space-y-1" aria-label="Navigasi visualisasi">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeFilter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  title={item.num ? `${item.num} — ${item.label}` : item.label}
                  className={`group flex w-full items-center rounded-xl transition ${
                    collapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-3 py-2 text-left'
                  } ${
                    active
                      ? 'bg-[#E1FBFA] text-[#0D6B67] font-bold'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active ? 'text-[#0D6B67]' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  {!collapsed && (
                    <span className="flex-1 truncate text-[12.5px]">
                      {item.num ? (
                        <>
                          <span className="mr-1.5 font-mono text-[11px] opacity-70">{item.num}</span>
                          {item.short}
                        </>
                      ) : (
                        item.label
                      )}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        )}
      </div>

      {/* Bottom Utility Actions (WHO Rules Modal + Live Source Link) */}
      <div className="border-t border-slate-200/80 p-2.5 space-y-1">
        <button
          type="button"
          onClick={() => {
            setGuideOpen(true)
            setMobileMenuOpen(false)
          }}
          title="Ringkasan Aturan WHO-EURO 2021"
          className={`flex w-full items-center rounded-xl text-[#124E78] hover:bg-sky-50 transition ${
            collapsed ? 'justify-center py-2.5' : 'gap-2.5 px-3 py-2 text-left'
          }`}
        >
          <BookOpen className="h-[18px] w-[18px] shrink-0 text-[#0093D5]" />
          {!collapsed && (
            <span className="truncate text-[12px] font-bold">
              Aturan WHO-EURO
            </span>
          )}
        </button>

        <a
          href="https://pusatkrisis.kemkes.go.id/dashboard/ringkasan"
          target="_blank"
          rel="noreferrer"
          title="Buka Dashboard Live pusatkrisis.kemkes.go.id"
          className={`flex w-full items-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition ${
            collapsed ? 'justify-center py-2.5' : 'gap-2.5 px-3 py-2 text-left'
          }`}
        >
          <ExternalLink className="h-[18px] w-[18px] shrink-0 text-slate-400" />
          {!collapsed && (
            <span className="truncate text-[12px] font-medium">
              Buka Web Asli
            </span>
          )}
        </a>

        {!collapsed && (
          <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[10.5px] leading-snug text-slate-500 border border-slate-100">
            <div className="font-semibold text-slate-700">
              Data live: {fmtId(rawData.meta.total_events)} kejadian
            </div>
            <div>{rawData.meta.generated_at_wib} · 38 provinsi</div>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-900 flex">
      {/* ================= DESKTOP COLLAPSIBLE SIDEBAR ================= */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen border-r border-slate-200 bg-white transition-all duration-200 z-30 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[260px]'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed, false)}
      </aside>

      {/* ================= MOBILE SLIDE-OVER SIDEBAR ================= */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[272px] max-w-[85vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* ================= MAIN CONTENT AREA (NO HERO HEADER) ================= */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Mobile-only compact menu bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700"
          >
            <Menu className="h-4 w-4 text-[#0D6B67]" />
            Menu Visualisasi
          </button>
          <span className="text-xs font-bold text-[#124E78]">
            Before &amp; After · WHO-EURO
          </span>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-7">
          {/* Compact Overview Audit Matrix when viewing All */}
          {activeFilter === 'all' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#0093D5]" />
                  <h1 className="text-sm font-extrabold text-[#124E78]">
                    Matriks Ringkas Komparasi Before &amp; After — Dashboard Pusat Krisis Kesehatan (WHO-EURO 2021)
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMatrix((v) => !v)}
                  className="text-xs font-semibold text-[#0093D5] hover:underline"
                >
                  {showMatrix ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>

              {showMatrix && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5 font-bold">Visualisasi</th>
                        <th className="px-4 py-2.5 font-bold text-rose-700">Before</th>
                        <th className="px-4 py-2.5 font-bold text-[#124E78]">After (WHO-EURO 2021)</th>
                        <th className="px-4 py-2.5 font-bold">Acuan Pedoman &amp; Halaman PDF</th>
                        <th className="px-4 py-2.5 font-bold text-right">Fokus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {NAV_ITEMS.filter((i) => i.id !== 'all').map((row) => (
                        <tr key={row.id} className="hover:bg-sky-50/40 transition">
                          <td className="px-4 py-2.5 font-bold text-slate-800 whitespace-nowrap">
                            {row.num} {row.short}
                          </td>
                          <td className="px-4 py-2.5 text-slate-600">{row.before}</td>
                          <td className="px-4 py-2.5 font-medium text-[#124E78]">{row.after}</td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            <span className="rounded bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-[#1A5C8E]">
                              {row.refs}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            <a
                              href={`#${row.id}`}
                              className="font-bold text-[#0093D5] hover:underline"
                            >
                              Lihat ↓
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* All 7 Before & After Visualizations */}
          {shouldShow('viz-line-chart') && <Viz01LineChart />}
          {shouldShow('viz-area-chart') && <Viz02AreaToLineHeatmap />}
          {shouldShow('viz-column-chart') && <Viz03ColumnChart />}
          {shouldShow('viz-bar-chart') && <Viz04BarChart />}
          {shouldShow('viz-spatial-map') && <Viz05SpatialMap />}
          {shouldShow('viz-kpi-sparklines') && <Viz06KpiSparklines />}
          {shouldShow('viz-monthly-column') && <Viz07MonthlyColumn />}

          {/* Quick back-to-all button when filtered to a single visualization */}
          {activeFilter !== 'all' && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => handleSelectNav('all')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#0093D5]/40 bg-white px-5 py-2.5 text-xs font-bold text-[#124E78] shadow-xs hover:bg-sky-50 transition"
              >
                <LayoutGrid className="h-4 w-4 text-[#0093D5]" />
                Tampilkan Kembali Semua 7 Visualisasi
              </button>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-8 border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
            <span>
              Komparasi Data Visualisasi <strong>Pusat Krisis Kesehatan Kemenkes RI</strong> · Data live per {rawData.meta.generated_at_wib}.
            </span>
            <span className="text-[11px] italic text-slate-500">
              Pedoman: WHO Regional Office for Europe (2021), <em>Tools for making good data visualizations: the art of charting</em> (WHO/EURO:2021-1998-41753-57181).
            </span>
          </div>
        </footer>
      </div>

      <WhoGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  )
}

export default App
