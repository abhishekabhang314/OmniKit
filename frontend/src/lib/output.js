// Clipboard and download helpers for tool output actions. Each returns false
// on failure so ActionButton can say so.

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

// Takes a promise of a PNG blob: Safari only allows the write during the click
// itself, so the blob must not be awaited first.
export async function copyImage(blob) {
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); return true } catch { return false }
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
