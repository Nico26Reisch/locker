import { deleteFile, clearFiles } from "./storage";

export interface Drop {
  id: string;
  type: "image" | "link" | "text" | "audio" | "file" | "video";
  content: string | null;
  file_url: string | null;
  metadata: Record<string, any>;
  created_at: string;
  is_archived: boolean;
}

const STORAGE_KEY = "locker_drops";
const RETENTION_KEY = "locker_retention";

function getDrops(): Drop[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDrops(drops: Drop[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drops));
}

export function getRetentionDays(): number {
  const stored = localStorage.getItem(RETENTION_KEY);
  if (stored === "never") return Infinity;
  return stored ? parseInt(stored) : 28;
}

export function setRetentionDays(days: number | "never") {
  localStorage.setItem(RETENTION_KEY, String(days));
}

export function getAllDrops(): Drop[] {
  const retention = getRetentionDays();
  let drops = getDrops().filter((d) => !d.is_archived);

  if (retention !== Infinity) {
    const cutoff = Date.now() - retention * 24 * 60 * 60 * 1000;
    const active = drops.filter((d) => new Date(d.created_at).getTime() > cutoff);
    if (active.length !== drops.length) {
      const removedDrops = drops.filter((d) => new Date(d.created_at).getTime() <= cutoff);
      removedDrops.forEach((d) => {
        if (d.file_url?.startsWith("idb://")) deleteFile(d.file_url.slice(6));
      });
      const allDrops = getDrops();
      const activeIds = new Set(active.map((d) => d.id));
      saveDrops(allDrops.filter((d) => activeIds.has(d.id) || d.is_archived));
      drops = active;
    }
  }

  return drops.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function addDrop(drop: Omit<Drop, "id" | "created_at" | "is_archived">, id?: string): Drop {
  const newDrop: Drop = {
    ...drop,
    id: id || crypto.randomUUID(),
    created_at: new Date().toISOString(),
    is_archived: false,
  };
  const drops = getDrops();
  drops.push(newDrop);
  saveDrops(drops);
  return newDrop;
}

export function deleteDrop(id: string) {
  const drop = getDrops().find((d) => d.id === id);
  if (drop?.file_url?.startsWith("idb://")) deleteFile(drop.file_url.slice(6));
  saveDrops(getDrops().filter((d) => d.id !== id));
}

export function deleteDrops(ids: string[]) {
  const set = new Set(ids);
  const drops = getDrops();
  drops.filter((d) => set.has(d.id) && d.file_url?.startsWith("idb://")).forEach((d) => deleteFile(d.file_url!.slice(6)));
  saveDrops(drops.filter((d) => !set.has(d.id)));
}

export function clearAllDrops() {
  saveDrops([]);
  clearFiles();
}

export function getOldDrops(olderThanDays: number): Drop[] {
  const cutoff = Date.now() - olderThanDays * 24 * 60 * 60 * 1000;
  return getDrops()
    .filter((d) => !d.is_archived && new Date(d.created_at).getTime() < cutoff)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export function fileToDataUrl(file: File, onProgress?: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    reader.onload = () => {
      onProgress?.(100);
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getFileType(file: File): Drop["type"] {
  if (file.type.startsWith("image")) return "image";
  if (file.type.startsWith("video")) return "video";
  if (file.type.startsWith("audio")) return "audio";
  return "file";
}
