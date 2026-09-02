import React from 'react'
import { QueueItem } from '../types'

interface FilmStripQueueProps {
  items: QueueItem[]
  activeIndex: number
  onSelectIndex: (index: number) => void
  onRemoveItem: (index: number) => void
  onAddMoreClick: () => void
  onDevelopAllClick: () => void
  isBatchDeveloping?: boolean
}

export const FilmStripQueue: React.FC<FilmStripQueueProps> = ({
  items,
  activeIndex,
  onSelectIndex,
  onRemoveItem,
  onAddMoreClick,
  onDevelopAllClick,
  isBatchDeveloping = false,
}) => {
  const isEmpty = items.length === 0

  return (
    <div className="w-full bg-[#1b1918] text-[#e5e1dd] rounded-2xl p-3 sm:p-4 shadow-md border border-[#3b3330] flex flex-col gap-3">
      {/* Film Reel Header & Batch Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 px-1">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isEmpty ? 'bg-stone-500' : 'bg-[#aa3000] animate-pulse'}`} />
          <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#d48366] font-bold">
            Film Roll ({isEmpty ? 'Empty • 0 Exp' : `${items.length} Exp`})
          </span>
          {!isEmpty && (
            <span className="text-[11px] text-stone-400 hidden xs:inline">
              • Frame {activeIndex + 1} of {items.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={onAddMoreClick}
            className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-[#2d2724] hover:bg-[#3d3531] text-xs font-['JetBrains_Mono'] uppercase text-stone-300 hover:text-white transition-colors flex items-center justify-center gap-1 border border-stone-700 active:scale-95"
            title="Add photos to roll"
          >
            <span className="material-symbols-outlined text-[15px] text-[#aa3000]">add_photo_alternate</span>
            Add Photos
          </button>

          {!isEmpty && (
            <button
              onClick={onDevelopAllClick}
              disabled={isBatchDeveloping}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-[#aa3000] hover:bg-[#852400] text-white text-xs font-['JetBrains_Mono'] uppercase font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-95"
              title="Develop all photos in this roll with current presets"
            >
              <span className="material-symbols-outlined text-[14px]">
                {isBatchDeveloping ? 'hourglass_top' : 'auto_fix_high'}
              </span>
              {isBatchDeveloping ? 'Developing...' : `Develop All (${items.length})`}
            </button>
          )}
        </div>
      </div>

      {/* 35mm Analog Film Negative Strip */}
      <div className="relative bg-[#141211] rounded-xl p-2.5 sm:p-3 pt-3 pb-3 border border-[#2b2523] overflow-x-auto touch-pan-x overscroll-x-contain">
        {/* Top Sprocket Perforations */}
        <div className="flex gap-4 mb-2 overflow-hidden select-none pointer-events-none opacity-40">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="w-3 h-2 rounded-[2px] bg-stone-700 shrink-0" />
          ))}
        </div>

        {/* Empty Film Roll State or Active Frames Carousel */}
        {isEmpty ? (
          <div
            onClick={onAddMoreClick}
            className="py-6 sm:py-8 px-4 border-2 border-dashed border-stone-700/80 hover:border-[#aa3000] rounded-xl flex items-center justify-center gap-3.5 cursor-pointer group transition-all bg-[#1a1716]/60 hover:bg-[#251e1b]/80"
          >
            <div className="w-10 h-10 rounded-xl bg-[#2a221f] text-[#aa3000] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
              <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
            </div>
            <div className="flex flex-col text-left">
              <span className="font-['Manrope'] font-bold text-xs sm:text-sm text-stone-200 group-hover:text-white transition-colors flex items-center gap-1.5">
                Camera Roll Empty
                <span className="text-[10px] font-['JetBrains_Mono'] text-[#aa3000] uppercase font-semibold">
                  (Ready to Load)
                </span>
              </span>
              <span className="font-['JetBrains_Mono'] text-[10px] sm:text-[11px] text-stone-400">
                Click here to upload photos and start your 35mm exposure roll
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 min-w-max py-1">
            {items.map((item, index) => {
              const isActive = index === activeIndex
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectIndex(index)}
                  className={`relative group cursor-pointer transition-all duration-200 rounded-lg p-1.5 ${
                    isActive
                      ? 'bg-[#aa3000] ring-2 ring-[#ffdbd0]/50 scale-105 shadow-md'
                      : 'bg-[#241f1c] hover:bg-[#2e2723] opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Frame Number Indicator */}
                  <div className="flex justify-between items-center px-1 pb-1 font-['JetBrains_Mono'] text-[9px] text-stone-400">
                    <span className={isActive ? 'text-white font-bold' : ''}>
                      EXP_{String(index + 1).padStart(2, '0')}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemoveItem(index)
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-[#ba1a1a] p-0.5"
                      title="Remove from roll"
                    >
                      <span className="material-symbols-outlined text-[12px]">close</span>
                    </button>
                  </div>

                  {/* Thumbnail Image */}
                  <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-md overflow-hidden bg-black relative">
                    <img
                      src={item.imageSrc}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    {isActive && (
                      <div className="absolute inset-0 ring-2 ring-inset ring-white/60 pointer-events-none" />
                    )}
                  </div>

                  {/* Title tooltip on bottom */}
                  <div className="text-[10px] font-['Manrope'] text-stone-300 truncate w-18 sm:w-22 text-center mt-1 px-0.5">
                    {item.title}
                  </div>
                </div>
              )
            })}

            {/* Quick Add More Frame Slot */}
            <div
              onClick={onAddMoreClick}
              className="w-18 h-18 sm:w-22 sm:h-22 rounded-lg border-2 border-dashed border-stone-700 hover:border-[#aa3000] bg-[#241f1c]/40 hover:bg-[#2e2723] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors group p-2 text-stone-400 hover:text-white"
              title="Add more photos to roll"
            >
              <span className="material-symbols-outlined text-xl group-hover:scale-110 text-[#aa3000] transition-transform">
                add
              </span>
              <span className="text-[9px] font-['JetBrains_Mono'] uppercase tracking-wider text-center">
                Add Frame
              </span>
            </div>
          </div>
        )}

        {/* Bottom Sprocket Perforations */}
        <div className="flex gap-4 mt-2 overflow-hidden select-none pointer-events-none opacity-40">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="w-3 h-2 rounded-[2px] bg-stone-700 shrink-0" />
          ))}
        </div>
      </div>
    </div>
  )
}
