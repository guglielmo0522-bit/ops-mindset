import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { Oswald_500Medium } from '@expo-google-fonts/oswald/500Medium';
import { Oswald_600SemiBold } from '@expo-google-fonts/oswald/600SemiBold';
import { Oswald_700Bold } from '@expo-google-fonts/oswald/700Bold';

/** Font files bundled with the app (no network needed). Pass to `useFonts`. */
export const fontAssets = {
  Oswald_500Medium,
  Oswald_600SemiBold,
  Oswald_700Bold,
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
};

/** Oswald for headings, buttons and navigation. Barlow for body text. */
export const fontFamily = {
  heading: 'Oswald_600SemiBold',
  headingBold: 'Oswald_700Bold',
  button: 'Oswald_500Medium',
  body: 'Barlow_400Regular',
  bodyMedium: 'Barlow_500Medium',
  bodySemiBold: 'Barlow_600SemiBold',
  bodyBold: 'Barlow_700Bold',
} as const;
