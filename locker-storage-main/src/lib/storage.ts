// IndexedDB wrapper for storing large files (videos, audio, images)
const DB_NAME = "locker_files";
const STORE_NAME = "files";
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFile(id: string, blob: Blob): Promise<string> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve(`idb://${id}`);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getFile(id: string): Promise<Blob | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteFile(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearFiles(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Convert a File to a Blob URL via IndexedDB for large files, or data URL for small ones
export async function storeFile(
  file: File,
  dropId: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  onProgress?.(10);
  const blob = new Blob([await file.arrayBuffer()], { type: file.type });
  onProgress?.(50);
  const url = await saveFile(dropId, blob);
  onProgress?.(100);
  return url;
}

// Resolve an idb:// URL to a blob URL for playback
const blobUrlCache = new Map<string, string>();

export async function resolveFileUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  if (!url.startsWith("idb://")) return url;

  const id = url.slice(6);
  if (blobUrlCache.has(id)) return blobUrlCache.get(id)!;

  const blob = await getFile(id);
  if (!blob) return null;
  const blobUrl = URL.createObjectURL(blob);
  blobUrlCache.set(id, blobUrl);
  return blobUrl;
}
