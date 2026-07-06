import type { Metadata, Viewport } from "next";
import "./globals.css";
import SWRegister from "@/components/SWRegister";

// Same base path the service worker and manifest resolve against — see
// next.config.mjs. Empty locally and on Vercel, "/focus-timer" on Pages.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "Dart Scorer",
  description: "Lokale Dart-Zähler-App: X01, Cricket, Shanghai, JDC Challenge u.v.m. – offline, mit Bot-Gegnern und Statistiken.",
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: `${basePath}/icons/icon-192.png`,
    apple: `${basePath}/icons/icon-192.png`,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Dart Scorer",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c10",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
