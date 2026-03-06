export const lightTheme = {
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceVariant: '#F0F0F5',
  primary: '#6C5CE7',
  primaryLight: '#A29BFE',
  secondary: '#FDCB6E',
  accent: '#00CEC9',
  text: '#2D3436',
  textSecondary: '#636E72',
  textTertiary: '#B2BEC3',
  border: '#E0E0E0',
  error: '#FF7675',
  success: '#00B894',
  warning: '#FDCB6E',
  shadow: 'rgba(0, 0, 0, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
};

export const darkTheme = {
  background: '#1A1A2E',
  surface: '#16213E',
  surfaceVariant: '#0F3460',
  primary: '#A29BFE',
  primaryLight: '#6C5CE7',
  secondary: '#FDCB6E',
  accent: '#00CEC9',
  text: '#ECEDEE',
  textSecondary: '#A0A4A8',
  textTertiary: '#636E72',
  border: '#2D3748',
  error: '#FF7675',
  success: '#00B894',
  warning: '#FDCB6E',
  shadow: 'rgba(0, 0, 0, 0.3)',
  overlay: 'rgba(0, 0, 0, 0.7)',
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 34,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export type Theme = typeof lightTheme;
