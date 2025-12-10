// Constants for MoleCheck AI

// Brand Colors
export const COLORS = {
  // Primary
  primary: '#346EBF',
  primaryLight: '#5A8DD9',
  primaryDark: '#1E4D8F',

  // Secondary/Accent
  accent: '#FFB58A',
  accentDark: '#FF5A5F',

  // Neutrals
  background: '#F9F9FB',
  white: '#FFFFFF',
  black: '#1A1A1A',
  gray: {
    100: '#F5F5F7',
    200: '#E8E8EA',
    300: '#D1D1D6',
    400: '#AEAEB2',
    500: '#8E8E93',
    600: '#636366',
    700: '#48484A',
    800: '#3A3A3C',
    900: '#2C2C2E',
  },

  // Semantic
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#007AFF',

  // Risk levels
  risk: {
    low: '#34C759',
    monitor: '#FF9500',
    high: '#FF3B30',
  },
};

// Typography
export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
};

// Border Radius
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Pricing
export const PRICING = {
  monthly: {
    price: 9.99,
    label: '$9.99/month',
  },
  yearly: {
    price: 59.99,
    label: '$59.99/year',
    savings: 'Save 50%',
  },
};

// Free tier limits
export const FREE_TIER = {
  maxLesions: 1,
};

// Educational facts
export const SKIN_FACTS = [
  'Melanoma is the most dangerous form of skin cancer, but early detection leads to a 99% 5-year survival rate.',
  'The ABCDE rule helps identify suspicious moles: Asymmetry, Border, Color, Diameter, Evolving.',
  'Regular self-checks every month can help catch skin changes early.',
  'Fair-skinned individuals are at higher risk, but people of all skin tones can develop skin cancer.',
  'Most melanomas appear as new spots, not existing moles.',
  'UV exposure is the primary cause of skin cancer - always wear sunscreen!',
];

// API Configuration
export const API_CONFIG = {
  // Change this to your backend URL
  baseURL: __DEV__ ? 'http://localhost:3000' : 'https://api.molecheck.ai',
  timeout: 30000,
};

// Onboarding screens
export const ONBOARDING_SCREENS = [
  {
    title: 'Track Your Skin Health',
    description: 'Monitor moles and skin changes over time with structured photo tracking.',
    image: '🔍',
  },
  {
    title: 'AI-Assisted Insights',
    description: 'Get helpful risk hints based on the ABCDE rule. Compare photos side-by-side.',
    image: '🤖',
  },
  {
    title: 'Not a Diagnosis',
    description: 'This app provides informational insights only and does NOT replace professional medical advice.',
    image: '⚕️',
  },
];

// Disclaimer text
export const DISCLAIMER = {
  short: 'This app does not provide medical diagnosis.',
  long: 'MoleCheck AI is an informational tool and does NOT provide medical diagnosis. AI results are for educational purposes only. Always consult a dermatologist or healthcare provider for professional medical advice, diagnosis, or treatment.',
};

// Reminder presets
export const REMINDER_PRESETS = [
  {
    label: 'Monthly Self-Check',
    frequency: 'MONTHLY' as const,
  },
  {
    label: 'Quarterly Review',
    frequency: 'QUARTERLY' as const,
  },
];
