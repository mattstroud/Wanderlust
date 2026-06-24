import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPlace } from '@/types';

interface StoreState {
  userPlaces: Record<string, UserPlace>;
  toggleFavorite: (listingId: string) => void;
  toggleVisited: (listingId: string) => void;
  setNote: (listingId: string, note: string) => void;
  getUserPlace: (listingId: string) => UserPlace | undefined;
  getFavoriteIds: () => string[];
  getVisitedIds: () => string[];
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      userPlaces: {},

      toggleFavorite: (listingId) =>
        set((state) => {
          const existing = state.userPlaces[listingId] ?? {
            listingId,
            isFavorite: false,
            hasVisited: false,
          };
          return {
            userPlaces: {
              ...state.userPlaces,
              [listingId]: { ...existing, isFavorite: !existing.isFavorite },
            },
          };
        }),

      toggleVisited: (listingId) =>
        set((state) => {
          const existing = state.userPlaces[listingId] ?? {
            listingId,
            isFavorite: false,
            hasVisited: false,
          };
          const nowVisited = !existing.hasVisited;
          return {
            userPlaces: {
              ...state.userPlaces,
              [listingId]: {
                ...existing,
                hasVisited: nowVisited,
                visitedAt: nowVisited ? new Date().toISOString() : undefined,
              },
            },
          };
        }),

      setNote: (listingId, note) =>
        set((state) => {
          const existing = state.userPlaces[listingId] ?? {
            listingId,
            isFavorite: false,
            hasVisited: false,
          };
          return {
            userPlaces: {
              ...state.userPlaces,
              [listingId]: { ...existing, notes: note },
            },
          };
        }),

      getUserPlace: (listingId) => get().userPlaces[listingId],

      getFavoriteIds: () =>
        Object.values(get().userPlaces)
          .filter((p) => p.isFavorite)
          .map((p) => p.listingId),

      getVisitedIds: () =>
        Object.values(get().userPlaces)
          .filter((p) => p.hasVisited)
          .map((p) => p.listingId),
    }),
    {
      name: 'tikiwanderlust-user-places',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
