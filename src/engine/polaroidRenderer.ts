import { PolaroidSettings } from '../types'
import { getFilmStockById } from './filmStocks'

export interface RenderOptions {
  width?: number
  height?: number
  isExport?: boolean
  hideCaption?: boolean
}

/**
 * Loads an image from a URL or data URL and returns an HTMLImageElement.
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err)
    img.src = src
  })
}

/**
 * Procedurally generates a noise/grain texture canvas.
 */
function createNoisePattern(width: number, height: number, density: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const imgData = ctx.createImageData(width, height)
  const data = imgData.data
  const factor = density / 100

  for (let i = 0; i < data.length; i += 4) {
    // Monochromatic noise for realistic film grain
    const val = (Math.random() - 0.5) * 255 * factor
    data[i] = val > 0 ? 255 : 0     // R
    data[i + 1] = val > 0 ? 255 : 0 // G
    data[i + 2] = val > 0 ? 255 : 0 // B
    data[i + 3] = Math.min(255, Math.abs(val) * 0.85) // Alpha
  }

  ctx.putImageData(imgData, 0, 0)
  return canvas
}

/**
 * Master rendering function: Draws the complete Polaroid print onto a Canvas.
 */
export async function renderPolaroidToCanvas(
  canvas: HTMLCanvasElement,
  settings: PolaroidSettings,
  options: RenderOptions = {}
): Promise<void> {
  const isExport = options.isExport || false
  // High-Res export scale (2000x2440) vs interactive preview scale (1000x1220)
  const targetW = options.width || (isExport ? 2000 : 1000)
  const targetH = options.height || (isExport ? 2440 : 1220)

  canvas.width = targetW
  canvas.height = targetH

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, targetW, targetH)

  // 1. Frame Paper Setup
  let frameBgColor = '#FBF9F4'
  if (settings.frameTone === 'aged-cream') {
    frameBgColor = '#F5EFE1'
  } else if (settings.frameTone === 'noir-black') {
    frameBgColor = '#1F1E1D'
  }

  // Draw Card Background
  ctx.fillStyle = frameBgColor
  ctx.fillRect(0, 0, targetW, targetH)

  // Subtle paper texture / warmth
  const paperNoise = createNoisePattern(targetW, targetH, 4)
  ctx.globalAlpha = 0.08
  ctx.drawImage(paperNoise, 0, 0)
  ctx.globalAlpha = 1.0

  // 2. Compute Photo Cutout Geometry
  // Classic Polaroid 600 proportions:
  // Top, Left, Right margins are uniform ~ 7% of total width.
  // Generous bottom chin ~ 24% of total height.
  const marginH = targetW * 0.07
  const marginVTop = targetW * 0.07
  const photoW = targetW - marginH * 2

  // Photo Height depending on aspect ratio setting
  let photoH: number
  if (settings.aspectRatio === 'square') {
    photoH = photoW * 0.96 // Classic square Polaroid 600 image area
  } else {
    // Classic 4:5 ratio with plenty of bottom chin
    photoH = photoW * 1.05
  }

  const photoX = marginH
  const photoY = marginVTop

  // 3. Draw User Image inside the cutout (if present)
  if (settings.imageSrc) {
    try {
      const img = await loadImage(settings.imageSrc)

      // Create an offscreen canvas for the photo area to apply image filters & grain
      const photoCanvas = document.createElement('canvas')
      photoCanvas.width = photoW
      photoCanvas.height = photoH
      const pCtx = photoCanvas.getContext('2d')

      if (pCtx) {
        // Calculate aspect cover crop
        const imgAspect = img.width / img.height
        const targetAspect = photoW / photoH

        let drawW = photoW
        let drawH = photoH
        let offsetX = 0
        let offsetY = 0

        if (imgAspect > targetAspect) {
          // Source is wider than target
          drawW = photoH * imgAspect
          offsetX = (photoW - drawW) / 2
        } else {
          // Source is taller than target
          drawH = photoW / imgAspect
          offsetY = (photoH - drawH) / 2
        }

        // Apply user zoom and pan
        const zoom = settings.zoom || 1.0
        const panX = (settings.panX || 0) * (photoW / 100)
        const panY = (settings.panY || 0) * (photoH / 100)

        const scaledW = drawW * zoom
        const scaledH = drawH * zoom
        const finalX = offsetX - (scaledW - photoW) / 2 + panX
        const finalY = offsetY - (scaledH - photoH) / 2 + panY

        // Draw image onto photo canvas
        pCtx.drawImage(img, finalX, finalY, scaledW, scaledH)

        // Pixel-level adjustments for Film Stock, Exposure, Warmth, Contrast
        const imgData = pCtx.getImageData(0, 0, photoW, photoH)
        const data = imgData.data
        const stock = getFilmStockById(settings.filmStockId)

        const expFactor = 1 + (settings.exposure / 150)
        const contrastFactor = (settings.contrast + stock.defaultContrast + 100) / 100
        const warmth = settings.warmth + stock.defaultWarmth

        for (let i = 0; i < data.length; i += 4) {
          let r = data[i]
          let g = data[i + 1]
          let b = data[i + 2]

          // 1. Exposure
          r *= expFactor
          g *= expFactor
          b *= expFactor

          // 2. Contrast
          r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255
          g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255
          b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255

          // 3. Warmth (Red up, Blue down)
          if (warmth !== 0) {
            r += warmth * 0.8
            b -= warmth * 0.8
          }

          // 4. Stock Grayscale
          if (stock.grayscaleAmount > 0) {
            const gray = 0.299 * r + 0.587 * g + 0.114 * b
            r = r * (1 - stock.grayscaleAmount) + gray * stock.grayscaleAmount
            g = g * (1 - stock.grayscaleAmount) + gray * stock.grayscaleAmount
            b = b * (1 - stock.grayscaleAmount) + gray * stock.grayscaleAmount
          }

          // 5. Stock Sepia
          if (stock.sepiaAmount > 0) {
            const tr = 0.393 * r + 0.769 * g + 0.189 * b
            const tg = 0.349 * r + 0.686 * g + 0.168 * b
            const tb = 0.272 * r + 0.534 * g + 0.131 * b
            const s = stock.sepiaAmount
            r = r * (1 - s) + tr * s
            g = g * (1 - s) + tg * s
            b = b * (1 - s) + tb * s
          }

          // 6. Stock Tint Multipliers
          r *= stock.tintR
          g *= stock.tintG
          b *= stock.tintB

          // Clamp
          data[i] = Math.min(255, Math.max(0, r))
          data[i + 1] = Math.min(255, Math.max(0, g))
          data[i + 2] = Math.min(255, Math.max(0, b))
        }

        pCtx.putImageData(imgData, 0, 0)

        // 4. Vignette Overlay
        const vignetteLevel = (settings.vignette ?? stock.defaultVignette) / 100
        if (vignetteLevel > 0) {
          const vigGradient = pCtx.createRadialGradient(
            photoW / 2, photoH / 2, photoW * 0.3,
            photoW / 2, photoH / 2, Math.max(photoW, photoH) * 0.75
          )
          vigGradient.addColorStop(0, 'rgba(0,0,0,0)')
          vigGradient.addColorStop(1, `rgba(15, 10, 5, ${vignetteLevel * 0.7})`)
          pCtx.fillStyle = vigGradient
          pCtx.fillRect(0, 0, photoW, photoH)
        }

        // 5. Optical Light Leak (Warm analogue flare in corner)
        const lightLeak = (settings.lightLeak || 0) / 100
        if (lightLeak > 0) {
          const leakGrad = pCtx.createRadialGradient(
            photoW * 0.95, photoH * 0.05, 10,
            photoW * 0.9, photoH * 0.1, photoW * 0.8
          )
          leakGrad.addColorStop(0, `rgba(255, 130, 40, ${lightLeak * 0.8})`)
          leakGrad.addColorStop(0.4, `rgba(255, 60, 20, ${lightLeak * 0.4})`)
          leakGrad.addColorStop(1, 'rgba(255, 100, 50, 0)')
          pCtx.fillStyle = leakGrad
          pCtx.fillRect(0, 0, photoW, photoH)
        }

        // 6. Procedural Film Grain Overlay
        const grainLevel = settings.grain ?? stock.defaultGrain
        if (grainLevel > 0) {
          const grainCanvas = createNoisePattern(photoW, photoH, grainLevel)
          pCtx.globalAlpha = Math.min(0.5, (grainLevel / 100) * 0.45)
          pCtx.drawImage(grainCanvas, 0, 0)
          pCtx.globalAlpha = 1.0
        }

        // 7. Subtle Gloss & Emulsion Sheen
        const glossGrad = pCtx.createLinearGradient(0, 0, photoW, photoH)
        glossGrad.addColorStop(0, 'rgba(255,255,255,0.06)')
        glossGrad.addColorStop(0.45, 'rgba(255,255,255,0.02)')
        glossGrad.addColorStop(0.5, 'rgba(255,255,255,0)')
        glossGrad.addColorStop(1, 'rgba(0,0,0,0.04)')
        pCtx.fillStyle = glossGrad
        pCtx.fillRect(0, 0, photoW, photoH)

        // Draw the finished photo onto the master polaroid canvas
        ctx.save()
        // Clip to photo cutout
        ctx.beginPath()
        ctx.rect(photoX, photoY, photoW, photoH)
        ctx.clip()
        ctx.drawImage(photoCanvas, photoX, photoY)
        ctx.restore()

        // Recessed Inner Bevel Shadow for physical cutout look
        ctx.save()
        ctx.strokeStyle = settings.frameTone === 'noir-black' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)'
        ctx.lineWidth = targetW * 0.002
        ctx.strokeRect(photoX, photoY, photoW, photoH)

        // Delicate inner top/left shadow
        ctx.strokeStyle = 'rgba(0,0,0,0.08)'
        ctx.lineWidth = targetW * 0.003
        ctx.beginPath()
        ctx.moveTo(photoX, photoY + photoH)
        ctx.lineTo(photoX, photoY)
        ctx.lineTo(photoX + photoW, photoY)
        ctx.stroke()
        ctx.restore()
      }
    } catch (err) {
      console.error('Error rendering image to Polaroid:', err)
    }
  } else {
    // Tactile empty darkroom paper cutout
    ctx.fillStyle = settings.frameTone === 'noir-black' ? '#242321' : '#ECE8E0'
    ctx.fillRect(photoX, photoY, photoW, photoH)

    // Subtle dashed inner guideline
    ctx.save()
    ctx.strokeStyle = settings.frameTone === 'noir-black' ? 'rgba(255,255,255,0.15)' : 'rgba(92, 64, 55, 0.2)'
    ctx.lineWidth = targetW * 0.002
    ctx.setLineDash([targetW * 0.01, targetW * 0.01])
    ctx.strokeRect(photoX + photoW * 0.06, photoY + photoH * 0.06, photoW * 0.88, photoH * 0.88)
    ctx.restore()

    // Title & instruction
    ctx.save()
    ctx.fillStyle = settings.frameTone === 'noir-black' ? '#a8a39d' : '#7d5c52'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    ctx.font = `700 ${targetW * 0.038}px "Manrope", sans-serif`
    ctx.fillText('Tap or Drop Photo Here', photoX + photoW / 2, photoY + photoH * 0.47)

    ctx.font = `500 ${targetW * 0.022}px "JetBrains Mono", monospace`
    ctx.fillStyle = settings.frameTone === 'noir-black' ? '#6e6964' : '#a8938c'
    ctx.fillText('JPEG • PNG • WEBP', photoX + photoW / 2, photoY + photoH * 0.54)
    ctx.restore()
  }

  // 8. Bottom Chin Typography & Stamping
  const chinY = photoY + photoH
  const chinH = targetH - chinY

  const textColor = settings.frameTone === 'noir-black' ? '#EAE8E3' : '#1B1C19'
  const metaColor = settings.frameTone === 'noir-black' ? 'rgba(234, 232, 227, 0.55)' : 'rgba(92, 64, 55, 0.55)'

  // Handwritten User Caption (Caveat cursive font)
  if (!options.hideCaption && settings.showCaption && settings.caption && settings.caption.trim().length > 0) {
    ctx.save()
    ctx.fillStyle = textColor
    const captionFontSize = Math.min(chinH * 0.32, targetW * 0.07)
    ctx.font = `600 ${captionFontSize}px "Caveat", cursive`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    // Draw caption centered comfortably inside chin
    ctx.fillText(settings.caption.trim(), targetW / 2, chinY + chinH * 0.44)
    ctx.restore()
  }

  // Stamped Metadata (JetBrains Mono) - purely customizable, no preapplied fallbacks
  if ((settings.showFilmCode && settings.filmCode && settings.filmCode.trim()) || 
      (settings.showDate && settings.dateStr && settings.dateStr.trim())) {
    ctx.save()
    ctx.fillStyle = metaColor
    const metaFontSize = Math.max(12, chinH * 0.11)
    ctx.font = `500 ${metaFontSize}px "JetBrains Mono", monospace`

    // Film Roll Code (Bottom Left)
    if (settings.showFilmCode && settings.filmCode && settings.filmCode.trim()) {
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'
      ctx.fillText(settings.filmCode.trim(), photoX, targetH - marginH * 0.5)
    }

    // Dynamic Date Stamp (Bottom Right)
    if (settings.showDate && settings.dateStr && settings.dateStr.trim()) {
      ctx.textAlign = 'right'
      ctx.textBaseline = 'bottom'
      ctx.fillText(settings.dateStr.trim(), photoX + photoW, targetH - marginH * 0.5)
    }
    ctx.restore()
  }

  // 9. Optional Vintage Masking Tape Chip (Top edge)
  if (settings.showTape) {
    ctx.save()
    const tapeW = targetW * 0.28
    const tapeH = targetW * 0.065
    const tapeX = targetW - tapeW - marginH * 0.3
    const tapeY = marginVTop * 0.35

    ctx.translate(tapeX + tapeW / 2, tapeY + tapeH / 2)
    ctx.rotate((5 * Math.PI) / 180) // 5 deg tilt

    // Tape body
    ctx.fillStyle = 'rgba(238, 233, 220, 0.88)'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.15)'
    ctx.shadowBlur = targetW * 0.01
    ctx.shadowOffsetY = targetW * 0.004
    ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH)

    // Tape label text (if provided)
    if (settings.tapeText && settings.tapeText.trim()) {
      ctx.shadowColor = 'transparent'
      ctx.fillStyle = '#6E6050'
      ctx.font = `600 ${tapeH * 0.42}px "JetBrains Mono", monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.letterSpacing = '1px'
      ctx.fillText(settings.tapeText.trim().toUpperCase(), 0, 0)
    }

    ctx.restore()
  }
}

/**
 * Exports high-resolution PNG blob directly from settings.
 */
export async function generatePolaroidBlob(settings: PolaroidSettings): Promise<Blob> {
  const canvas = document.createElement('canvas')
  await renderPolaroidToCanvas(canvas, settings, { isExport: true })
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Failed to generate image blob'))
    }, 'image/png', 0.98)
  })
}

/**
 * Exports crisp retina PNG permanent Base64 Data URL directly from settings.
 * Renders at 1000x1220 (retina resolution, crisp yet lightweight ~400KB) for rock-solid IndexedDB persistence.
 */
export async function generatePolaroidDataUrl(
  settings: PolaroidSettings,
  options: { width?: number; height?: number } = {}
): Promise<string> {
  const canvas = document.createElement('canvas')
  const width = options.width || 1000
  const height = options.height || 1220
  await renderPolaroidToCanvas(canvas, settings, {
    isExport: false,
    width,
    height,
  })
  return canvas.toDataURL('image/png', 0.92)
}
