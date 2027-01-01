// Groups of three, or Indian style (25,00,000). A leading zero means decimals.
const GROUPED = /^[1-9]\d{0,2}(,\d{2,3})*,\d{3}$/
const PLAIN = /^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i

// Reads a typed number with either decimal mark: "8,5", "8.5", "1,234.5" and
// "1.234,5" all work. Returns NaN when the text is not clearly a number.
// A lone "1,234" is read as thousands.
export function parseNumber(text) {
  let s = String(text).trim().replace(/\s/g, '')
  const sign = s[0] === '-' ? -1 : 1
  s = s.replace(/^[-+]/, '')

  const comma = s.lastIndexOf(','), dot = s.lastIndexOf('.')
  if (comma > dot && dot >= 0) s = s.replace(/[.,]/g, c => (c === ',' ? '.' : ',')) // 1.234,5 → 1,234.5
  if (s.includes(',')) {
    const [int, ...rest] = s.split('.')
    if (GROUPED.test(int)) s = [int.replace(/,/g, ''), ...rest].join('.')
    else if (!rest.length) s = s.replace(',', '.')
  }
  const n = PLAIN.test(s) ? sign * Number(s) : NaN
  return isFinite(n) ? n : NaN
}
