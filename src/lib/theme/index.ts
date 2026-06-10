export { colors } from "./colors";
export type { ColorScale, ThemeColors } from "./colors";

export { fontFamilies, typography } from "./typography";
export type { TypographyVariant } from "./typography";

export { radius } from "./radius";
export { shadows } from "./shadows";

import { colors } from "./colors";
import { radius } from "./radius";
import { shadows } from "./shadows";
import { fontFamilies, typography } from "./typography";

export const theme = {
  colors,
  fontFamilies,
  typography,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;
