import type { TextStyle } from 'react-native';

import { fontFamily } from './fonts';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'button'
  | 'body'
  | 'bodyStrong'
  | 'bodySmall'
  | 'label'
  | 'caption';

/** Type scale. Sizes respect the device's text-size setting (Dynamic Type / font scale). */
export const typography: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fontFamily.headingBold, fontSize: 36, lineHeight: 42, textTransform: 'uppercase', letterSpacing: 0.5 },
  h1: { fontFamily: fontFamily.headingBold, fontSize: 28, lineHeight: 34, letterSpacing: 0.3 },
  h2: { fontFamily: fontFamily.heading, fontSize: 22, lineHeight: 28, letterSpacing: 0.2 },
  h3: { fontFamily: fontFamily.heading, fontSize: 18, lineHeight: 24, letterSpacing: 0.2 },
  button: { fontFamily: fontFamily.button, fontSize: 17, lineHeight: 22, textTransform: 'uppercase', letterSpacing: 0.8 },
  body: { fontFamily: fontFamily.body, fontSize: 17, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamily.bodySemiBold, fontSize: 17, lineHeight: 24 },
  bodySmall: { fontFamily: fontFamily.body, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fontFamily.bodySemiBold, fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 0.8 },
  caption: { fontFamily: fontFamily.body, fontSize: 13, lineHeight: 18 },
};
