/**
 * Font families from the Movie Explorer design.
 *
 * Each weight ships as its own TTF (see src/assets/fonts), so styles pick a
 * weight by family name and must NOT also set `fontWeight`; Android would
 * otherwise fall back to the system font.
 *
 * - Sora: headings, titles and poster text.
 * - Plus Jakarta Sans: everything else.
 */
export const fonts = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semibold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
  displaySemibold: 'Sora-SemiBold',
  display: 'Sora-Bold',
  displayExtraBold: 'Sora-ExtraBold',
} as const;
