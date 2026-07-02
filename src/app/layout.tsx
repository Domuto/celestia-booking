import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://celestia-table-booking.vercel.app");

const shareImage = `${siteOrigin}/imh.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: "Celestia — Reserve a Table",
  description:
    "Explore the venue in 3D and reserve your section for the night.",
  alternates: {
    canonical: siteOrigin,
  },
  openGraph: {
    url: siteOrigin,
    siteName: "Celestia",
    title: "Celestia — Reserve a Table",
    description: "Explore the venue in 3D and reserve your section for the night.",
    type: "website",
    images: [
      {
        url: shareImage,
        width: 1260,
        height: 1252,
        alt: "Celestia VIP terrace booking",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@celestia",
    title: "Celestia — Reserve a Table",
    description: "Explore the venue in 3D and reserve your section for the night.",
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0c0907",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Marcellus&family=Jost:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
