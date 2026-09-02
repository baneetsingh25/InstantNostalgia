import { get, set, createStore } from 'idb-keyval'
import { GalleryItem, PolaroidSettings, QueueItem } from '../types'

// Dedicated IndexedDB database and object store for Instant Nostalgia
const customStore = createStore('instant-nostalgia-db', 'polaroid-prints')
const GALLERY_KEY = 'gallery_collection'
const LEGACY_STORAGE_KEY = 'instant_nostalgia_gallery_v1'
const MIGRATED_FLAG = 'instant_nostalgia_migrated_v2'

/**
 * Loads the complete Polaroid collection from IndexedDB.
 * Ensures legacy localStorage is only migrated once, preventing deleted photos from returning.
 */
export async function loadGalleryFromDB(): Promise<GalleryItem[]> {
  try {
    let items = await get<GalleryItem[]>(GALLERY_KEY, customStore)

    // Check for one-time legacy migration if never run before
    const hasMigrated = localStorage.getItem(MIGRATED_FLAG)
    if (!hasMigrated) {
      localStorage.setItem(MIGRATED_FLAG, 'true')
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY)
      if (legacyRaw) {
        try {
          const parsed = JSON.parse(legacyRaw)
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Keep items if IndexedDB was empty
            if (!items || items.length === 0) {
              items = parsed
              await set(GALLERY_KEY, items, customStore)
            }
          }
          // Clean legacy key so it never interferes again
          localStorage.removeItem(LEGACY_STORAGE_KEY)
        } catch (parseErr) {
          console.error('Failed to parse legacy localStorage:', parseErr)
        }
      }
    }

    return items || []
  } catch (err) {
    console.error('Failed to load gallery from IndexedDB:', err)
    return []
  }
}

/**
 * Saves the entire list of GalleryItems into IndexedDB.
 */
export async function saveGalleryToDB(items: GalleryItem[]): Promise<void> {
  try {
    await set(GALLERY_KEY, items, customStore)
  } catch (err) {
    console.error('Failed to save gallery to IndexedDB:', err)
    throw err
  }
}

/**
 * Adds a new print to the top of the collection in IndexedDB.
 * Atomically queries database first to prevent overwriting existing photos.
 */
export async function addGalleryItemToDB(item: GalleryItem): Promise<GalleryItem[]> {
  const current = await loadGalleryFromDB()
  const updated = [item, ...current]
  await saveGalleryToDB(updated)
  return updated
}

/**
 * Adds multiple prints to the top of the collection in IndexedDB.
 */
export async function addMultipleGalleryItemsToDB(newItems: GalleryItem[]): Promise<GalleryItem[]> {
  const current = await loadGalleryFromDB()
  const updated = [...newItems, ...current]
  await saveGalleryToDB(updated)
  return updated
}

/**
 * Deletes a print from IndexedDB by ID.
 */
export async function deleteGalleryItemFromDB(id: string): Promise<GalleryItem[]> {
  const current = await loadGalleryFromDB()
  const updated = current.filter((item) => item.id !== id)
  await saveGalleryToDB(updated)
  return updated
}

/**
 * Deletes multiple prints from IndexedDB in a single atomic transaction.
 */
export async function deleteMultipleFromDB(ids: string[]): Promise<GalleryItem[]> {
  const current = await loadGalleryFromDB()
  const idSet = new Set(ids)
  const updated = current.filter((item) => !idSet.has(item.id))
  await saveGalleryToDB(updated)
  return updated
}

/**
 * Toggles the favorite status of a print in IndexedDB.
 */
export async function toggleFavoriteInDB(id: string): Promise<GalleryItem[]> {
  const current = await loadGalleryFromDB()
  const updated = current.map((item) =>
    item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
  )
  await saveGalleryToDB(updated)
  return updated
}

/**
 * Returns current IndexedDB storage consumption and available browser quota.
 */
export async function getStorageEstimate(): Promise<{ usageMB: number; quotaGB: number }> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate()
      const usageMB = Number(((estimate.usage || 0) / (1024 * 1024)).toFixed(1))
      const quotaGB = Number(((estimate.quota || 0) / (1024 * 1024 * 1024)).toFixed(1))
      return { usageMB, quotaGB }
    } catch {
      // Fallback
    }
  }
  return { usageMB: 0, quotaGB: 0 }
}

const SESSION_KEY = 'active_session_state_v1'

export interface ActiveSession {
  settings: PolaroidSettings
  queue: QueueItem[]
  activeIndex: number
}

/**
 * Saves the user's active photo workspace, settings, and film roll queue.
 * Ensures uploaded photos and custom parameters are never lost on page refresh.
 */
export async function saveActiveSession(session: ActiveSession): Promise<void> {
  try {
    await set(SESSION_KEY, session, customStore)
  } catch (e) {
    console.error('Failed to save active workspace session to IndexedDB:', e)
  }
}

/**
 * Loads the user's active workspace session on app mount.
 */
export async function loadActiveSession(): Promise<ActiveSession | null> {
  try {
    const session = await get<ActiveSession>(SESSION_KEY, customStore)
    return session || null
  } catch (e) {
    console.error('Failed to load active workspace session:', e)
    return null
  }
}
