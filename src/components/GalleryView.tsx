import React, { useState } from 'react'
import { GalleryItem } from '../types'
import { downloadCollectionAsZip, generatePrintableContactSheet } from '../engine/exportUtils'

interface GalleryViewProps {
  items: GalleryItem[]
  onToggleFavorite: (id: string) => void
  onDeleteItem: (id: string) => void
  onDeleteMultiple?: (ids: string[]) => void
  onSelectForEdit: (item: GalleryItem) => void
  onNewPhotoClick: () => void
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  items,
  onToggleFavorite,
  onDeleteItem,
  onDeleteMultiple,
  onSelectForEdit,
  onNewPhotoClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMode, setFilterMode] = useState<'all' | 'favorites'>('all')
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isExportingZip, setIsExportingZip] = useState(false)
  const [zipProgress, setZipProgress] = useState('')
  const [isPrintingSheet, setIsPrintingSheet] = useState(false)

  // Filter items based on search and favorite tab
  const filteredItems = items.filter((item) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.caption && item.caption.toLowerCase().includes(q)) ||
      item.filmStockName.toLowerCase().includes(q) ||
      (item.dateStr && item.dateStr.includes(q))
    const matchesFav = filterMode === 'all' || item.isFavorite
    return matchesSearch && matchesFav
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredItems.map((item) => item.id))
    }
  }

  const getTargetItems = () => {
    if (selectedIds.length > 0) {
      return items.filter((item) => selectedIds.includes(item.id))
    }
    return filteredItems
  }

  // Handle ZIP export
  const handleExportZip = async () => {
    const target = getTargetItems()
    if (target.length === 0) return
    setIsExportingZip(true)
    try {
      await downloadCollectionAsZip(target, (prog) => setZipProgress(prog))
    } catch (err) {
      console.error('ZIP export failed:', err)
      alert('Could not export ZIP archive. Please try again.')
    } finally {
      setIsExportingZip(false)
      setZipProgress('')
    }
  }

  // Handle Printable Sheet generation
  const handlePrintSheet = async () => {
    const target = getTargetItems()
    if (target.length === 0) return
    setIsPrintingSheet(true)
    try {
      const { blob } = await generatePrintableContactSheet(target, 0)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Instant-Nostalgia-PrintSheet-A4-${Date.now()}.png`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 5000)
    } catch (err) {
      console.error('Contact sheet generation failed:', err)
      alert('Could not generate printable sheet.')
    } finally {
      setIsPrintingSheet(false)
    }
  }

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return
    if (confirm(`Delete ${selectedIds.length} print${selectedIds.length > 1 ? 's' : ''} from your collection?`)) {
      if (onDeleteMultiple) {
        onDeleteMultiple(selectedIds)
      } else {
        selectedIds.forEach((id) => onDeleteItem(id))
      }
      setSelectedIds([])
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header & Search Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffdbd0]/50 text-[#aa3000] text-xs font-['JetBrains_Mono'] uppercase tracking-wider mb-3">
            <span className="material-symbols-outlined text-[14px]">photo_library</span>
            Tactile Desk Gallery
          </div>
          <h1 className="font-['Manrope'] font-extrabold text-3xl sm:text-4xl text-[#1b1c19] tracking-tight">
            My Collection
          </h1>
          <p className="font-['Manrope'] text-[#5c4037] text-sm mt-1 max-w-md">
            {items.length} developed print{items.length === 1 ? '' : 's'} stored offline in high resolution.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#916f65] text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search collection..."
              className="w-full bg-[#f0eee9] py-2 pl-9 pr-4 rounded-xl font-['JetBrains_Mono'] text-xs text-[#1b1c19] placeholder:text-[#916f65]/60 focus:outline-none focus:ring-1 focus:ring-[#aa3000] transition-all border border-[#e6beb2]/30"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-[#f0eee9] p-1 rounded-xl border border-[#e6beb2]/40 font-['JetBrains_Mono'] text-xs shrink-0">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-colors ${
                filterMode === 'all'
                  ? 'bg-[#aa3000] text-white font-bold'
                  : 'text-[#5c4037] hover:text-[#aa3000]'
              }`}
            >
              All ({items.length})
            </button>
            <button
              onClick={() => setFilterMode('favorites')}
              className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-colors flex items-center gap-1 ${
                filterMode === 'favorites'
                  ? 'bg-[#aa3000] text-white font-bold'
                  : 'text-[#5c4037] hover:text-[#aa3000]'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">favorite</span>
              Favorites
            </button>
          </div>

          {/* Batch Export Toolbar */}
          {items.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportZip}
                disabled={isExportingZip}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#ffdbd0]/40 text-[#aa3000] border border-[#e6beb2] text-xs font-['JetBrains_Mono'] uppercase font-bold transition-all shadow-2xs flex items-center gap-1.5 disabled:opacity-50"
                title="Download prints as high-res ZIP archive"
              >
                <span className="material-symbols-outlined text-[16px]">folder_zip</span>
                <span className="hidden sm:inline">Export</span> ZIP
              </button>

              <button
                onClick={handlePrintSheet}
                disabled={isPrintingSheet}
                className="px-3.5 py-2 rounded-xl bg-[#26211E] hover:bg-[#3d3531] text-white text-xs font-['JetBrains_Mono'] uppercase font-bold transition-all shadow-2xs flex items-center gap-1.5 disabled:opacity-50"
                title="Generate printable 4-Up A4 sheet with cut lines"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span className="hidden sm:inline">Print Sheet (4-Up)</span>
                <span className="sm:hidden">Print</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Progress Notification Banner */}
      {isExportingZip && (
        <div className="mb-6 p-3 rounded-xl bg-[#ffdbd0] border border-[#e6beb2] text-[#aa3000] font-['JetBrains_Mono'] text-xs flex items-center gap-2 animate-pulse">
          <span className="material-symbols-outlined text-[18px]">archive</span>
          <span>{zipProgress || 'Packaging prints into ZIP archive...'}</span>
        </div>
      )}

      {/* Gallery Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#f0eee9]/40 border-2 border-dashed border-[#e6beb2]/60 rounded-3xl p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto my-12">
          <div className="w-16 h-16 rounded-2xl bg-[#ffdbd0]/60 text-[#aa3000] flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-3xl">photo_album</span>
          </div>
          <h3 className="font-['Manrope'] font-bold text-lg text-[#1b1c19] mb-1">
            No memories found
          </h3>
          <p className="text-xs text-[#5c4037] max-w-xs mb-6">
            {searchQuery
              ? 'Try searching with different keywords.'
              : 'You haven’t developed any Polaroid prints yet. Create your first print in seconds!'}
          </p>
          <button
            onClick={onNewPhotoClick}
            className="px-6 py-3 rounded-xl bg-[#aa3000] text-white font-['JetBrains_Mono'] text-xs font-bold uppercase tracking-wider hover:bg-[#852400] transition-all flex items-center gap-2 shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
            Develop a Photo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 sm:gap-10 items-start">
          {filteredItems.map((item, idx) => {
            const rotations = [-2.5, 1.5, -1, 2.5, -2, 1]
            const rot = item.rotation !== undefined ? item.rotation : rotations[idx % rotations.length]
            const isSelected = selectedIds.includes(item.id)

            return (
              <div
                key={item.id}
                style={{ transform: `rotate(${rot}deg)` }}
                className={`relative group transition-all duration-300 hover:z-10 hover:scale-102 ${
                  isSelected ? 'ring-2 ring-[#aa3000] rounded-xs' : ''
                }`}
              >
                {/* Multi-Select Checkbox */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleSelect(item.id)
                  }}
                  className={`absolute top-2 left-2 z-30 w-6 h-6 rounded-md flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-[#aa3000] text-white opacity-100 shadow-sm'
                      : 'bg-white/80 text-transparent hover:text-stone-400 opacity-70 sm:opacity-0 group-hover:opacity-100 border border-stone-300'
                  }`}
                  title={isSelected ? 'Deselect print' : 'Select print'}
                >
                  <span className="material-symbols-outlined text-[16px]">check</span>
                </button>

                {/* Masking Tape Badge */}
                <div className="absolute -top-3.5 right-6 z-20 masking-tape px-3 py-0.5 rounded-[1px] font-['JetBrains_Mono'] text-[10px] tracking-wider text-[#5c4037] shadow-2xs rotate-3 pointer-events-none">
                  {item.tapeText || item.dateStr || 'MEMO'}
                </div>

                {/* Polaroid Frame Card */}
                <div className="bg-[#fbf9f4] p-3 pb-6 rounded-xs polaroid-shadow transition-shadow group-hover:polaroid-shadow-hover flex flex-col gap-3">
                  {/* Photo Canvas Image */}
                  <div
                    onClick={() => setPreviewItem(item)}
                    className="relative overflow-hidden aspect-[4/5] bg-[#ece8e0] rounded-2xs cursor-pointer"
                  >
                    <img
                      src={item.dataUrl}
                      alt={item.caption || item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 ring-1 ring-black/5 pointer-events-none" />
                  </div>

                  {/* Title, Caption & Metadata */}
                  <div className="flex items-center justify-between px-1">
                    <div className="flex-1 pr-2 min-w-0">
                      <h4 className="font-['Manrope'] font-bold text-sm sm:text-base text-[#1b1c19] leading-tight truncate">
                        {item.title || item.caption || 'Untitled Memory'}
                      </h4>
                      {item.caption && item.caption !== item.title && (
                        <p className="font-['Caveat'] text-base text-[#5c4037] leading-none mt-1 truncate">
                          "{item.caption}"
                        </p>
                      )}
                      <span className="font-['JetBrains_Mono'] text-[10px] text-[#916f65] uppercase block mt-1">
                        {item.filmStockName} • {item.dateStr}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Edit / Open in Generator */}
                      <button
                        onClick={() => onSelectForEdit(item)}
                        className="p-1.5 text-[#916f65] hover:text-[#aa3000] transition-colors"
                        title="Open in Generator"
                      >
                        <span className="material-symbols-outlined text-[18px]">tune</span>
                      </button>

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onToggleFavorite(item.id)
                        }}
                        className="p-1.5 text-[#916f65] hover:text-[#aa3000] transition-colors"
                        title={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            item.isFavorite ? 'text-[#aa3000]' : ''
                          }`}
                          style={{
                            fontVariationSettings: item.isFavorite ? "'FILL' 1" : "'FILL' 0",
                          }}
                        >
                          favorite
                        </span>
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteItem(item.id)
                        }}
                        className="p-1.5 text-[#916f65] hover:text-[#ba1a1a] transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete from collection"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Floating Bottom Batch Bar for Selected Prints (Fully responsive on mobile) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#1b1918] text-white px-3 sm:px-6 py-2.5 sm:py-3.5 rounded-2xl shadow-2xl border border-stone-700 flex items-center justify-between gap-2 sm:gap-4 max-w-[95vw] w-max animate-in slide-in-from-bottom duration-200">
          <span className="font-['JetBrains_Mono'] text-xs text-stone-300 whitespace-nowrap">
            {selectedIds.length} <span className="hidden xs:inline">selected</span>
          </span>

          <div className="h-4 w-px bg-stone-700 shrink-0" />

          <button
            onClick={selectAll}
            className="text-xs font-['JetBrains_Mono'] text-stone-400 hover:text-white uppercase transition-colors whitespace-nowrap"
          >
            {selectedIds.length === filteredItems.length ? 'None' : 'All'}
          </button>

          <button
            onClick={handleExportZip}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#aa3000] hover:bg-[#852400] text-white text-xs font-['JetBrains_Mono'] uppercase font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[14px]">folder_zip</span>
            <span className="hidden sm:inline">Download</span> ZIP
          </button>

          <button
            onClick={handlePrintSheet}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-['JetBrains_Mono'] uppercase font-bold flex items-center gap-1 transition-colors border border-stone-600 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[14px]">print</span>
            <span className="hidden sm:inline">Print</span> Sheet
          </button>

          <button
            onClick={handleDeleteSelected}
            className="p-1.5 text-stone-400 hover:text-[#ba1a1a] transition-colors shrink-0"
            title="Delete Selected"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      )}

      {/* High-Res Image Lightbox Modal */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#fbf9f4] p-4 sm:p-6 pb-6 rounded-2xl max-w-md w-[92vw] sm:w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-200"
          >
            <div className="w-full flex justify-between items-center text-xs font-['JetBrains_Mono'] text-[#5c4037]">
              <span>{previewItem.filmStockName} Print</span>
              <button
                onClick={() => setPreviewItem(null)}
                className="hover:text-[#aa3000] p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <img
              src={previewItem.dataUrl}
              alt={previewItem.caption || previewItem.title}
              className="w-full h-auto rounded-xs shadow-md max-h-[70vh] object-contain"
            />

            <div className="w-full flex items-center justify-between mt-2 pt-3 border-t border-[#e6beb2]/40 gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-['Manrope'] font-bold text-lg text-[#1b1c19] leading-snug truncate">
                  {previewItem.title || previewItem.caption || 'Untitled Memory'}
                </h3>
                {previewItem.caption && previewItem.caption !== previewItem.title && (
                  <p className="font-['Caveat'] text-xl text-[#5c4037] leading-none mt-1">
                    "{previewItem.caption}"
                  </p>
                )}
                <span className="font-['JetBrains_Mono'] text-[10px] text-[#916f65] uppercase block mt-1">
                  {previewItem.filmStockName} • {previewItem.dateStr}
                </span>
              </div>

              <a
                href={previewItem.dataUrl}
                download={`polaroid-${(previewItem.title || previewItem.caption || 'print').toLowerCase().replace(/[^a-z0-9]/g, '-')}.png`}
                className="px-4 py-2 bg-[#aa3000] hover:bg-[#852400] text-white font-['JetBrains_Mono'] text-xs uppercase font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                Download
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
