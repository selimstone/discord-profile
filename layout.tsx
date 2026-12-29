
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://discord-profile-tau.vercel.app"),

  title: "Discord Profile",

  description:
    "Explore my real-time Discord profile, online status, activities and Spotify listening activity.",

  applicationName: "Discord Profile",

  authors: [{ name: "Selim Alemdar" }],

  openGraph: {
    title: "Discord Profile",
    description:
      "My personal Discord profile with real-time presence, gaming activities and Spotify listening status.",
    url: "https://discord-profile-tau.vercel.app/",
    siteName: "Discord Profile",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary",
    title: "Discord Profile",
    description:
      "Real-time Discord presence, activities and Spotify listening status.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
