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
  if (items.length <= 1) return null

  return (
    <div className="w-full bg-[#1b1918] text-[#e5e1dd] rounded-2xl p-3 sm:p-4 shadow-md border border-[#3b3330] flex flex-col gap-3">
      {/* Film Reel Header & Batch Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#aa3000] animate-pulse" />
          <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#d48366] font-bold">
            Film Roll ({items.length} Exp)
          </span>
          <span className="text-[11px] text-stone-400 hidden xs:inline">
            • Frame {activeIndex + 1} of {items.length}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={onAddMoreClick}
            className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-[#2d2724] hover:bg-[#3d3531] text-xs font-['JetBrains_Mono'] uppercase text-stone-300 hover:text-white transition-colors flex items-center justify-center gap-1 border border-stone-700"
            title="Add more photos to roll"
          >
            <span className="material-symbols-outlined text-[14px]">add</span>
            Add Photos
          </button>

          <button
            onClick={onDevelopAllClick}
            disabled={isBatchDeveloping}
            className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-[#aa3000] hover:bg-[#852400] text-white text-xs font-['JetBrains_Mono'] uppercase font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
            title="Develop all photos in this roll with current presets"
          >
            <span className="material-symbols-outlined text-[14px]">
              {isBatchDeveloping ? 'hourglass_top' : 'auto_fix_high'}
            </span>
            {isBatchDeveloping ? 'Developing...' : `Develop All (${items.length})`}
          </button>
        </div>
      </div>

      {/* 35mm Analog Film Negative Strip */}
      <div className="relative bg-[#141211] rounded-xl p-2.5 sm:p-3 pt-4 pb-4 border border-[#2b2523] overflow-x-auto touch-pan-x overscroll-x-contain">
        {/* Top Sprocket Perforations */}
        <div className="flex gap-4 mb-2 overflow-hidden select-none pointer-events-none opacity-40">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="w-3 h-2 rounded-[2px] bg-stone-700 shrink-0" />
          ))}
        </div>

        {/* Frames Carousel */}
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
                  {items.length > 1 && (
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
                  )}
                </div>

                {/* Thumbnail Image */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-black relative">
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
                <div className="text-[10px] font-['Manrope'] text-stone-300 truncate w-20 sm:w-24 text-center mt-1 px-0.5">
                  {item.title}
                </div>
              </div>
            )
          })}
        </div>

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
