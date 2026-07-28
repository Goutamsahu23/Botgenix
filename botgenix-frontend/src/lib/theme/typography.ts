export const fontFamilies = {
  headline: 'var(--font-plus-jakarta), system-ui, sans-serif',
  body: 'var(--font-inter), system-ui, sans-serif',
  label: 'var(--font-inter), system-ui, sans-serif',
} as const;

export const typography = {
  display: {
    fontFamily: fontFamilies.headline,
    fontSize: "3.5625rem",
    lineHeight: "4rem",
    letterSpacing: "-0.02em",
    fontWeight: 600,
  },
  headlineLarge: {
    fontFamily: fontFamilies.headline,
    fontSize: "2rem",
    lineHeight: "2.5rem",
    letterSpacing: "0",
    fontWeight: 600,
  },
  headlineMedium: {
    fontFamily: fontFamilies.headline,
    fontSize: "1.75rem",
    lineHeight: "2.25rem",
    letterSpacing: "0",
    fontWeight: 600,
  },
  headlineSmall: {
    fontFamily: fontFamilies.headline,
    fontSize: "1.5rem",
    lineHeight: "2rem",
    letterSpacing: "0",
    fontWeight: 600,
  },
  titleLarge: {
    fontFamily: fontFamilies.headline,
    fontSize: "1.375rem",
    lineHeight: "1.75rem",
    letterSpacing: "0",
    fontWeight: 600,
  },
  titleMedium: {
    fontFamily: fontFamilies.headline,
    fontSize: "1rem",
    lineHeight: "1.5rem",
    letterSpacing: "0.009375rem",
    fontWeight: 600,
  },
  titleSmall: {
    fontFamily: fontFamilies.headline,
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    letterSpacing: "0.00625rem",
    fontWeight: 600,
  },
  labelLarge: {
    fontFamily: fontFamilies.label,
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    letterSpacing: "0.00625rem",
    fontWeight: 500,
  },
  labelMedium: {
    fontFamily: fontFamilies.label,
    fontSize: "0.75rem",
    lineHeight: "1rem",
    letterSpacing: "0.03125rem",
    fontWeight: 500,
  },
  labelSmall: {
    fontFamily: fontFamilies.label,
    fontSize: "0.6875rem",
    lineHeight: "1rem",
    letterSpacing: "0.03125rem",
    fontWeight: 500,
  },
  bodyLarge: {
    fontFamily: fontFamilies.body,
    fontSize: "1rem",
    lineHeight: "1.5rem",
    letterSpacing: "0.03125rem",
    fontWeight: 400,
  },
  bodyMedium: {
    fontFamily: fontFamilies.body,
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    letterSpacing: "0.015625rem",
    fontWeight: 400,
  },
  bodySmall: {
    fontFamily: fontFamilies.body,
    fontSize: "0.75rem",
    lineHeight: "1rem",
    letterSpacing: "0.025rem",
    fontWeight: 400,
  },
} as const;

export type TypographyVariant = keyof typeof typography;
