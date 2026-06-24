export type CategoryType =
  | 'tiki-bar'
  | 'mid-century-lodging'
  | 'vintage-diner'
  | 'roadside-attraction'
  | 'other';

export interface Listing {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zip?: string;
  country: string;
  latitude: number;
  longitude: number;
  phone?: string;
  website?: string;
  email?: string;
  hours?: string;
  category: CategoryType;
  images: string[];
  thumbnail?: string;
  tags: string[];
  featured: boolean;
  dateAdded: string;
  instagram?: string;
  facebook?: string;
}

export interface UserPlace {
  listingId: string;
  isFavorite: boolean;
  hasVisited: boolean;
  visitedAt?: string;
  notes?: string;
}

export interface FilterState {
  category?: CategoryType;
  searchQuery: string;
  showFavoritesOnly: boolean;
  showVisitedOnly: boolean;
  stateFilter?: string;
}
