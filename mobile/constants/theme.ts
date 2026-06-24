export const COLORS = {
  primary: '#1E5C3A',
  primaryDark: '#0D3320',
  primaryLight: '#2E7D52',
  accent: '#C8A43C',
  accentLight: '#F0D060',
  accentDark: '#9A7B28',
  background: '#FBF0E0',
  surface: '#FFFFFF',
  surfaceWarm: '#FFF8EC',
  text: '#2C1810',
  textSecondary: '#6B4C3B',
  textLight: '#9E7B6B',
  textInverse: '#FFFFFF',
  border: '#E8D5B5',
  borderLight: '#F5E8D0',
  coral: '#E5673A',
  coralLight: '#FF8C5A',
  ocean: '#2176AE',
  sand: '#D4A96A',
  tabBar: '#0D3320',
  tabBarActive: '#C8A43C',
  tabBarInactive: '#6B9B7E',
  error: '#D32F2F',
  success: '#388E3C',
  overlay: 'rgba(13, 51, 32, 0.75)',
  mapOverlay: 'rgba(13, 51, 32, 0.9)',
};

export const CATEGORY_COLORS: Record<string, string> = {
  'tiki-bar': '#E5673A',
  'mid-century-lodging': '#2176AE',
  'vintage-diner': '#C8A43C',
  'roadside-attraction': '#1E5C3A',
  other: '#9E7B6B',
};

export const CATEGORY_LABELS: Record<string, string> = {
  'tiki-bar': 'Tiki Bar',
  'mid-century-lodging': 'Mid-Century Lodging',
  'vintage-diner': 'Vintage Diner',
  'roadside-attraction': 'Roadside Stop',
  other: 'Other',
};

export const CATEGORY_ICONS: Record<string, string> = {
  'tiki-bar': '🍹',
  'mid-century-lodging': '🏨',
  'vintage-diner': '🍔',
  'roadside-attraction': '🛣️',
  other: '📍',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
};

export const SHADOW = {
  sm: {
    shadowColor: '#2C1810',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#2C1810',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#2C1810',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
};
