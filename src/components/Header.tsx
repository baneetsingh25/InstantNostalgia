import React from 'react'

interface HeaderProps {
  currentTab: 'generator' | 'gallery'
  onTabChange: (tab: 'generator' | 'gallery') => void
  galleryCount: number
  onUploadClick: () => void
}

/**
 * Authentic Polaroid Print Icon with signature bottom chin and classic rainbow stripe
 */
export const PolaroidIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-7' }) => (
  <svg
    viewBox="0 0 24 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Polaroid Outer Card */}
    <rect
      x="1.5"
      y="1.5"
      width="21"
      height="25"
      rx="2"
      fill="#FBF9F4"
      stroke="#5c4037"
      strokeWidth="1.2"
    />
    {/* Photo Cutout */}
    <rect x="3.5" y="3.5" width="17" height="15.5" rx="1" fill="#26211E" />
    {/* Mountain & Sun graphic inside cutout */}
    <path
      d="M4 17L8.5 12L12.5 16.5L15.5 13.5L20 18H4V17Z"
      fill="#aa3000"
    />
    <circle cx="8" cy="7.5" r="1.6" fill="#ffdbd0" />
    {/* Classic Polaroid Rainbow Spectrum on Bottom Chin */}
    <g opacity="0.95">
      <rect x="6.5" y="21.5" width="2.2" height="1.8" rx="0.3" fill="#ba1a1a" />
      <rect x="8.7" y="21.5" width="2.2" height="1.8" rx="0.3" fill="#d43f00" />
      <rect x="10.9" y="21.5" width="2.2" height="1.8" rx="0.3" fill="#eab308" />
      <rect x="13.1" y="21.5" width="2.2" height="1.8" rx="0.3" fill="#22c55e" />
      <rect x="15.3" y="21.5" width="2.2" height="1.8" rx="0.3" fill="#3b82f6" />
    </g>
  </svg>
)

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  galleryCount,
  onUploadClick,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#fbf9f4]/90 backdrop-blur-md border-b border-[#e6beb2]/30 shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div className="h-16 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
        {/* Brand Logo with Custom Polaroid Icon */}
        <div 
          onClick={() => onTabChange('generator')}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#ffdbd0]/60 border border-[#e6beb2] text-[#aa3000] flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:shadow-sm transition-all">
            <PolaroidIcon className="w-5 h-6 sm:w-6 sm:h-7" />
          </div>
          <div className="flex flex-col">
            <span className="font-['Manrope'] font-bold text-base sm:text-lg leading-tight text-[#1b1c19] tracking-tight group-hover:text-[#aa3000] transition-colors">
              Instant Nostalgia
            </span>
            <span className="font-['JetBrains_Mono'] text-[9px] sm:text-[10px] uppercase tracking-widest text-[#916f65] hidden xs:block">
              Analog Polaroid Lab
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => onTabChange('generator')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg font-['JetBrains_Mono'] text-xs uppercase tracking-wider transition-colors flex items-center gap-1 sm:gap-1.5 ${
              currentTab === 'generator'
                ? 'text-[#aa3000] font-bold bg-[#ffdbd0]/50'
                : 'text-[#5c4037] hover:text-[#aa3000] hover:bg-[#f0eee9]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span className="hidden xs:inline">Studio</span>
          </button>

          <button
            onClick={() => onTabChange('gallery')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg font-['JetBrains_Mono'] text-xs uppercase tracking-wider transition-colors flex items-center gap-1 sm:gap-1.5 ${
              currentTab === 'gallery'
                ? 'text-[#aa3000] font-bold bg-[#ffdbd0]/50'
                : 'text-[#5c4037] hover:text-[#aa3000] hover:bg-[#f0eee9]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">photo_library</span>
            <span className="hidden xs:inline">Gallery</span>
            {galleryCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#aa3000] text-white font-mono leading-none">
                {galleryCount}
              </span>
            )}
          </button>
        </nav>

        {/* Upload Action */}
        <div className="flex items-center shrink-0">
          <button
            onClick={onUploadClick}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl bg-[#f0eee9] hover:bg-[#eae8e3] text-[#1b1c19] font-['JetBrains_Mono'] text-xs uppercase tracking-wider transition-all border border-[#e6beb2]/60 active:scale-95 shadow-2xs"
            title="Upload photo"
          >
            <span className="material-symbols-outlined text-[18px] text-[#aa3000]">add_a_photo</span>
            <span className="hidden sm:inline">Upload Photo</span>
            <span className="sm:hidden text-[11px] font-bold">Add</span>
          </button>
        </div>
      </div>
    </header>
  )
}
