import { loadFont as loadDisplay } from '@remotion/google-fonts/BricolageGrotesque';
import { loadFont as loadBody } from '@remotion/google-fonts/DMSans';

/** Huisstijl van de site (harkuhh/app/globals.css): Asphalt and Signal. */
export const C = {
  asphalt: '#1D2125',
  asphaltRaised: '#2A2F34',
  signal: '#FFC20E',
  paper: '#EFEEEA',
  surface: '#DDE1E4',
  muted: '#5B636B',
  green: '#0B6E4F',
  orange: '#C2410C',
  white: '#FFFFFF',
};

export const FONT_DISPLAY = loadDisplay('normal', { weights: ['800'], subsets: ['latin'] }).fontFamily;
export const FONT_BODY = loadBody('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily;
