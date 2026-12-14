import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LEVELS } from '../data/levels/levelsData';
import { RoomId } from '../data/worldMap';

export type AppView = 'intro' | 'explore' | 'level' | 'outro' | 'finale';
export type AudioMode = 'full' | 'sfx' | 'mute';

interface GameState {
  view: AppView;
  currentRoom: RoomId;
  activeLevelId: string;
  completedLevels: string[];
  hintTierByLevel: Record<string, number>;
  attemptsByLevel: Record<string, number>;
  audioMode: AudioMode;
  teacherMode: boolean;

  setView: (view: AppView) => void;
  navigateRoom: (room: RoomId) => void;
  openLevel: (levelId: string) => void;
  completeLevel: (levelId: string) => void;
  recordAttempt: (levelId: string) => void;
  unlockNextHint: (levelId: string) => void;
  setAudioMode: (mode: AudioMode) => void;
  toggleTeacherMode: () => void;
  unlockAllForDemo: () => void;
  resetProgress: () => void;
  exportProgressCode: () => string;
  importProgressCode: (code: string) => boolean;
}

function encodeBitmask(completed: string[]): string {
  let mask = 0;
  LEVELS.forEach((lvl, idx) => {
    if (completed.includes(lvl.id)) mask |= 1 << idx;
  });
  const body = mask.toString(36).toUpperCase().padStart(3, '0');
  const checksum = ((mask * 7 + 13) % 1296).toString(36).toUpperCase().padStart(2, '0');
  return `X${body}${checksum}`;
}

function decodeBitmask(raw: string): string[] | null {
  const code = raw.trim().toUpperCase();
  if (!/^X[0-9A-Z]{5}$/.test(code)) return null;
  const mask = parseInt(code.slice(1, 4), 36);
  const checksum = code.slice(4, 6);
  const expected = ((mask * 7 + 13) % 1296).toString(36).toUpperCase().padStart(2, '0');
  if (Number.isNaN(mask) || checksum !== expected) return null;
  return LEVELS.filter((_, idx) => (mask & (1 << idx)) !== 0).map((l) => l.id);
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      view: 'intro',
      currentRoom: 'grand_hall',
      activeLevelId: 'G3-1',
      completedLevels: [],
      hintTierByLevel: {},
      attemptsByLevel: {},
      audioMode: 'full',
      teacherMode: false,

      setView: (view) => set({ view }),

      navigateRoom: (room) => set({ currentRoom: room, view: 'explore' }),

      openLevel: (levelId) => set({ activeLevelId: levelId, view: 'level' }),

      completeLevel: (levelId) =>
        set((state) => ({
          completedLevels: state.completedLevels.includes(levelId)
            ? state.completedLevels
            : [...state.completedLevels, levelId],
        })),

      recordAttempt: (levelId) =>
        set((state) => ({
          attemptsByLevel: {
            ...state.attemptsByLevel,
            [levelId]: (state.attemptsByLevel[levelId] ?? 0) + 1,
          },
        })),

      unlockNextHint: (levelId) =>
        set((state) => {
          const current = state.hintTierByLevel[levelId] ?? 0;
          return {
            hintTierByLevel: {
              ...state.hintTierByLevel,
              [levelId]: Math.min(3, current + 1),
            },
          };
        }),

      setAudioMode: (audioMode) => set({ audioMode }),

      toggleTeacherMode: () => set((state) => ({ teacherMode: !state.teacherMode })),

      unlockAllForDemo: () =>
        set({
          completedLevels: LEVELS.map((l) => l.id),
          teacherMode: true,
        }),

      resetProgress: () =>
        set({
          view: 'explore',
          currentRoom: 'grand_hall',
          activeLevelId: 'G3-1',
          completedLevels: [],
          hintTierByLevel: {},
          attemptsByLevel: {},
        }),

      exportProgressCode: () => encodeBitmask(get().completedLevels),

      importProgressCode: (code) => {
        const parsed = decodeBitmask(code);
        if (!parsed) return false;
        set({ completedLevels: parsed, view: 'explore' });
        return true;
      },
    }),
    {
      name: 'christmas-science-escape-v2',
      version: 2,
    }
  )
);
