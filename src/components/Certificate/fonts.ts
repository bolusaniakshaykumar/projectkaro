import { Cormorant_Garamond, Inter } from "next/font/google";

export const certSerif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], display: "swap", variable: "--cert-serif" });
export const certSans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--cert-inter" });
