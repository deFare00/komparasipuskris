import React, { useState } from 'react'
import {
  AlertCircle,
  ArrowDown,
  CheckCircle2,
  Camera,
  X,
  BookMarked,
} from 'lucide-react'

export interface AuditPoint {
  rule: string
  detail: string
}

interface ComparisonSectionProps {
  id: string
  number: string
  title: string
  subtitle: string
  chartShift: string
  whoPages: string
  whoRefs: string[]
  evidenceImg?: string
  evidenceCaption?: string
  beforeContent: React.ReactNode
  afterContent: React.ReactNode
  violations: AuditPoint[]
  improvements: AuditPoint[]
}

export const ComparisonSection: React.FC<ComparisonSectionProps> = ({
  id,
  number,
  title,
  subtitle,
  chartShift,
  whoPages,
  whoRefs,
  evidenceImg,
  evidenceCaption,
  beforeContent,
  afterContent,
  violations,
  improvements,
}) => {
  const [showEvidence, setShowEvidence] = useState(false)

  return (
    <section
      id={id}
      className="scroll-mt-6 rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden"
    >
      {/* Section Header */}
      <div className="border-b border-slate-200 bg-gradient-to-r from-slate-900 via-[#0E3A5D] to-[#124E78] px-6 py-5 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-sm font-extrabold tracking-tight text-sky-200 ring-1 ring-white/20">
              {number}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight text-white">
                  {title}
                </h2>
                <span className="rounded-full bg-sky-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100 ring-1 ring-sky-300/30">
                  {chartShift}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300 max-w-3xl">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <BookMarked className="h-3.5 w-3.5 text-sky-300 mr-0.5" />
            {whoRefs.map((ref) => (
              <span
                key={ref}
                className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-sky-100 border border-white/15"
              >
                {ref}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* BODY: Strictly BEFORE (Top) -> AFTER (Bottom) */}
      <div className="p-5 sm:p-6 space-y-6 bg-[#F8FAFC]">
        {/* ================= BEFORE (ATAS) ================= */}
        <div className="rounded-xl border border-rose-200/90 bg-white shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/80 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-2.5 py-0.5 text-xs font-bold tracking-tight text-white">
                <AlertCircle className="h-3.5 w-3.5" />
                Before
              </span>
              <span className="text-xs font-semibold text-rose-900">
                Kondisi Saat Ini di pusatkrisis.kemkes.go.id/dashboard/ringkasan
              </span>
            </div>

            {evidenceImg && (
              <button
                type="button"
                onClick={() => setShowEvidence(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 transition shadow-xs"
              >
                <Camera className="h-3.5 w-3.5" />
                Lihat Screenshot Live Asli
              </button>
            )}
          </div>

          {/* Interactive Replica of Live Before Visualization */}
          <div className="p-4 sm:p-5 bg-white kemkes-before-font">
            {beforeContent}
          </div>

          {/* WHO-EURO Audit Findings for Before */}
          <div className="border-t border-rose-100 bg-rose-50/40 px-4 py-3.5 sm:px-5">
            <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-rose-800">
              Temuan Pelanggaran Pedoman WHO-EURO 2021 ({violations.length} poin)
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {violations.map((v, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg border border-rose-200/70 bg-white px-3 py-2 text-xs text-slate-700"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <div>
                    <span className="font-bold text-rose-800">{v.rule}: </span>
                    <span>{v.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= TRANSITION INDICATOR ================= */}
        <div className="flex items-center justify-center gap-3">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-slate-300" />
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0093D5]/30 bg-[#EBF7FD] px-4 py-1.5 text-xs font-bold text-[#124E78] shadow-xs">
            <ArrowDown className="h-4 w-4 text-[#0093D5]" />
            Transformasi Sesuai Pedoman WHO-EURO (2021)
          </div>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-300 to-slate-300" />
        </div>

        {/* ================= AFTER (BAWAH) ================= */}
        <div className="rounded-xl border border-[#0093D5]/35 bg-white shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-[#EBF7FD] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0093D5] px-2.5 py-0.5 text-xs font-bold tracking-tight text-white">
                <CheckCircle2 className="h-3.5 w-3.5" />
                After
              </span>
              <span className="text-xs font-semibold text-[#124E78]">
                Rekomendasi Visualisasi Berstandar WHO-EURO 2021 (Data Aktual Sama)
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#124E78]">
              <BookMarked className="h-3.5 w-3.5 text-[#0093D5]" />
              Pedoman WHO-EURO: {whoPages}
            </span>
          </div>

          {/* Redesigned WHO-EURO Visualization */}
          <div className="p-5 sm:p-6 bg-white who-chart-font">
            {afterContent}
          </div>

          {/* WHO-EURO Applied Improvements */}
          <div className="border-t border-sky-100 bg-[#F4FAFD] px-4 py-3.5 sm:px-5">
            <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#124E78]">
              Perbaikan yang Diterapkan Berdasarkan WHO-EURO 2021 ({improvements.length} poin)
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {improvements.map((imp, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg border border-sky-200/70 bg-white px-3 py-2 text-xs text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0093D5]" />
                  <div>
                    <span className="font-bold text-[#124E78]">{imp.rule}: </span>
                    <span>{imp.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Screenshot Modal */}
      {showEvidence && evidenceImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setShowEvidence(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-3 text-white">
              <div>
                <h3 className="text-sm font-bold">
                  Screenshot Live — pusatkrisis.kemkes.go.id/dashboard/ringkasan
                </h3>
                <p className="text-[11px] text-slate-300">
                  {evidenceCaption || 'Tangkapan layar aktual per 18 Desember 2026 pukul 09:27 WIB'}
                </p>
              </div>
              <button
                onClick={() => setShowEvidence(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-auto bg-slate-100 p-3">
              <img
                src={evidenceImg}
                alt="Screenshot live dashboard Pusatkrisis Kemenkes"
                className="w-full rounded-lg border border-slate-300 shadow"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
