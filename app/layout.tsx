import "./globals.css";
import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: { default: "Shorts studio", template: "%s · Shorts studio" },
  description: "Mr_Teee's studio: what needs you, what's working, what to make next.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0f2a2e", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anek+Telugu:wdth,wght@75..125,400..800&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-8">{children}</main>
      </body>
    </html>
  );
}
