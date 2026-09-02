import React, { useState, useEffect } from 'react'
import { Header } from './components/Header'
import { PolaroidCanvas } from './components/PolaroidCanvas'
import { ControlsPanel } from './components/ControlsPanel'
import { GalleryView } from './components/GalleryView'
import { UploadModal } from './components/UploadModal'
import { FilmStripQueue } from './components/FilmStripQueue'
import { PolaroidSettings, GalleryItem, QueueItem } from './types'
import { SAMPLE_PHOTOS } from './engine/samplePhotos'
import { getFilmStockById } from './engine/filmStocks'
import { generatePolaroidBlob, generatePolaroidDataUrl } from './engine/polaroidRenderer'
import {
  loadGalleryFromDB,
  saveGalleryToDB,
  addGalleryItemToDB,
  addMultipleGalleryItemsToDB,
  deleteGalleryItemFromDB,
  deleteMultipleFromDB,
  toggleFavoriteInDB,
  getStorageEstimate,
  saveActiveSession,
  loadActiveSession,
} from './storage/db'

const SEED_FLAG = 'instant_nostalgia_seeded_v2'

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<'generator' | 'gallery'>('generator')
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [isDeveloping, setIsDeveloping] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isBatchDeveloping, setIsBatchDeveloping] = useState(false)
  const [storageInfo, setStorageInfo] = useState<{ usageMB: number; quotaGB: number }>({ usageMB: 0, quotaGB: 0 })

  // Multi-Photo Film Roll Queue
  const [queue, setQueue] = useState<QueueItem[]>(() =>
    SAMPLE_PHOTOS.slice(0, 4).map((s) => ({
      id: s.id,
      imageSrc: s.url,
      title: s.title,
    }))
  )
  const [activeQueueIndex, setActiveQueueIndex] = useState(0)

  // Current Working Settings - Pristine by default, fully customizable
  const [settings, setSettings] = useState<PolaroidSettings>({
    imageSrc: SAMPLE_PHOTOS[0].url,
    filmStockId: 'original',
    exposure: 0,
    contrast: 0,
    warmth: 0,
    grain: 20,
    vignette: 15,
    lightLeak: 0,
    title: SAMPLE_PHOTOS[0].title,
    caption: '',
    showCaption: false,
    dateStr: '',
    showDate: false,
    filmCode: '',
    showFilmCode: false,
    showTape: false,
    tapeText: '',
    aspectRatio: 'classic',
    frameTone: 'warm-white',
    zoom: 1,
    panX: 0,
    panY: 0,
  })

  // Gallery Collection State (Backed by high-capacity IndexedDB)
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])

  // Load Gallery from IndexedDB on mount
  // Only seeds sample photos on very first app visit; deleted items are never revived!
  useEffect(() => {
    const isSeeded = localStorage.getItem(SEED_FLAG)

    loadGalleryFromDB()
      .then((items) => {
        if (items.length > 0) {
          setGalleryItems(items)
          if (!isSeeded) localStorage.setItem(SEED_FLAG, 'true')
        } else if (!isSeeded) {
          // Pre-populate with initial developed samples on FIRST visit only
          localStorage.setItem(SEED_FLAG, 'true')
          const initialGallery: GalleryItem[] = [
            {
              id: 'init-1',
              createdAt: Date.now() - 86400000 * 2,
              title: "Summer '98 Roadtrip",
              dateStr: '14/07/1998',
              caption: "Summer '98 Roadtrip",
              filmStockName: 'Warm Sepia',
              dataUrl: SAMPLE_PHOTOS[0].url,
              isFavorite: true,
              rotation: -2,
              aspectRatio: 'classic',
              tapeText: "SUMMER '98",
            },
            {
              id: 'init-2',
              createdAt: Date.now() - 86400000 * 5,
              title: 'Morning Brew, Kyoto',
              dateStr: '12/10/2023',
              caption: 'Morning Brew, Kyoto',
              filmStockName: 'Original Film',
              dataUrl: SAMPLE_PHOTOS[1].url,
              isFavorite: false,
              rotation: 2.5,
              aspectRatio: 'classic',
              tapeText: 'KYOTO',
            },
            {
              id: 'init-3',
              createdAt: Date.now() - 86400000 * 12,
              title: 'Late Night Diner',
              dateStr: '03/11/1995',
              caption: 'Diner Nights & Neon',
              filmStockName: '90s Chrome',
              dataUrl: SAMPLE_PHOTOS[2].url,
              isFavorite: true,
              rotation: -1.5,
              aspectRatio: 'classic',
              tapeText: 'DINER',
            },
          ]
          setGalleryItems(initialGallery)
          saveGalleryToDB(initialGallery)
        } else {
          // User intentionally deleted all photos: keep gallery completely empty!
          setGalleryItems([])
        }
      })
      .catch((e) => console.error('Failed to initialize IndexedDB gallery:', e))

    // Restore active session (uploaded photo, film roll queue, and settings)
    loadActiveSession().then((session) => {
      if (session && session.settings && session.queue && session.queue.length > 0) {
        setSettings(session.settings)
        setQueue(session.queue)
        setActiveQueueIndex(session.activeIndex ?? 0)
      }
    }).catch((e) => console.error('Failed to restore active session:', e))
  }, [])

  // Auto-persist active photo workspace to IndexedDB on any change
  useEffect(() => {
    const timer = setTimeout(() => {
      saveActiveSession({
        settings,
        queue,
        activeIndex: activeQueueIndex,
      })
    }, 400)
    return () => clearTimeout(timer)
  }, [settings, queue, activeQueueIndex])

  // Query live browser IndexedDB storage estimate
  useEffect(() => {
    getStorageEstimate().then(setStorageInfo)
  }, [galleryItems])

  // Chemical development white flash simulation
  const triggerDevelopingEffect = () => {
    setIsDeveloping(true)
    setTimeout(() => setIsDeveloping(false), 700)
  }

  // Handle settings update
  const handleSettingsChange = (partial: Partial<PolaroidSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...partial }
      // Trigger flash if film stock changed
      if (partial.filmStockId && partial.filmStockId !== prev.filmStockId) {
        triggerDevelopingEffect()
      }
      return updated
    })
  }

  // Switch active photo in the film reel queue
  const handleSelectQueueIndex = (index: number) => {
    if (index >= 0 && index < queue.length) {
      setActiveQueueIndex(index)
      const selected = queue[index]
      setSettings((prev) => ({
        ...prev,
        imageSrc: selected.imageSrc,
        title: selected.title,
      }))
      triggerDevelopingEffect()
    }
  }

  // Remove photo from reel queue
  const handleRemoveQueueItem = (index: number) => {
    const updated = queue.filter((_, i) => i !== index)
    setQueue(updated)
    if (activeQueueIndex >= updated.length) {
      const newIdx = Math.max(0, updated.length - 1)
      setActiveQueueIndex(newIdx)
      if (updated[newIdx]) {
        setSettings((prev) => ({
          ...prev,
          imageSrc: updated[newIdx].imageSrc,
          title: updated[newIdx].title,
        }))
      }
    }
  }

  // Handle uploaded batch photos from Modal
  const handleSelectImages = (items: { src: string; title: string }[]) => {
    if (items.length === 0) return

    const newQueueItems: QueueItem[] = items.map((item, i) => ({
      id: `queue-${Date.now()}-${i}`,
      imageSrc: item.src,
      title: item.title,
    }))

    // Prepend new photos to active queue
    const updatedQueue = [...newQueueItems, ...queue]
    setQueue(updatedQueue)
    setActiveQueueIndex(0)

    setSettings((prev) => ({
      ...prev,
      imageSrc: items[0].src,
      title: items[0].title,
    }))

    triggerDevelopingEffect()
  }

  // Reset current adjustment sliders
  const handleReset = () => {
    const defaultStock = getFilmStockById('original')
    setSettings((prev) => ({
      ...prev,
      filmStockId: 'original',
      exposure: 0,
      contrast: 0,
      warmth: 0,
      grain: defaultStock.defaultGrain,
      vignette: defaultStock.defaultVignette,
      lightLeak: 0,
      title: '',
      caption: '',
      showCaption: false,
      dateStr: '',
      showDate: false,
      filmCode: '',
      showFilmCode: false,
      showTape: false,
      tapeText: '',
      zoom: 1,
      panX: 0,
      panY: 0,
    }))
  }

  // Master "Save Print" Action for active photo
  const handleSavePrint = async () => {
    if (!settings.imageSrc) return
    setIsExporting(true)
    try {
      // 1. Generate permanent high-res 300 DPI Data URL (Never expires across page reloads!)
      const permanentDataUrl = await generatePolaroidDataUrl(settings)

      // 2. Trigger browser download
      const link = document.createElement('a')
      const sanitizedTitle = (settings.title || settings.caption || 'polaroid')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .slice(0, 30)
      link.download = `polaroid-${sanitizedTitle}-${Date.now()}.png`
      link.href = permanentDataUrl
      link.click()

      // 3. Save entry to IndexedDB Gallery with permanent Data URL
      const stock = getFilmStockById(settings.filmStockId)
      const randomRot = Math.random() * 6 - 3 // -3 to +3 deg
      const now = new Date()
      const todayFormatted = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
      const photoTitle = settings.title?.trim() || settings.caption?.trim() || 'Untitled Memory'
      const newItem: GalleryItem = {
        id: `print-${Date.now()}`,
        createdAt: Date.now(),
        title: photoTitle,
        dateStr: settings.dateStr || todayFormatted,
        caption: settings.showCaption ? settings.caption : undefined,
        filmStockName: stock.name,
        dataUrl: permanentDataUrl, // Permanent Data URL stored in IndexedDB
        isFavorite: false,
        rotation: Number(randomRot.toFixed(1)),
        aspectRatio: settings.aspectRatio,
        tapeText: settings.showTape ? settings.tapeText : undefined,
      }

      const updated = await addGalleryItemToDB(newItem)
      setGalleryItems(updated)
      triggerDevelopingEffect()
    } catch (err) {
      console.error('Failed to export polaroid print:', err)
      alert('Could not export image. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  // Batch develop all photos in the film reel
  const handleDevelopAllQueue = async () => {
    if (queue.length === 0) return
    setIsBatchDeveloping(true)
    try {
      const stock = getFilmStockById(settings.filmStockId)
      const now = new Date()
      const todayFormatted = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`

      const newPrints: GalleryItem[] = []

      for (let i = 0; i < queue.length; i++) {
        const item = queue[i]
        // Render each image with the current preset settings to a permanent Data URL
        const itemSettings: PolaroidSettings = {
          ...settings,
          imageSrc: item.imageSrc,
          title: item.title,
        }

        const permanentDataUrl = await generatePolaroidDataUrl(itemSettings)
        const randomRot = Math.random() * 6 - 3

        newPrints.push({
          id: `print-batch-${Date.now()}-${i}`,
          createdAt: Date.now() + i,
          title: item.title || `Roll Print #${i + 1}`,
          dateStr: settings.dateStr || todayFormatted,
          caption: settings.showCaption ? settings.caption : undefined,
          filmStockName: stock.name,
          dataUrl: permanentDataUrl, // Permanent Data URL stored in IndexedDB
          isFavorite: false,
          rotation: Number(randomRot.toFixed(1)),
          aspectRatio: settings.aspectRatio,
          tapeText: settings.showTape ? settings.tapeText : undefined,
        })
      }

      const updated = await addMultipleGalleryItemsToDB(newPrints)
      setGalleryItems(updated)

      // Jump to gallery to view results
      setCurrentTab('gallery')
    } catch (err) {
      console.error('Batch develop failed:', err)
      alert('Could not develop all photos in roll. Please try again.')
    } finally {
      setIsBatchDeveloping(false)
    }
  }

  // Gallery favorite toggle
  const handleToggleFavorite = async (id: string) => {
    try {
      const updated = await toggleFavoriteInDB(id)
      setGalleryItems(updated)
    } catch (e) {
      console.error(e)
    }
  }

  // Single item delete
  const handleDeleteItem = async (id: string) => {
    try {
      const updated = await deleteGalleryItemFromDB(id)
      setGalleryItems(updated)
    } catch (e) {
      console.error(e)
    }
  }

  // Atomic batch delete for multiple selected items
  const handleDeleteMultiple = async (ids: string[]) => {
    try {
      const updated = await deleteMultipleFromDB(ids)
      setGalleryItems(updated)
    } catch (e) {
      console.error('Failed to batch delete:', e)
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf9f4] text-[#1b1c19] flex flex-col font-['Manrope']">
      {/* Top Navigation */}
      <Header
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        galleryCount={galleryItems.length}
        onUploadClick={() => setIsUploadModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pt-20 pb-16">
        {/* Generator View */}
        {currentTab === 'generator' && (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-8">
            {/* Header Hero Title */}
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <span className="font-['JetBrains_Mono'] text-xs font-semibold text-[#aa3000] tracking-widest uppercase block">
                Instant Physicality
              </span>
              <h1 className="font-extrabold text-3xl sm:text-4xl text-[#1b1c19] tracking-tight">
                Develop Your Memories
              </h1>
              <p className="text-sm text-[#5c4037]">
                Upload your photos, tune vintage film emulsions, and develop tactile analog prints.
              </p>
            </div>

            {/* 35mm Film Negative Strip Queue (Multi-photo batch reel) */}
            <FilmStripQueue
              items={queue}
              activeIndex={activeQueueIndex}
              onSelectIndex={handleSelectQueueIndex}
              onRemoveItem={handleRemoveQueueItem}
              onAddMoreClick={() => setIsUploadModalOpen(true)}
              onDevelopAllClick={handleDevelopAllQueue}
              isBatchDeveloping={isBatchDeveloping}
            />

            {/* Split Workspace: Polaroid on Left, Controls on Right */}
            <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 lg:gap-16">
              {/* Left Column: Interactive Polaroid Frame */}
              <div className="w-full lg:w-5/12 flex justify-center static lg:sticky lg:top-24">
                <PolaroidCanvas
                  settings={settings}
                  onSettingsChange={handleSettingsChange}
                  onDropImages={(files) => {
                    const validFiles = files.filter((f) => f.type.startsWith('image/'))
                    if (validFiles.length === 0) return

                    const readPromises = validFiles.map((file) => {
                      return new Promise<{ src: string; title: string }>((resolve) => {
                        const reader = new FileReader()
                        const rawName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
                        const formattedTitle = rawName
                          .split(' ')
                          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                          .join(' ')

                        reader.onload = (e) => {
                          resolve({
                            src: e.target?.result as string,
                            title: formattedTitle || 'Untitled Photo',
                          })
                        }
                        reader.readAsDataURL(file)
                      })
                    })

                    Promise.all(readPromises).then((loaded) => {
                      handleSelectImages(loaded)
                    })
                  }}
                  isDeveloping={isDeveloping}
                />
              </div>

              {/* Right Column: Tactile Controls Panel */}
              <div className="w-full lg:w-7/12 max-w-2xl">
                <ControlsPanel
                  settings={settings}
                  onSettingsChange={handleSettingsChange}
                  onSavePrint={handleSavePrint}
                  onUploadClick={() => setIsUploadModalOpen(true)}
                  onReset={handleReset}
                  isExporting={isExporting}
                />
              </div>
            </div>
          </div>
        )}

        {/* Gallery View */}
        {currentTab === 'gallery' && (
          <GalleryView
            items={galleryItems}
            onToggleFavorite={handleToggleFavorite}
            onDeleteItem={handleDeleteItem}
            onDeleteMultiple={handleDeleteMultiple}
            onSelectForEdit={(item) => {
              handleSettingsChange({
                imageSrc: item.dataUrl,
                title: item.title || '',
                caption: item.caption || '',
                showCaption: Boolean(item.caption && item.caption.trim().length > 0),
                dateStr: item.dateStr || '',
                showDate: Boolean(item.dateStr && item.dateStr.trim().length > 0),
              })
              setCurrentTab('generator')
            }}
            onNewPhotoClick={() => {
              setCurrentTab('generator')
              setIsUploadModalOpen(true)
            }}
          />
        )}
      </main>

      {/* Multi-Photo Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSelectImages={handleSelectImages}
      />

      {/* Footer */}
      <footer className="w-full bg-[#f0eee9] border-t border-[#e6beb2]/30 py-8 text-xs font-['JetBrains_Mono'] text-[#5c4037]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} Instant Nostalgia. Built for the tactile soul.
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              onClick={() => setCurrentTab('gallery')}
              className="hover:text-[#aa3000] transition-colors"
            >
              Collection ({galleryItems.length})
            </button>
            <span className="text-[#916f65] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Storage: {storageInfo.usageMB} MB used {storageInfo.quotaGB > 0 ? `(${storageInfo.quotaGB} GB available)` : '(IndexedDB Unlimited)'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
