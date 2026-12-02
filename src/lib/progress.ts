import { create } from "zustand";
import { persist } from "zustand/middleware";

type Flags = Record<string, true>;

type ProgressState = {
  opened: Flags;
  done: Flags;
  notes: Record<string, string>;
  subscribed: boolean;
  seenHint: boolean;
  markOpened: (key: string) => void;
  markDone: (key: string) => void;
  markUndone: (key: string) => void;
  setNote: (key: string, text: string) => void;
  setSubscribed: (value: boolean) => void;
  dismissHint: () => void;
  resetProgress: () => void;
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      opened: {},
      done: {},
      notes: {},
      subscribed: false,
      seenHint: false,
      markOpened: (key) =>
        set((state) => ({ opened: { ...state.opened, [key]: true } })),
      markDone: (key) =>
        set((state) => ({
          done: { ...state.done, [key]: true },
          opened: { ...state.opened, [key]: true },
        })),
      markUndone: (key) =>
        set((state) => {
          const done = { ...state.done };
          delete done[key];
          return { done };
        }),
      setNote: (key, text) =>
        set((state) => ({ notes: { ...state.notes, [key]: text.slice(0, 280) } })),
      setSubscribed: (subscribed) => set({ subscribed }),
      dismissHint: () => set({ seenHint: true }),
      resetProgress: () => set({ opened: {}, done: {}, notes: {} }),
    }),
    { name: "veresk-progress", skipHydration: true },
  ),
);
