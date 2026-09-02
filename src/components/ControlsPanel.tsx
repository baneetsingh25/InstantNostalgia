import React, { useState } from 'react'
import { PolaroidSettings } from '../types'
import { FILM_STOCKS } from '../engine/filmStocks'
import { SAMPLE_PHOTOS } from '../engine/samplePhotos'

interface ControlsPanelProps {
  settings: PolaroidSettings
  onSettingsChange: (newSettings: Partial<PolaroidSettings>) => void
  onSavePrint: () => void
  onUploadClick: () => void
  onReset: () => void
  isExporting: boolean
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  settings,
  onSettingsChange,
  onSavePrint,
  onUploadClick,
  onReset,
  isExporting,
}) => {
  const [activeTab, setActiveTab] = useState<'film' | 'adjust' | 'text' | 'frame' | 'samples'>('film')

  // Check if any text is currently active
  const hasActiveText = 
    (settings.showCaption && settings.caption.trim()) ||
    (settings.showDate && settings.dateStr.trim()) ||
    (settings.showFilmCode && settings.filmCode.trim()) ||
    settings.showTape

  const handleClearAllText = () => {
    onSettingsChange({
      caption: '',
      showCaption: false,
      dateStr: '',
      showDate: false,
      filmCode: '',
      showFilmCode: false,
      showTape: false,
      tapeText: '',
    })
  }

  return (
    <div className="w-full bg-[#fbf9f4] border border-[#e6beb2]/40 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
      {/* Prominent Memory Title Field (Separate from frame caption) */}
      <div className="flex items-center gap-3 bg-white p-3.5 px-4 rounded-xl border border-[#e6beb2]/60 shadow-xs focus-within:border-[#aa3000] focus-within:ring-1 focus-within:ring-[#aa3000] transition-all">
        <span className="material-symbols-outlined text-[#aa3000] text-[22px] shrink-0">
          bookmark
        </span>
        <div className="flex-1">
          <label className="block text-[10px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#916f65] font-semibold">
            Photo Title (Album & Download Name)
          </label>
          <input
            type="text"
            value={settings.title || ''}
            onChange={(e) => onSettingsChange({ title: e.target.value })}
            placeholder="Name this memory (e.g. Summer in Kyoto)..."
            className="w-full bg-transparent font-['Manrope'] font-bold text-sm sm:text-base text-[#1b1c19] placeholder:text-[#916f65]/40 focus:outline-none"
          />
        </div>
        {settings.title && (
          <button
            onClick={() => onSettingsChange({ title: '' })}
            className="p-1 text-[#916f65] hover:text-[#aa3000] rounded-md transition-colors"
            title="Clear title"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </div>

      {/* Sub-Tabs Navigation (Scrollable on mobile) */}
      <div className="flex items-center gap-1 bg-[#f0eee9] p-1 rounded-xl border border-[#e6beb2]/40 font-['JetBrains_Mono'] text-xs uppercase tracking-wider overflow-x-auto scrollbar-none touch-pan-x flex-nowrap">
        <button
          onClick={() => setActiveTab('film')}
          className={`shrink-0 sm:flex-1 px-3 py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
            activeTab === 'film'
              ? 'bg-white text-[#aa3000] font-bold shadow-2xs'
              : 'text-[#5c4037] hover:text-[#aa3000]'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">palette</span>
          <span className="text-[11px]">Stocks</span>
        </button>

        <button
          onClick={() => setActiveTab('adjust')}
          className={`shrink-0 sm:flex-1 px-3 py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
            activeTab === 'adjust'
              ? 'bg-white text-[#aa3000] font-bold shadow-2xs'
              : 'text-[#5c4037] hover:text-[#aa3000]'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">tune</span>
          <span className="text-[11px]">Tuning</span>
        </button>

        <button
          onClick={() => setActiveTab('text')}
          className={`shrink-0 sm:flex-1 px-3 py-2 rounded-lg flex items-center justify-center gap-1 transition-all relative ${
            activeTab === 'text'
              ? 'bg-white text-[#aa3000] font-bold shadow-2xs'
              : 'text-[#5c4037] hover:text-[#aa3000]'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">edit_note</span>
          <span className="text-[11px]">Text & Labels</span>
          {hasActiveText && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#aa3000] absolute top-1.5 right-1.5" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('frame')}
          className={`shrink-0 sm:flex-1 px-3 py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
            activeTab === 'frame'
              ? 'bg-white text-[#aa3000] font-bold shadow-2xs'
              : 'text-[#5c4037] hover:text-[#aa3000]'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">crop_portrait</span>
          <span className="text-[11px]">Frame</span>
        </button>

        <button
          onClick={() => setActiveTab('samples')}
          className={`shrink-0 sm:flex-1 px-3 py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${
            activeTab === 'samples'
              ? 'bg-white text-[#aa3000] font-bold shadow-2xs'
              : 'text-[#5c4037] hover:text-[#aa3000]'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">collections</span>
          <span className="text-[11px]">Samples</span>
        </button>
      </div>

      {/* 1. Film Stocks Tab */}
      {activeTab === 'film' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-widest text-[#5c4037]">
              Select Film Stock
            </span>
            <span className="text-xs text-[#916f65]">6 Curated Emulsions</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {FILM_STOCKS.map((stock) => {
              const isSelected = settings.filmStockId === stock.id
              return (
                <button
                  key={stock.id}
                  onClick={() => onSettingsChange({ filmStockId: stock.id })}
                  className={`p-3.5 rounded-xl flex flex-col items-start gap-2 text-left transition-all border ${
                    isSelected
                      ? 'bg-[#ffdbd0]/30 border-[#aa3000] shadow-sm ring-1 ring-[#aa3000]'
                      : 'bg-white hover:bg-[#f0eee9] border-[#e6beb2]/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className="w-7 h-7 rounded-full shadow-inner flex items-center justify-center border border-black/10"
                      style={{ backgroundColor: stock.color }}
                    >
                      {isSelected && (
                        <span className="material-symbols-outlined text-white text-[14px]">
                          check
                        </span>
                      )}
                    </div>
                    <span className="font-['JetBrains_Mono'] text-[10px] text-[#916f65] uppercase">
                      {stock.subtitle.split(' ')[0]}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-['Manrope'] font-bold text-sm text-[#1b1c19] leading-tight">
                      {stock.name}
                    </h4>
                    <p className="text-[11px] text-[#5c4037] line-clamp-1 mt-0.5">
                      {stock.subtitle}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Active Preset Description */}
          {(() => {
            const activeStock = FILM_STOCKS.find((s) => s.id === settings.filmStockId)
            return (
              <div className="bg-[#f0eee9]/60 p-3 rounded-xl border border-[#e6beb2]/30 flex items-start gap-2.5 text-xs text-[#5c4037]">
                <span className="material-symbols-outlined text-[#aa3000] text-[18px] shrink-0">
                  info
                </span>
                <span>{activeStock?.description}</span>
              </div>
            )
          })()}
        </div>
      )}

      {/* 2. Tuning Sliders Tab */}
      {activeTab === 'adjust' && (
        <div className="flex flex-col gap-5">
          {/* Exposure Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-['JetBrains_Mono']">
              <label className="text-[#5c4037] flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px] text-[#aa3000]">
                  brightness_medium
                </span>
                Exposure
              </label>
              <span className="font-mono text-[#aa3000] font-bold">
                {settings.exposure > 0 ? `+${settings.exposure}` : settings.exposure}
              </span>
            </div>
            <input
              type="range"
              min="-80"
              max="80"
              value={settings.exposure}
              onChange={(e) => onSettingsChange({ exposure: Number(e.target.value) })}
              className="w-full accent-[#aa3000] bg-[#e4e2dd] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Procedural Film Grain Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-['JetBrains_Mono']">
              <label className="text-[#5c4037] flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px] text-[#aa3000]">grain</span>
                Analog Film Grain
              </label>
              <span className="font-mono text-[#aa3000] font-bold">{settings.grain}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.grain}
              onChange={(e) => onSettingsChange({ grain: Number(e.target.value) })}
              className="w-full accent-[#aa3000] bg-[#e4e2dd] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Vignette Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-['JetBrains_Mono']">
              <label className="text-[#5c4037] flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px] text-[#aa3000]">
                  vignette
                </span>
                Lens Vignette
              </label>
              <span className="font-mono text-[#aa3000] font-bold">{settings.vignette}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              value={settings.vignette}
              onChange={(e) => onSettingsChange({ vignette: Number(e.target.value) })}
              className="w-full accent-[#aa3000] bg-[#e4e2dd] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Warmth / Color Temperature Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-['JetBrains_Mono']">
              <label className="text-[#5c4037] flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px] text-[#aa3000]">
                  thermostat
                </span>
                Color Warmth
              </label>
              <span className="font-mono text-[#aa3000] font-bold">
                {settings.warmth > 0 ? `+${settings.warmth}` : settings.warmth}
              </span>
            </div>
            <input
              type="range"
              min="-40"
              max="40"
              value={settings.warmth}
              onChange={(e) => onSettingsChange({ warmth: Number(e.target.value) })}
              className="w-full accent-[#aa3000] bg-[#e4e2dd] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Optical Light Leak Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-['JetBrains_Mono']">
              <label className="text-[#5c4037] flex items-center gap-1.5 uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px] text-[#aa3000]">flare</span>
                Optical Light Leak
              </label>
              <span className="font-mono text-[#aa3000] font-bold">{settings.lightLeak}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.lightLeak}
              onChange={(e) => onSettingsChange({ lightLeak: Number(e.target.value) })}
              className="w-full accent-[#aa3000] bg-[#e4e2dd] h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* 3. Text & Labels Tab (Fully Customizable & Optional) */}
      {activeTab === 'text' && (
        <div className="flex flex-col gap-6">
          {/* Header with Quick Action */}
          <div className="flex items-center justify-between pb-2 border-b border-[#e6beb2]/30">
            <div>
              <h4 className="font-['Manrope'] font-bold text-sm text-[#1b1c19]">
                Custom Text & Stamps
              </h4>
              <p className="text-[11px] text-[#916f65]">
                Leave blank or toggle off for an authentic clean border
              </p>
            </div>

            {hasActiveText && (
              <button
                onClick={handleClearAllText}
                className="px-3 py-1 rounded-lg bg-[#f0eee9] hover:bg-[#ffdbd0] text-[#aa3000] text-[11px] font-['JetBrains_Mono'] uppercase font-bold flex items-center gap-1 transition-colors"
                title="Remove all text and stickers"
              >
                <span className="material-symbols-outlined text-[14px]">clear_all</span>
                Remove All Text
              </button>
            )}
          </div>

          {/* 1. Handwritten Caption */}
          <div className="space-y-2 bg-white p-4 rounded-xl border border-[#e6beb2]/40">
            <div className="flex items-center justify-between">
              <label className="font-['Manrope'] font-bold text-xs text-[#1b1c19] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#aa3000] text-[18px]">draw</span>
                Handwritten Caption
              </label>

              <button
                onClick={() => onSettingsChange({ showCaption: !settings.showCaption })}
                className={`w-9 h-5 rounded-full transition-colors relative flex items-center p-0.5 ${
                  settings.showCaption ? 'bg-[#aa3000]' : 'bg-[#e4e2dd]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                    settings.showCaption ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.showCaption ? (
              <div className="flex gap-2 items-center mt-2">
                <input
                  type="text"
                  value={settings.caption}
                  onChange={(e) => onSettingsChange({ caption: e.target.value })}
                  placeholder="e.g. Kyoto Morning, Golden Hour, '98 Roadtrip..."
                  className="flex-1 bg-[#fbf9f4] border border-[#e6beb2]/60 rounded-lg px-3 py-2 text-sm font-['Caveat'] text-lg text-[#1b1c19] focus:outline-none focus:border-[#aa3000]"
                />
                {settings.caption && (
                  <button
                    onClick={() => onSettingsChange({ caption: '', showCaption: false })}
                    className="p-2 hover:bg-[#f0eee9] text-[#916f65] hover:text-[#aa3000] rounded-lg transition-colors"
                    title="Clear"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-[#916f65]">
                Caption is hidden. Turn on or type directly on the photo to add.
              </p>
            )}
          </div>

          {/* 2. Date Stamp */}
          <div className="space-y-2 bg-white p-4 rounded-xl border border-[#e6beb2]/40">
            <div className="flex items-center justify-between">
              <label className="font-['Manrope'] font-bold text-xs text-[#1b1c19] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#aa3000] text-[18px]">
                  calendar_today
                </span>
                Development Date Stamp
              </label>

              <button
                onClick={() => {
                  const nextState = !settings.showDate
                  const now = new Date()
                  const todayFormatted = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
                  onSettingsChange({
                    showDate: nextState,
                    dateStr: nextState && !settings.dateStr ? todayFormatted : settings.dateStr,
                  })
                }}
                className={`w-9 h-5 rounded-full transition-colors relative flex items-center p-0.5 ${
                  settings.showDate ? 'bg-[#aa3000]' : 'bg-[#e4e2dd]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                    settings.showDate ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.showDate ? (
              <div className="flex gap-2 items-center mt-2">
                <input
                  type="text"
                  value={settings.dateStr}
                  onChange={(e) => onSettingsChange({ dateStr: e.target.value })}
                  placeholder="DD/MM/YYYY"
                  className="flex-1 bg-[#fbf9f4] border border-[#e6beb2]/60 rounded-lg px-3 py-2 text-xs font-mono text-[#1b1c19] focus:outline-none focus:border-[#aa3000]"
                />
                <button
                  onClick={() => {
                    const now = new Date()
                    const formatted = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
                    onSettingsChange({ dateStr: formatted, showDate: true })
                  }}
                  className="px-2.5 py-2 text-[11px] font-['JetBrains_Mono'] uppercase bg-[#f0eee9] hover:bg-[#eae8e3] text-[#5c4037] rounded-lg border border-[#e6beb2]/40 shrink-0"
                >
                  Today
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-[#916f65]">
                No date printed on frame bottom.
              </p>
            )}
          </div>

          {/* 3. Film Roll Code */}
          <div className="space-y-2 bg-white p-4 rounded-xl border border-[#e6beb2]/40">
            <div className="flex items-center justify-between">
              <label className="font-['Manrope'] font-bold text-xs text-[#1b1c19] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#aa3000] text-[18px]">
                  confirmation_number
                </span>
                Film Roll Code Stamp
              </label>

              <button
                onClick={() => {
                  const nextState = !settings.showFilmCode
                  onSettingsChange({
                    showFilmCode: nextState,
                    filmCode: nextState && !settings.filmCode ? 'FILM_04_REV' : settings.filmCode,
                  })
                }}
                className={`w-9 h-5 rounded-full transition-colors relative flex items-center p-0.5 ${
                  settings.showFilmCode ? 'bg-[#aa3000]' : 'bg-[#e4e2dd]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                    settings.showFilmCode ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.showFilmCode ? (
              <div className="space-y-2 mt-2">
                <input
                  type="text"
                  value={settings.filmCode}
                  onChange={(e) => onSettingsChange({ filmCode: e.target.value })}
                  placeholder="Custom code (e.g. FILM_04_REV, POLA_600)"
                  className="w-full bg-[#fbf9f4] border border-[#e6beb2]/60 rounded-lg px-3 py-2 text-xs font-mono text-[#1b1c19] focus:outline-none focus:border-[#aa3000]"
                />
                <div className="flex gap-1.5 flex-wrap">
                  {['FILM_04_REV', 'POLA_600', 'SX-70', 'EXP_1998'].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => onSettingsChange({ filmCode: preset, showFilmCode: true })}
                      className="px-2 py-1 bg-[#f0eee9] hover:bg-[#ffdbd0]/50 text-[10px] font-mono text-[#5c4037] rounded-md border border-[#e6beb2]/40"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-[#916f65]">
                No film code stamp on frame.
              </p>
            )}
          </div>

          {/* 4. Masking Tape Chip */}
          <div className="space-y-2 bg-white p-4 rounded-xl border border-[#e6beb2]/40">
            <div className="flex items-center justify-between">
              <label className="font-['Manrope'] font-bold text-xs text-[#1b1c19] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#aa3000] text-[18px]">label</span>
                Vintage Masking Tape Sticker
              </label>

              <button
                onClick={() => onSettingsChange({ showTape: !settings.showTape })}
                className={`w-9 h-5 rounded-full transition-colors relative flex items-center p-0.5 ${
                  settings.showTape ? 'bg-[#aa3000]' : 'bg-[#e4e2dd]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                    settings.showTape ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.showTape ? (
              <div className="mt-2">
                <input
                  type="text"
                  value={settings.tapeText}
                  onChange={(e) => onSettingsChange({ tapeText: e.target.value })}
                  placeholder="Tape label text"
                  className="w-full bg-[#fbf9f4] border border-[#e6beb2]/60 rounded-lg px-3 py-2 text-xs font-mono text-[#1b1c19] focus:outline-none focus:border-[#aa3000]"
                />
              </div>
            ) : (
              <p className="text-[11px] text-[#916f65]">
                Tape sticker hidden.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 4. Frame & Card Styling Tab */}
      {activeTab === 'frame' && (
        <div className="flex flex-col gap-5">
          {/* Aspect Ratio */}
          <div className="space-y-2">
            <label className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#5c4037]">
              Cutout Proportions
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onSettingsChange({ aspectRatio: 'classic' })}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-['Manrope'] font-bold transition-all ${
                  settings.aspectRatio === 'classic'
                    ? 'bg-[#ffdbd0]/40 border-[#aa3000] text-[#aa3000]'
                    : 'bg-white border-[#e6beb2]/40 text-[#5c4037] hover:bg-[#f0eee9]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">crop_portrait</span>
                Classic (4:5)
              </button>

              <button
                onClick={() => onSettingsChange({ aspectRatio: 'square' })}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-['Manrope'] font-bold transition-all ${
                  settings.aspectRatio === 'square'
                    ? 'bg-[#ffdbd0]/40 border-[#aa3000] text-[#aa3000]'
                    : 'bg-white border-[#e6beb2]/40 text-[#5c4037] hover:bg-[#f0eee9]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">crop_square</span>
                Square (1:1)
              </button>
            </div>
          </div>

          {/* Paper Tone */}
          <div className="space-y-2">
            <label className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#5c4037]">
              Paper Finish
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => onSettingsChange({ frameTone: 'warm-white' })}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 text-[11px] font-['Manrope'] font-semibold transition-all ${
                  settings.frameTone === 'warm-white'
                    ? 'border-[#aa3000] ring-1 ring-[#aa3000] bg-white'
                    : 'border-[#e6beb2]/40 bg-white hover:bg-[#f0eee9]'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-[#FBF9F4] border border-black/15 shadow-2xs" />
                Warm White
              </button>

              <button
                onClick={() => onSettingsChange({ frameTone: 'aged-cream' })}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 text-[11px] font-['Manrope'] font-semibold transition-all ${
                  settings.frameTone === 'aged-cream'
                    ? 'border-[#aa3000] ring-1 ring-[#aa3000] bg-white'
                    : 'border-[#e6beb2]/40 bg-white hover:bg-[#f0eee9]'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-[#F5EFE1] border border-black/15 shadow-2xs" />
                Aged Cream
              </button>

              <button
                onClick={() => onSettingsChange({ frameTone: 'noir-black' })}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 text-[11px] font-['Manrope'] font-semibold transition-all ${
                  settings.frameTone === 'noir-black'
                    ? 'border-[#aa3000] ring-1 ring-[#aa3000] bg-white'
                    : 'border-[#e6beb2]/40 bg-white hover:bg-[#f0eee9]'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-[#1F1E1D] border border-black/15 shadow-2xs" />
                Noir Black
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Inspiration / Sample Photos Tab */}
      {activeTab === 'samples' && (
        <div className="flex flex-col gap-3">
          <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-widest text-[#5c4037]">
            Try a Vintage Photo
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SAMPLE_PHOTOS.map((sample) => (
              <button
                key={sample.id}
                onClick={() => {
                  onSettingsChange({
                    imageSrc: sample.url,
                    filmStockId: sample.filmStockId,
                    zoom: 1,
                    panX: 0,
                    panY: 0,
                  })
                }}
                className="flex items-center gap-3 p-2.5 rounded-xl border border-[#e6beb2]/40 bg-white hover:bg-[#ffdbd0]/20 hover:border-[#aa3000] text-left transition-all group"
              >
                <img
                  src={sample.url}
                  alt={sample.title}
                  className="w-12 h-12 rounded-lg object-cover group-hover:scale-105 transition-transform"
                />
                <div className="flex flex-col overflow-hidden">
                  <span className="font-['Manrope'] font-bold text-xs text-[#1b1c19] truncate">
                    {sample.title}
                  </span>
                  <span className="text-[11px] text-[#916f65] truncate">
                    Load Photo (Clean Frame)
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Action Buttons */}
      <div className="pt-4 border-t border-[#e6beb2]/40 flex flex-col sm:flex-row gap-3">
        {/* Save & Export Button */}
        <button
          onClick={onSavePrint}
          disabled={isExporting || !settings.imageSrc}
          className="flex-1 py-4 px-6 rounded-xl bg-[#aa3000] hover:bg-[#852400] disabled:bg-[#dcdad5] text-white font-['JetBrains_Mono'] text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
        >
          {isExporting ? (
            <>
              <span className="material-symbols-outlined text-[20px] animate-spin">
                progress_activity
              </span>
              Developing High-Res Print...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]">download</span>
              Save Print (300 DPI)
            </>
          )}
        </button>

        {/* Upload Personal Photo */}
        <button
          onClick={onUploadClick}
          className="py-4 px-5 rounded-xl bg-white hover:bg-[#f0eee9] text-[#1b1c19] font-['JetBrains_Mono'] text-xs uppercase tracking-wider border border-[#e6beb2] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px] text-[#aa3000]">
            add_photo_alternate
          </span>
          Upload Photo
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          className="p-4 rounded-xl bg-[#f0eee9] hover:bg-[#eae8e3] text-[#5c4037] hover:text-[#aa3000] transition-colors flex items-center justify-center"
          title="Reset to Defaults"
        >
          <span className="material-symbols-outlined text-[20px]">restart_alt</span>
        </button>
      </div>
    </div>
  )
}
