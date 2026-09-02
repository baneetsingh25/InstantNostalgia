import React, { useRef, useState } from 'react'
import { SAMPLE_PHOTOS } from '../engine/samplePhotos'

interface UploadModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectImages: (items: { src: string; title: string }[]) => void
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onSelectImages,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingCount, setLoadingCount] = useState(0)

  if (!isOpen) return null

  const processFiles = (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((file) => file.type.startsWith('image/'))
    if (validFiles.length === 0) {
      alert('Please upload valid image files (JPEG, PNG, WebP).')
      return
    }

    setIsLoading(true)
    setLoadingCount(validFiles.length)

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

    Promise.all(readPromises).then((results) => {
      setIsLoading(false)
      onSelectImages(results)
      onClose()
    }).catch((err) => {
      console.error('Failed reading files:', err)
      setIsLoading(false)
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files)
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#fbf9f4] border border-[#e6beb2]/50 rounded-2xl max-w-lg w-[94vw] sm:w-full p-5 sm:p-8 shadow-2xl flex flex-col gap-5 sm:gap-6"
      >
        {/* Hidden permanent multi-file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              processFiles(e.target.files)
              // Reset input so same files can be re-selected if desired
              e.target.value = ''
            }
          }}
        />

        {/* Header */}
        <div className="flex justify-between items-center pb-3 border-b border-[#e6beb2]/40">
          <div>
            <h3 className="font-['Manrope'] font-bold text-xl text-[#1b1c19]">
              Load Photographs
            </h3>
            <p className="text-xs text-[#5c4037] mt-0.5">
              Select one or multiple photos to develop inside your analog film reel
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#f0eee9] text-[#5c4037] flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Loading Overlay */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
            <div className="w-10 h-10 rounded-full border-3 border-[#aa3000] border-t-transparent animate-spin" />
            <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#aa3000] font-bold">
              Loading {loadingCount} Photo{loadingCount > 1 ? 's' : ''} into Reel...
            </span>
          </div>
        ) : (
          <>
            {/* Direct Multi-File Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-[#aa3000] bg-[#ffdbd0]/30 scale-101'
                  : 'border-[#e6beb2] hover:border-[#aa3000] hover:bg-[#f0eee9]/60'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-[#ffdbd0]/60 text-[#aa3000] flex items-center justify-center mb-3 shadow-2xs">
                <span className="material-symbols-outlined text-3xl">add_photo_alternate</span>
              </div>
              <p className="font-['Manrope'] font-bold text-base text-[#1b1c19] mb-1">
                Choose or drop multiple photos
              </p>
              <p className="font-['JetBrains_Mono'] text-xs text-[#916f65] max-w-xs">
                <span className="hidden sm:inline">
                  Hold <kbd className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-800 font-mono text-[10px]">Ctrl</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-800 font-mono text-[10px]">Shift</kbd> to select multiple photos
                </span>
                <span className="sm:hidden">
                  Tap to choose photos from your camera roll
                </span>
              </p>
            </div>

            {/* Quick Inspiration Samples */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider text-[#5c4037]">
                  Or add classic vintage samples:
                </span>
                <button
                  onClick={() => {
                    const allSamples = SAMPLE_PHOTOS.map((s) => ({ src: s.url, title: s.title }))
                    onSelectImages(allSamples)
                    onClose()
                  }}
                  className="text-[11px] font-['JetBrains_Mono'] uppercase text-[#aa3000] hover:underline font-bold"
                >
                  Load All 5 Samples
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {SAMPLE_PHOTOS.slice(0, 3).map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => {
                      onSelectImages([{ src: sample.url, title: sample.title }])
                      onClose()
                    }}
                    className="relative rounded-xl overflow-hidden aspect-square group border border-[#e6beb2]/60 hover:ring-2 hover:ring-[#aa3000] transition-all"
                  >
                    <img
                      src={sample.url}
                      alt={sample.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-2">
                      <span className="font-['Manrope'] font-bold text-white text-xs leading-tight truncate">
                        {sample.title}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
