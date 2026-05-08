/**
 * Semantic palette aligned with BuildFiles/calisthenics_ios_app_mockup.html
 * and ios/CAPP Swift CAPPColors.
 */
export const CappColors = {
  background: '#0A0A0A',
  surface: '#111111',
  border: '#1E1E1E',
  borderMuted: '#2A2A2A',

  textPrimary: '#FFFFFF',
  textSecondary: '#888888',
  textTertiary: '#555555',
  textOnAccent: '#0A0A0A',

  accent: '#C6F135',
  accentMuted: '#6A8A20',

  readinessGradientStart: '#1A1F0D',
  readinessGradientEnd: '#0F1A06',
  readinessBorder: '#2A3A10',
  readinessBarTrack: '#1E2E0A',

  healthHRV: '#6495FF',
  healthHRVMuted: '#3A5AAA',

  negative: '#FF5F5F',
} as const;

export type CappColorKey = keyof typeof CappColors;
