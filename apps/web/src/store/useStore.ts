import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  kycVerified: boolean;
}

interface StoreState {
  token: string | null;
  user: User | null;
  balance: number;
  activeAuctions: any[];
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  setBalance: (amount: number) => void;
  addBalance: (amount: number) => void;
  setActiveAuctions: (auctions: any[]) => void;
  updateAuctionBid: (auctionId: string, highestBid: number, highestBidderId: string, highestBidderName: string, endTime?: string) => void;
}

export const useStore = create<StoreState>((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null,
  balance: 25000.0, // Mock initial wallet balance of $25,000 for local demo
  activeAuctions: [],

  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null });
  },

  setBalance: (balance) => set({ balance }),

  addBalance: (amount) => set((state) => ({ balance: state.balance + amount })),

  setActiveAuctions: (activeAuctions) => set({ activeAuctions }),

  updateAuctionBid: (auctionId, highestBid, highestBidderId, highestBidderName, endTime) => {
    set((state) => ({
      activeAuctions: state.activeAuctions.map((auction) => {
        if (auction.id === auctionId) {
          return {
            ...auction,
            currentHighestBid: highestBid,
            highestBidderId,
            highestBidder: { id: highestBidderId, name: highestBidderName },
            ...(endTime ? { endTime } : {})
          };
        }
        return auction;
      })
    }));
  }
}));
