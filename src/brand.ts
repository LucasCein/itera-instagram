import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fuentes de la web de Ítera, guardadas en public/fonts.
loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
loadFont({family: 'Instrument Serif', url: staticFile('fonts/instrumentserif-italic.woff2'), style: 'italic', weight: '400'});
const sans = {fontFamily: '"DM Sans", Arial, sans-serif'};
const serif = {fontFamily: '"Instrument Serif", Georgia, serif'};

// Colores tomados de iteraconsultora.com.ar y del logo.
export const brand = {
  bgA: '#F4F0FC',
  bgB: '#EDE6FB',
  bgC: '#DFD1FA',
  card: '#FFFFFF',
  text: '#221C2D',
  muted: '#5D5668',
  accent: '#663ADA',     // violeta del logo
  accent2: '#6235D5',    // violeta de la web (palabras destacadas)
  accentDark: '#382078', // violeta oscuro del logo
  good: '#2E9E6B',
  bad: '#D64550',
  font: sans.fontFamily,
  serif: serif.fontFamily,
  condensed: '"Anton", Impact, sans-serif',
  name: 'Ítera',
};
// Zona segura de Reels 1080x1920.
export const layout = {
  contentTop: 240, contentLeft: 80, contentWidth: 920, contentHeight: 640,
  subtitleTop: 900,
  characterTop: 1010,
};
