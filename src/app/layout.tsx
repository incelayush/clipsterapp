import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clipster — Clipping & UGC Campaigns",
  description: "Discover clipping, music, logo, and UGC campaigns. Submit clips and track earnings.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#f7f7f8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f7f8] text-[#111113] selection:bg-[#d81b44]/15 selection:text-[#d81b44]">
        {children}
      </body>
    </html>
  );
}
