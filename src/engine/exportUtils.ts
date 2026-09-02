import JSZip from 'jszip'
import { GalleryItem } from '../types'
import { loadImage } from './polaroidRenderer'

/**
 * Packages an array of gallery items into a downloadable ZIP archive.
 */
export async function downloadCollectionAsZip(
  items: GalleryItem[],
  onProgress?: (progressText: string) => void
): Promise<void> {
  if (items.length === 0) return

  const zip = new JSZip()
  const folder = zip.folder('instant-nostalgia-prints') || zip

  onProgress?.('Packing prints...')

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    onProgress?.(`Adding print ${i + 1} of ${items.length}...`)

    const sanitizedTitle = (item.title || item.caption || `print-${i + 1}`)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 35)

    const filename = `${String(i + 1).padStart(2, '0')}_${sanitizedTitle}.png`

    // Extract base64 data from dataUrl
    if (item.dataUrl.startsWith('data:image/')) {
      const base64Data = item.dataUrl.split(',')[1]
      folder.file(filename, base64Data, { base64: true })
    } else {
      // Remote URL fetch fallback
      try {
        const response = await fetch(item.dataUrl)
        const blob = await response.blob()
        folder.file(filename, blob)
      } catch (e) {
        console.warn(`Could not fetch image for ${filename}:`, e)
      }
    }
  }

  onProgress?.('Generating ZIP archive...')
  const zipBlob = await zip.generateAsync({ type: 'blob' }, (metadata) => {
    onProgress?.(`Compressing: ${Math.round(metadata.percent)}%`)
  })

  // Trigger download
  const dateStr = new Date().toISOString().split('T')[0]
  const downloadUrl = URL.createObjectURL(zipBlob)
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = `Instant-Nostalgia-Album-${dateStr}.zip`
  link.click()

  setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000)
}

/**
 * Generates a 300 DPI printable contact sheet (4 Polaroids per A4 page)
 * with dashed scissor crop lines for at-home cutting.
 */
export async function generatePrintableContactSheet(
  items: GalleryItem[],
  pageIndex: number = 0
): Promise<{ blob: Blob; totalPages: number }> {
  // A4 dimensions at 300 DPI: 2480 x 3508 pixels
  const sheetW = 2480
  const sheetH = 3508

  const canvas = document.createElement('canvas')
  canvas.width = sheetW
  canvas.height = sheetH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not get 2D canvas context')

  // Clean white paper sheet
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, sheetW, sheetH)

  // 4 Polaroids per page (2 columns x 2 rows)
  const itemsPerPage = 4
  const totalPages = Math.ceil(items.length / itemsPerPage) || 1
  const pageItems = items.slice(pageIndex * itemsPerPage, (pageIndex + 1) * itemsPerPage)

  // Target dimensions for physical Polaroid size (88mm x 107mm ~ 1040 x 1264px at 300 DPI)
  const printW = 1040
  const printH = 1264

  // Margins on A4
  const colMargin = (sheetW - printW * 2) / 3 // ~133px
  const rowMargin = (sheetH - printH * 2) / 3 // ~326px

  // Draw Header / Crop marks
  ctx.fillStyle = '#8B8580'
  ctx.font = '500 28px "JetBrains Mono", monospace'
  ctx.textAlign = 'left'
  ctx.fillText(`INSTANT NOSTALGIA — 4-UP PRINTABLE SHEET (PAGE ${pageIndex + 1} OF ${totalPages})`, colMargin, rowMargin * 0.45)
  ctx.textAlign = 'right'
  ctx.fillText('300 DPI TRUE PHYSICAL SCALE • CUT ALONG DOTTED LINES', sheetW - colMargin, rowMargin * 0.45)

  for (let i = 0; i < pageItems.length; i++) {
    const item = pageItems[i]
    const col = i % 2
    const row = Math.floor(i / 2)

    const x = colMargin + col * (printW + colMargin)
    const y = rowMargin + row * (printH + rowMargin)

    try {
      const img = await loadImage(item.dataUrl)

      // Draw dashed cutting border around each Polaroid
      ctx.save()
      ctx.strokeStyle = '#D6D3D1'
      ctx.lineWidth = 2
      ctx.setLineDash([8, 8])
      ctx.strokeRect(x - 12, y - 12, printW + 24, printH + 24)
      ctx.restore()

      // Draw scissor guide marks at corners
      ctx.fillStyle = '#A8A29E'
      ctx.font = '24px "Material Symbols Outlined", sans-serif'
      ctx.fillText('✂', x - 8, y - 16)

      // Draw the Polaroid print
      ctx.drawImage(img, x, y, printW, printH)
    } catch (err) {
      console.warn('Failed to draw item on contact sheet:', err)
    }
  }

  // Footer text
  ctx.fillStyle = '#A8A29E'
  ctx.font = '400 24px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('Print at 100% scale (Do not fit/shrink to printable area) for authentic 3.5" x 4.2" Polaroid dimensions', sheetW / 2, sheetH - rowMargin * 0.3)

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve({ blob: blob || new Blob(), totalPages })
    }, 'image/png')
  })
}
