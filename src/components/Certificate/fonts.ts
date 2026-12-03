import localFont from "next/font/local";

// Bundled with the repo (variable fonts, latin subset) so builds never depend on a
// Google Fonts download. Same families, weights and CSS variables as before.
export const certSerif = localFont({
  src: [
    { path: "./fonts/CormorantGaramond-Variable.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/CormorantGaramond-Italic-Variable.woff2", weight: "400 600", style: "italic" },
  ],
  display: "swap",
  variable: "--cert-serif",
});

export const certSans = localFont({
  src: [{ path: "./fonts/Inter-Variable.woff2", weight: "400 600", style: "normal" }],
  display: "swap",
  variable: "--cert-inter",
});
