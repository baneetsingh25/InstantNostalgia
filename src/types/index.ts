export type AspectRatio = 'classic' | 'square'

export type FrameTone = 'warm-white' | 'aged-cream' | 'noir-black'

export interface FilmStock {
  id: string
  name: string
  subtitle: string
  filterCss: string
  color: string
  description: string
  defaultGrain: number
  defaultVignette: number
  defaultWarmth: number
  defaultContrast: number
  // RGB adjustments for canvas rendering
  tintR: number
  tintG: number
  tintB: number
  sepiaAmount: number
  grayscaleAmount: number
}

export interface PolaroidSettings {
  imageSrc: string | null
  filmStockId: string
  exposure: number       // -100 to 100
  contrast: number       // -50 to 50
  warmth: number         // -50 to 50
  grain: number          // 0 to 100
  vignette: number       // 0 to 100
  lightLeak: number      // 0 to 100
  title: string
  caption: string
  showCaption: boolean
  dateStr: string
  showDate: boolean
  filmCode: string
  showFilmCode: boolean
  showTape: boolean
  tapeText: string
  aspectRatio: AspectRatio
  frameTone: FrameTone
  zoom: number           // 1 to 2
  panX: number           // -50 to 50
  panY: number           // -50 to 50
}

export interface GalleryItem {
  id: string
  createdAt: number
  title: string
  dateStr?: string
  caption?: string
  filmStockName: string
  dataUrl: string
  isFavorite: boolean
  rotation: number
  aspectRatio: AspectRatio
  tapeText?: string
}

export interface QueueItem {
  id: string
  imageSrc: string
  title: string
}
