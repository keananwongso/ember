import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { PWARegistrar } from "@/components/PWARegistrar";
import "@/styles/globals.css";

const cormorant = localFont({
  variable: "--font-cormorant",
  src: [
    {
      path: "./fonts/CormorantGaramond-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/CormorantGaramond-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/CormorantGaramond-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/CormorantGaramond-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
});

const dmMono = localFont({
  variable: "--font-dm-mono",
  src: [
    {
      path: "./fonts/DMMono-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/DMMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/DMMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
});

export const metadata: Metadata = {
  title: "Ember",
  description: "A self-discovery ritual for students becoming who they are.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ember",
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111009",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${cormorant.variable} ${dmMono.variable}`}>
        <PWARegistrar />
        {children}
      </body>
    </html>
  );
}
