# Instant Nostalgia Edition 📸🎞️

An analog Polaroid darkroom and photo development suite built with React, Vite, Tailwind CSS v4, and HTML5 Canvas.

![Instant Nostalgia](public/polaroid-icon.svg)

## ✨ Features

- **Tactile Polaroid Frame**: Authentic classic Polaroid geometry with light leaks, paper textures, 3D mouse tilt parallax, and customizable masking tape badges.
- **Curated Vintage Film Stocks**:
  - *Original Natural Spectrum*
  - *B&W Silver Gelatin 400*
  - *Warm Sepia (Golden Hour 1974)*
  - *90s Chrome Flash Disposable*
  - *Faded Pastel 1982*
  - *Moody Noir Cine*
- **Customizable Inscriptions**: Focus-synchronized handwritten cursive chin captions, `DD/MM/YYYY` stamp dates, retro film codes, and masking tape text.
- **35mm Film Negative Strip Queue**: Analog multi-photo film reel tray with sprocket perforations and one-click "Develop All Photos" batch processing.
- **High-Capacity Offline Storage**: IndexedDB database engine (`idb-keyval`) holding hundreds of high-res prints with active workspace session persistence across page refreshes.
- **Batch Export Suite**:
  - Download high-res master prints (2000×2440 at 300 DPI)
  - Compress entire collections into `.zip` archives via `jszip`
  - Generate 300 DPI 4-Up printable A4 contact sheets with scissor cutting guidelines
- **Desk Collage Gallery**: Interactive desk layout with organic tilt rotations, favorites, lightbox inspection, and atomic multi-selection batch management.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/baneetsingh25/InstantNostalgia.git

# Enter project directory
cd InstantNostalgia

# Install dependencies
npm install

# Start local development server
npm run dev
```

The application will be available at `http://localhost:5173/](https://instant-nostalgia.vercel.app`.

### Production Build

```bash
npm run build
```

The compiled assets will be in the `dist/` directory ready for deployment on Vercel, Netlify, or Cloudflare Pages.

## 🛠️ Tech Stack
- **Framework**: React 19 + TypeScript
- **Bundler**: Vite + `@tailwindcss/vite`
- **Styling**: Tailwind CSS v4
- **Graphics Pipeline**: Procedural 2D Canvas shader engine
- **Storage**: IndexedDB (`idb-keyval`)
- **Archiving**: JSZip
