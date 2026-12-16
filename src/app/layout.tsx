import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Outfit } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const serif = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
  style: ["normal", "italic"],
});

const sans = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const description =
  "Drive-up storage and vehicle parking at 233 Hiway Drive in Clinton, Tennessee.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Harbor & Home Storage",
    template: "%s · Harbor & Home",
  },
  description,
  applicationName: "Harbor & Home Storage",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Harbor & Home Storage",
    title: "Harbor & Home Storage",
    description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Harbor & Home Storage",
    description,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
