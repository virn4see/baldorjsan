import localFont from "next/font/local";

/**
 * The typefaces of baldorjsan.vercel.app, self-hosted (all SIL OFL). One subset file per style: Latin,
 * Cyrillic, Ө ө Ү ү, ₮ and punctuation, so the kerning between Ө/Ү and the rest of the alphabet survives.
 */

/** Noto Serif Display: headlines, years, the quote. One weight; italic for the quote. */
export const display = localFont({
  src: [
    { path: "./fonts/noto-serif-display.woff2", weight: "400", style: "normal" },
    { path: "./fonts/noto-serif-display-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-noto-display",
  display: "swap",
});

/** Noto Serif: small headings, names, article text. No italic: the only italic on the site is the quote, in the display cut. */
export const serif = localFont({
  src: [{ path: "./fonts/noto-serif.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-noto-serif",
  display: "swap",
  preload: false,
});

/** Inter: interface, labels, short text, data. */
export const sans = localFont({
  src: "./fonts/inter.woff2",
  weight: "400 600",
  variable: "--font-inter",
  display: "swap",
});
