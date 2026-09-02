import React, { useEffect, useRef, useState } from 'react'
import { PolaroidSettings } from '../types'
import { renderPolaroidToCanvas } from '../engine/polaroidRenderer'

interface PolaroidCanvasProps {
  settings: PolaroidSettings
  onSettingsChange: (newSettings: Partial<PolaroidSettings>) => void
  onDropImages?: (files: File[]) => void
  isDeveloping?: boolean
}

export const PolaroidCanvas: React.FC<PolaroidCanvasProps> = ({
  settings,
  onSettingsChange,
  onDropImages,
  isDeveloping = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [isCaptionFocused, setIsCaptionFocused] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })

  // Re-render canvas whenever settings change
  useEffect(() => {
    let isCancelled = false
    const updateCanvas = async () => {
      if (canvasRef.current) {
        await renderPolaroidToCanvas(canvasRef.current, settings, { 
          isExport: false,
          hideCaption: isCaptionFocused 
        })
      }
    }
    updateCanvas()
    return () => {
      isCancelled = true
    }
  }, [settings, isCaptionFocused])

  // 3D Tilt Effect on Mouse Move
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left // 0 to width
    const y = e.clientY - rect.top  // 0 to height

    const centerX = rect.width / 2
    const centerY = rect.height / 2

    // Max tilt +- 7 degrees
    const rotateX = ((y - centerY) / centerY) * -6
    const rotateY = ((x - centerX) / centerX) * 6

    setTilt({ x: rotateX, y: rotateY })

    // If panning photo
    if (isPanning) {
      const deltaX = ((e.clientX - panStart.x) / rect.width) * 60
      const deltaY = ((e.clientY - panStart.y) / rect.height) * 60
      onSettingsChange({
        panX: Math.max(-50, Math.min(50, settings.panX + deltaX)),
        panY: Math.max(-50, Math.min(50, settings.panY + deltaY)),
      })
      setPanStart({ x: e.clientX, y: e.clientY })
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    setIsPanning(false)
    setTilt({ x: 0, y: 0 })
  }

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (onDropImages) {
        onDropImages(Array.from(e.dataTransfer.files))
      }
    }
  }

  return (
    <div className="flex flex-col items-center justify-center relative w-full py-4">
      {/* 3D Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          transform: isHovered
            ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.015)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)',
          transition: isHovered ? 'transform 0.08s ease-out' : 'transform 0.4s ease-out',
        }}
        className={`relative cursor-pointer transition-shadow select-none group max-w-[340px] sm:max-w-[410px] w-full ${
          isDragging ? 'ring-4 ring-[#aa3000] ring-offset-4 ring-offset-[#fbf9f4]' : ''
        }`}
      >
        {/* Physical Drop Shadow */}
        <div 
          className={`relative rounded-sm overflow-hidden transition-all duration-300 ${
            isHovered ? 'polaroid-shadow-hover' : 'polaroid-shadow'
          }`}
        >
          {/* Main High-Res Render Canvas */}
          <canvas
            ref={canvasRef}
            className="w-full h-auto block rounded-sm pointer-events-none"
            style={{ imageRendering: 'auto' }}
          />

          {/* Chemical Development Flash Simulation */}
          <div
            className={`absolute inset-0 bg-white pointer-events-none transition-opacity duration-700 ease-out ${
              isDeveloping ? 'opacity-80' : 'opacity-0'
            }`}
          />

          {/* Drag Overlay */}
          {isDragging && (
            <div className="absolute inset-0 bg-[#aa3000]/20 backdrop-blur-sm flex flex-col items-center justify-center text-[#aa3000] font-bold font-['Manrope'] text-lg">
              <span className="material-symbols-outlined text-5xl mb-2 animate-bounce">
                download
              </span>
              Drop photo to develop
            </div>
          )}

          {/* Interactive In-Place Caption Editor (Single-Source Rendering: Canvas when idle, Input when editing) */}
          <div 
            className="absolute bottom-[8%] sm:bottom-[10%] left-6 right-6 flex items-center justify-center group/caption"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              value={isCaptionFocused ? (settings.caption || '') : ''}
              onFocus={() => {
                setIsCaptionFocused(true)
                if (!settings.showCaption) {
                  onSettingsChange({ showCaption: true })
                }
              }}
              onBlur={() => {
                setIsCaptionFocused(false)
                if (!settings.caption || settings.caption.trim().length === 0) {
                  onSettingsChange({ showCaption: false })
                }
              }}
              onChange={(e) => {
                const val = e.target.value
                onSettingsChange({ 
                  caption: val,
                  showCaption: val.trim().length > 0 
                })
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur()
                }
              }}
              placeholder={
                !settings.caption && isHovered
                  ? "✍️ Click to add caption..."
                  : ""
              }
              className={`w-full text-center bg-transparent border-b border-dashed border-transparent hover:border-[#916f65]/40 focus:border-[#aa3000] focus:outline-none font-['Caveat'] text-2xl sm:text-3xl leading-none transition-colors ${
                isCaptionFocused
                  ? (settings.frameTone === 'noir-black' ? 'text-white' : 'text-[#1b1c19]')
                  : 'text-transparent cursor-pointer'
              } ${
                settings.frameTone === 'noir-black' ? 'placeholder:text-stone-400' : 'placeholder:text-[#916f65]/70'
              }`}
            />
            {settings.showCaption && settings.caption && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onSettingsChange({ caption: '', showCaption: false })
                  setIsCaptionFocused(false)
                }}
                className="opacity-0 group-hover/caption:opacity-100 transition-opacity p-1 text-[#916f65] hover:text-[#aa3000]"
                title="Clear Caption"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Ambient Ground Shadow */}
        <div 
          className={`absolute -bottom-7 left-1/2 -translate-x-1/2 w-[85%] h-6 bg-black/15 blur-xl rounded-full -z-10 transition-opacity duration-300 ${
            isHovered ? 'opacity-30' : 'opacity-15'
          }`} 
        />
      </div>

      {/* Re-framing & Zoom Micro-Controls Bar */}
      {settings.imageSrc && (
        <div className="mt-6 flex items-center gap-3 bg-[#f0eee9] px-4 py-2 rounded-full border border-[#e6beb2]/40 shadow-sm text-xs font-['JetBrains_Mono'] text-[#5c4037]">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">crop</span>
            Reframe:
          </span>

          {/* Zoom Out */}
          <button
            onClick={() => onSettingsChange({ zoom: Math.max(1, (settings.zoom || 1) - 0.1) })}
            disabled={(settings.zoom || 1) <= 1}
            className="w-7 h-7 rounded-full bg-white flex items-center justify-center hover:bg-[#ffdbd0] text-[#aa3000] disabled:opacity-40 transition-colors shadow-2xs"
            title="Zoom Out"
          >
            <span className="material-symbols-outlined text-[16px]">remove</span>
          </button>

          <span className="w-9 text-center font-mono">
            {Math.round((settings.zoom || 1) * 100)}%
          </span>

          {/* Zoom In */}
          <button
            onClick={() => onSettingsChange({ zoom: Math.min(2.5, (settings.zoom || 1) + 0.1) })}
            disabled={(settings.zoom || 1) >= 2.5}
            className="w-7 h-7 rounded-full bg-white flex items-center justify-center hover:bg-[#ffdbd0] text-[#aa3000] disabled:opacity-40 transition-colors shadow-2xs"
            title="Zoom In"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>

          <div className="w-px h-4 bg-[#e6beb2]/60 mx-1" />

          {/* Reset Crop */}
          <button
            onClick={() => onSettingsChange({ zoom: 1, panX: 0, panY: 0 })}
            className="text-[11px] hover:text-[#aa3000] transition-colors underline"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  )
}
