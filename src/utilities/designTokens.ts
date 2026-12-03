export type ThemeMode = 'dark' | 'light' | 'system'
export type ResolvedTheme = 'dark' | 'light'

export interface ThemePaletteToken {
  name: string
  token: string
  darkHex: string
  lightHex: string
  usage: string
}

export const BRAND_COLORS = {
  deepIndigo: '#1E1B4B',
  royalPurple: '#7C3AED',
  royalPurpleDark: '#6D28D9',
  electricPurple: '#8B5CF6',
  neonPurple: '#A855F7',
  neonLavender: '#A78BFA',
  neonLilac: '#F0ABFC',
  accentTeal: '#38BDF8',
  accentTealLight: '#0284C7',
  successEmerald: '#10B981',
  warningAmber: '#F59E0B',
  dangerCoral: '#F43F5E',
} as const

export const SEMANTIC_PALETTE_TOKENS: ThemePaletteToken[] = [
  {
    name: 'Canvas Background',
    token: '--dw-bg-canvas',
    darkHex: '#0F0E17',
    lightHex: '#F8FAFC',
    usage: 'Primary viewport backdrop mapped from DarkBgObsidian & FrostPurpleBg',
  },
  {
    name: 'Secondary Surface',
    token: '--dw-bg-secondary',
    darkHex: '#171524',
    lightHex: '#F1F5F9',
    usage: 'Navigation shells, recessed panels, table headers',
  },
  {
    name: 'Card Surface',
    token: '--dw-surface-card',
    darkHex: '#161524',
    lightHex: '#FFFFFF',
    usage: 'Primary clinical metric containers and form cards',
  },
  {
    name: 'Elevated Surface',
    token: '--dw-surface-elevated',
    darkHex: '#211D35',
    lightHex: '#F5F3FF',
    usage: 'Hover states, nested tiles, soft lilac containers',
  },
  {
    name: 'Subtle Border',
    token: '--dw-border',
    darkHex: '#2E274B',
    lightHex: '#E2E8F0',
    usage: 'Crisp hairline dividers and card contours',
  },
  {
    name: 'Brand Accent',
    token: '--dw-brand-primary',
    darkHex: '#A78BFA',
    lightHex: '#7C3AED',
    usage: 'Interactive focus, active navigation, key links & icons',
  },
  {
    name: 'Normal / Emerald',
    token: '--dw-success',
    darkHex: '#10B981',
    lightHex: '#10B981',
    usage: 'In-range glucose readings, completed routines, nutrition goal met',
  },
  {
    name: 'Telemetry / Sky',
    token: '--dw-info',
    darkHex: '#38BDF8',
    lightHex: '#0284C7',
    usage: 'Weekly analytics, AI assistant insight chips, water/hydration accents',
  },
  {
    name: 'Reminder / Amber',
    token: '--dw-warning',
    darkHex: '#F59E0B',
    lightHex: '#F59E0B',
    usage: 'Upcoming medication alerts, elevated borderline glucose warnings',
  },
  {
    name: 'Alert / Coral',
    token: '--dw-danger',
    darkHex: '#F43F5E',
    lightHex: '#E11D48',
    usage: 'Out-of-range critical readings, destructive confirmations, validation errors',
  },
]

export const TYPOGRAPHY_SCALE = [
  {
    role: 'Display / Hero Banner',
    sample: '112 mg/dL',
    spec: '36px–44px / Bold (700) · Tight tracking · tabular-nums',
    androidEquivalent: 'displaySmall / headlineLarge (32–36sp Bold)',
  },
  {
    role: 'Page Title (H1)',
    sample: 'Daily Care Overview',
    spec: '24px–28px / Bold (700) · -0.02em tracking',
    androidEquivalent: 'headlineSmall / titleLarge (22–24sp Bold)',
  },
  {
    role: 'Section Heading (H2)',
    sample: 'Health Metrics & Routines',
    spec: '16px–18px / SemiBold (600)',
    androidEquivalent: 'titleMedium (16sp SemiBold)',
  },
  {
    role: 'Body Copy',
    sample: 'Fasting reading stays comfortably within target range.',
    spec: '14px / Regular (400) · 20px line-height',
    androidEquivalent: 'bodyMedium (14sp Normal)',
  },
  {
    role: 'Clinical Label / Badge',
    sample: 'NORMAL FASTING · +2 DAY STREAK',
    spec: '11px–12px / SemiBold (600) · +0.03em tracking',
    androidEquivalent: 'labelMedium / labelSmall (11–12sp SemiBold)',
  },
] as const

export const SPACING_AND_RADII = {
  breakpoints: {
    mobile: '< 768px (Bottom Glass Dock + Slide Drawer)',
    tablet: '768px – 1023px (Left Compact Rail + Responsive 2-Col Grid)',
    desktop: '>= 1024px (Collapsible 260px Sidebar + Top Navbar + Multi-Col Bento)',
  },
  radii: {
    input: '12px',
    button: '12px / 9999px (Pill CTA)',
    card: '18px',
    hero: '22px',
    dialog: '22px',
    badge: '9999px',
  },
} as const
