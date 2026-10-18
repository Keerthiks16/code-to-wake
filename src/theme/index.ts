// ============================================================
// CODE TO WAKE — Design System / Theme (Cybernetic Velocity)
// Adapted from Stitch Generated Design System
// ============================================================
import { Platform } from 'react-native';

export const Colors = {
  // Primary palette — Deep electric blue → Vivid purple gradient
  primary: '#6C63FF',
  primaryLight: '#C4C0FF',
  primaryDark: '#4A42E0',
  primaryContainer: '#8781FF',
  primaryGlow: 'rgba(108, 99, 255, 0.35)',

  // Accent / Secondary — Neon cyan for highlights & telemetry
  accent: '#00D9FF',
  accentLight: '#AEECFF',
  accentDark: '#00A8CC',
  accentGlow: 'rgba(0, 217, 255, 0.25)',
  secondary: '#AEECFF',
  secondaryContainer: '#00D9FF',

  // Tertiary — Emerald green for compilation & success
  tertiary: '#00E475',
  tertiaryContainer: '#00A754',
  success: '#00E475',
  successDark: '#00C853',
  successGlow: 'rgba(0, 228, 117, 0.2)',

  // Error & Danger
  error: '#FF5252',
  errorDark: '#FF1744',
  errorLight: '#FFB4AB',
  errorGlow: 'rgba(255, 82, 82, 0.2)',
  warning: '#FFD740',
  warningDark: '#FFC400',

  // Difficulty colors
  easy: '#00E475',
  medium: '#FFD740',
  hard: '#FF5252',

  // Challenge type colors
  mcq: '#6C63FF',
  output_prediction: '#00D9FF',
  code_puzzle: '#FF6B9D',
  dsa: '#FFD740',
  debugging: '#FF5252',
  system_design: '#00E475',

  // Dark theme backgrounds (Layered depth matching Stitch)
  bg: '#0A0A1A',
  bgElevated: '#121222',
  bgCard: '#1A1A2B',
  bgCardHover: '#29283A',
  bgInput: '#16163A',
  bgOverlay: 'rgba(10, 10, 26, 0.85)',
  surfaceContainerLowest: '#0C0C1D',
  surfaceContainerLow: '#1A1A2B',
  surfaceContainer: '#1E1E2F',
  surfaceContainerHigh: '#29283A',
  surfaceContainerHighest: '#333345',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#C7C4D8',
  textMuted: '#6F7098',
  textInverse: '#0A0A1A',

  // Borders & Outlines
  border: '#2A2A5A',
  borderLight: '#3A3A6A',
  borderAccent: 'rgba(108, 99, 255, 0.4)',
  outline: '#918FA1',
  outlineVariant: '#464555',

  // Gradients (used as array pairs)
  gradientPrimary: ['#6C63FF', '#8B5CF6'],
  gradientAccent: ['#00D9FF', '#0099CC'],
  gradientDanger: ['#FF5252', '#FF1744'],
  gradientSuccess: ['#00E475', '#00C853'],
  gradientCard: ['#1E1E2F', '#121222'],
  gradientHero: ['#1E1E2F', '#141432'],
  gradientButton: ['#8781FF', '#00D9FF'],
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 64,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 48,
  hero: 64,
} as const;

export const FontFamily = {
  regular: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  medium: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  semiBold: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  bold: Platform.OS === 'ios' ? 'System' : 'sans-serif-condensed',
  black: Platform.OS === 'ios' ? 'System' : 'sans-serif-black',
  mono: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  monoBold: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
} as const;

export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  large: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  glow: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  neonCyan: {
    shadowColor: '#00D9FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
} as const;

export const ChallengeTypeLabels: Record<string, string> = {
  mcq: 'MCQ',
  output_prediction: 'Output Prediction',
  code_puzzle: 'Code Puzzle',
  dsa: 'DSA Problem',
  debugging: 'Debug Challenge',
  system_design: 'System Design',
};

export const ChallengeTypeIcons: Record<string, string> = {
  mcq: '📝',
  output_prediction: '🔍',
  code_puzzle: '🧩',
  dsa: '🧮',
  debugging: '🐛',
  system_design: '🏗️',
};

export const DifficultyLabels: Record<string, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};
