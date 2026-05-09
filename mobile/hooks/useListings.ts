import { useQuery } from '@tanstack/react-query';
import { fetchListings, fetchListing } from '@/services/wordpress';
import { Listing, FilterState } from '@/types';
import { distanceMiles } from '@/utils/distance';

export function useListings() {
  return useQuery({
    queryKey: ['listings'],
    queryFn: fetchListings,
    staleTime: 1000 * 60 * 15, // 15 minutes
    retry: 2,
  });
}

export function useListing(idOrSlug: string) {
  const { data: allListings } = useListings();

  return useQuery({
    queryKey: ['listing', idOrSlug],
    queryFn: async () => {
      // Try from cache first
      const cached = allListings?.find(
        (l) => l.id === idOrSlug || l.slug === idOrSlug,
      );
      if (cached) return cached;
      return fetchListing(idOrSlug);
    },
    enabled: !!idOrSlug,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFilteredListings(filters: FilterState) {
  const { data: listings = [], ...rest } = useListings();

  const filtered = listings.filter((l: Listing) => {
    if (filters.category && l.category !== filters.category) return false;
    if (filters.stateFilter && l.state !== filters.stateFilter) return false;
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const match =
        l.title.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.state.toLowerCase().includes(q) ||
        l.excerpt.toLowerCase().includes(q) ||
        l.tags.some((t) => t.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  return { data: filtered, ...rest };
}

export function useNearbyListings(
  userLat: number | null,
  userLng: number | null,
  radiusMiles = 50,
) {
  const { data: listings = [], ...rest } = useListings();

  if (!userLat || !userLng) return { data: [], ...rest };

  const nearby = listings
    .map((l: Listing) => ({
      ...l,
      distance: distanceMiles(userLat, userLng, l.latitude, l.longitude),
    }))
    .filter((l) => l.distance <= radiusMiles)
    .sort((a, b) => a.distance - b.distance);

  return { data: nearby, ...rest };
}
