export function fmtId(n: number): string {
  return Math.round(n).toLocaleString('id-ID')
}

export function fmtDec(n: number, digits = 1): string {
  return n.toLocaleString('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function fmtCompactId(n: number): string {
  if (n >= 1_000_000) {
    const val = n / 1_000_000
    return `${val.toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt`
  }
  if (n >= 1_000) {
    const val = n / 1_000
    return `${val.toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb`
  }
  return fmtId(n)
}

export function fmtPct(n: number, digits = 1): string {
  return `${fmtDec(n, digits)}%`
}
