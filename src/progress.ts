export interface RoomStats {
  elapsedMs: number;
  undos: number;
  resets: number;
  solved: boolean;
}

export interface Progress {
  levelId: string | null;
  roomStats: Record<string, RoomStats>;
}

const STORAGE_KEY = 'racines:progress:v1';

const toCount = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0;

/** Relit la progression ; les salles inconnues ou absentes repartent de zéro. */
export function loadProgress(levelIds: string[]): Progress {
  let saved: Partial<Progress> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    // Stockage indisponible ou contenu illisible : partie neuve.
  }
  const roomStats: Record<string, RoomStats> = {};
  for (const id of levelIds) {
    const s = saved?.roomStats?.[id];
    roomStats[id] = {
      elapsedMs: toCount(s?.elapsedMs),
      undos: toCount(s?.undos),
      resets: toCount(s?.resets),
      solved: s?.solved === true,
    };
  }
  const levelId = saved?.levelId;
  return {
    levelId: levelId && levelIds.includes(levelId) ? levelId : null,
    roomStats,
  };
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Stockage indisponible : on joue sans sauvegarde.
  }
}
