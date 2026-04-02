import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

// ─── Color Palettes ───────────────────────────────────────────────────────────
const lightColors = {
  // Backgrounds
  background: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F0F1F7',
  card: '#FFFFFF',

  // Primary
  primary: '#6C63FF',
  primaryLight: '#EAE8FF',
  primaryDark: '#4B44CC',

  // Accent
  accent: '#FF6B9D',
  accentLight: '#FFE8F2',

  // Success / Warning / Error
  success: '#22C55E',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',

  // Text
  text: '#1A1B2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Borders & dividers
  border: '#E5E7EB',
  divider: '#F3F4F6',

  // Tab bar
  tabBar: '#FFFFFF',
  tabBarBorder: '#E5E7EB',
  tabActive: '#6C63FF',
  tabInactive: '#9CA3AF',

  // Charts
  chartPrimary: '#6C63FF',
  chartSecondary: '#FF6B9D',
  chartGradientFrom: '#6C63FF',
  chartGradientTo: '#8B83FF',
};

const darkColors = {
  // Backgrounds
  background: '#0F0F1A',
  surface: '#1A1B2E',
  surfaceVariant: '#242538',
  card: '#1E1F33',

  // Primary
  primary: '#8B83FF',
  primaryLight: '#2A2850',
  primaryDark: '#6C63FF',

  // Accent
  accent: '#FF8DB5',
  accentLight: '#3A1525',

  // Status
  success: '#4ADE80',
  successLight: '#052E16',
  warning: '#FCD34D',
  warningLight: '#292500',
  error: '#F87171',
  errorLight: '#330000',

  // Text
  text: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textMuted: '#6B7280',
  textInverse: '#1A1B2E',

  // Borders & dividers
  border: '#2D2E4A',
  divider: '#242538',

  // Tab bar
  tabBar: '#1A1B2E',
  tabBarBorder: '#2D2E4A',
  tabActive: '#8B83FF',
  tabInactive: '#6B7280',

  // Charts
  chartPrimary: '#8B83FF',
  chartSecondary: '#FF8DB5',
  chartGradientFrom: '#6C63FF',
  chartGradientTo: '#8B83FF',
};

// ─── Category Colors ──────────────────────────────────────────────────────────
export const CATEGORY_COLORS = {
  Food: '#FF6B6B',
  Transport: '#4ECDC4',
  Shopping: '#A55EEA',
  Entertainment: '#FFA502',
  Health: '#26de81',
  Education: '#45B7D1',
  Utilities: '#778CA3',
  Rent: '#FC5C65',
  Travel: '#FD9644',
  Other: '#A4B0BE',
};

// ─── Theme Context ────────────────────────────────────────────────────────────
const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemScheme === 'dark');

  useEffect(() => {
    setIsDark(systemScheme === 'dark');
  }, [systemScheme]);

  const toggleTheme = () => setIsDark((prev) => !prev);
  const colors = isDark ? darkColors : lightColors;
  const theme = isDark ? 'dark' : 'light';

  return (
    <ThemeContext.Provider value={{ colors, isDark, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
