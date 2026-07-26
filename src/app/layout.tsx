import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE_NAME } from "@/lib/constants";

function getMetadataBase(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  applicationName: SITE_NAME,
  metadataBase: getMetadataBase(),
  title: SITE_NAME,
  description: "Beginner-first home workouts with guided sessions, low-energy options, and simple progress.",
  icons: {
    icon: "/brand/wtg-logo.png",
    apple: "/brand/wtg-logo.png"
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    description: "Beginner-first home workouts with guided sessions, low-energy options, and simple progress.",
    images: [
      {
        alt: "WTG Home Fitness logo",
        height: 630,
        url: "/brand/wtg-logo.png",
        width: 1200
      }
    ],
    siteName: SITE_NAME,
    title: SITE_NAME,
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    description: "Beginner-first home workouts with guided sessions, low-energy options, and simple progress.",
    images: ["/brand/wtg-logo.png"],
    title: SITE_NAME
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
