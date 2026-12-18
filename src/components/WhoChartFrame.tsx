import React from 'react'

interface WhoChartFrameProps {
  title: string
  subtitle?: string
  yUnit?: string
  controls?: React.ReactNode
  annotationBanner?: React.ReactNode
  footnote?: string
  source: string
  creator?: string
  children: React.ReactNode
}

export const WhoChartFrame: React.FC<WhoChartFrameProps> = ({
  title,
  subtitle,
  yUnit,
  controls,
  annotationBanner,
  footnote,
  source,
  creator = 'Adaptasi Visualisasi: Pedoman WHO-EURO (2021)',
  children,
}) => {
  return (
    <div className="who-chart-font bg-white">
      {/* Top Header: Title (WHO Title Blue #1A5C8E) + Subtitle + Optional Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <h3 className="text-[16px] sm:text-[17px] font-bold leading-snug text-[#1A5C8E]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#5A6577]">
              {subtitle}
            </p>
          )}
        </div>
        {controls && <div className="shrink-0">{controls}</div>}
      </div>

      {/* Optional Key Callout / Annotation Strip */}
      {annotationBanner && <div className="mt-3">{annotationBanner}</div>}

      {/* Horizontal Y-Axis Unit Label (WHO-EURO Sec 4.3 signature style, Fig 2/5/16/17/18) */}
      {yUnit && (
        <div className="mt-4 mb-1 text-[11.5px] font-medium text-[#5A6577]">
          {yUnit}
        </div>
      )}

      {/* Plot Body */}
      <div className={yUnit ? '' : 'mt-4'}>{children}</div>

      {/* Footnote + Right-aligned Italic Source & Creator (WHO-EURO Sec 4.5 & 4.6) */}
      <div className="mt-4 border-t border-slate-100 pt-2.5 flex flex-col gap-1">
        {footnote && (
          <p className="text-[11px] leading-relaxed text-[#5A6577]">
            <strong className="font-semibold text-slate-700">Catatan:</strong>{' '}
            {footnote}
          </p>
        )}
        <p className="text-right text-[11px] italic text-[#5A6577]">
          Sumber data: {source}. {creator}.
        </p>
      </div>
    </div>
  )
}
