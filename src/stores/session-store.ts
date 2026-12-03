import { create } from 'zustand';

type SessionState = {
  pinEnabled: boolean;
  onboardingCompleted: boolean;
  isLocked: boolean;
  hasInitialized: boolean;
  backgroundedAt: number | null;
  hydrate: (input: { pinEnabled: boolean; onboardingCompleted: boolean }) => void;
  completeOnboarding: (pinEnabled: boolean) => void;
  unlock: () => void;
  lock: () => void;
  markBackgrounded: (at: number) => void;
  reset: () => void;
};

const initial = {
  pinEnabled: false,
  onboardingCompleted: false,
  isLocked: false,
  hasInitialized: false,
  backgroundedAt: null,
};

export const useSessionStore = create<SessionState>((set, get) => ({
  ...initial,
  hydrate: ({ pinEnabled, onboardingCompleted }) =>
    set({
      pinEnabled,
      onboardingCompleted,
      isLocked: pinEnabled && onboardingCompleted,
      hasInitialized: true,
      backgroundedAt: null,
    }),
  completeOnboarding: (pinEnabled) =>
    set({
      pinEnabled,
      onboardingCompleted: true,
      isLocked: false,
      hasInitialized: true,
      backgroundedAt: null,
    }),
  unlock: () => set({ isLocked: false }),
  lock: () => {
    if (get().pinEnabled && get().onboardingCompleted) set({ isLocked: true });
  },
  markBackgrounded: (at) => set({ backgroundedAt: at }),
  reset: () => set({ ...initial }),
}));
