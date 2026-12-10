import { Baloo_2, Dancing_Script, Nunito } from "next/font/google";

export const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  variable: "--font-nunito",
});

export const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-baloo",
});

export const dancing = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-dancing",
});

export const fontVariables = `${nunito.variable} ${baloo.variable} ${dancing.variable}`;
