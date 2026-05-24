import { create } from 'zustand';
import * as Keychain from 'react-native-keychain';

interface NativeState {
  token: string | null;
  user: any | null;
  balance: number;
  login: (token: string, user: any) => Promise<void>;
  logout: () => Promise<void>;
  setBalance: (amount: number) => void;
}

export const useNativeStore = create<NativeState>((set) => ({
  token: null,
  user: null,
  balance: 25000.0,

  login: async (token, user) => {
    await Keychain.setGenericPassword('auth_token', token, {
      service: 'com.auctiox.auth'
    });
    set({ token, user });
  },

  logout: async () => {
    await Keychain.resetGenericPassword({ service: 'com.auctiox.auth' });
    set({ token: null, user: null });
  },

  setBalance: (balance) => set({ balance })
}));
