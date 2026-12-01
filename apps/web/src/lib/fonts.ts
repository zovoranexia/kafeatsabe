import {
  Cormorant_Garamond,
  Noto_Sans_Khmer,
  Noto_Sans_JP,
  Noto_Sans_KR,
  Noto_Sans_Lao,
  Noto_Sans_Myanmar,
  Noto_Sans_Thai,
  Plus_Jakarta_Sans,
} from 'next/font/google';

// next/font requires literal option objects (no spreads / shared constants).
const display = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});
const sans = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  variable: '--font-jakarta',
  display: 'swap',
});

// Non-Latin scripts: not preloaded — the browser only downloads a face when the page actually renders that script.
const khmer = Noto_Sans_Khmer({ weight: ['400', '500', '700'], variable: '--font-khmer', display: 'swap', preload: false });
const myanmar = Noto_Sans_Myanmar({ weight: ['400', '500', '700'], variable: '--font-myanmar', display: 'swap', preload: false });
const thai = Noto_Sans_Thai({ weight: ['400', '500', '700'], variable: '--font-thai', display: 'swap', preload: false });
const lao = Noto_Sans_Lao({ weight: ['400', '500', '700'], variable: '--font-lao', display: 'swap', preload: false });
const kr = Noto_Sans_KR({ weight: ['400', '500', '700'], variable: '--font-kr', display: 'swap', preload: false });
const jp = Noto_Sans_JP({ weight: ['400', '500', '700'], variable: '--font-jp', display: 'swap', preload: false });

export const fontVariables = [display, sans, khmer, myanmar, thai, lao, kr, jp].map((f) => f.variable).join(' ');
