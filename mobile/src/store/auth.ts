import { create } from 'zustand';

import { fetchMe, logoutAccount } from '@/services/api/auth';
import { clearTokens, readAccessToken } from '@/services/api/client';
import type { UserPublic } from '@/types/auth';

type AuthState = {
  ready: boolean;
  user: UserPublic | null;
  hydrate: () => Promise<void>;
  setUser: (user: UserPublic | null) => void;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  ready: false,
  user: null,
  hydrate: async () => {
    const token = await readAccessToken();
    if (!token) {
      set({ ready: true, user: null });
      return;
    }
    try {
      const user = await fetchMe();
      set({ ready: true, user });
    } catch {
      await clearTokens();
      set({ ready: true, user: null });
    }
  },
  setUser: (user) => set({ user }),
  signOut: async () => {
    await logoutAccount();
    set({ user: null });
  },
}));
