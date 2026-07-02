import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: "Celestia — Reserve a Table",
  description:
    "Explore the venue in 3D and reserve your section for the night.",
  openGraph: {
    title: "Celestia — Reserve a Table",
    description: "Explore the venue in 3D and reserve your section for the night.",
    type: "website",
    images: [
      {
        url: "/imh.png",
        width: 1200,
        height: 630,
        alt: "Celestia VIP terrace booking",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Celestia — Reserve a Table",
    description: "Explore the venue in 3D and reserve your section for the night.",
    images: ["/imh.png"],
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
