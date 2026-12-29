import type { Metadata } from "next";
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
  metadataBase: new URL("https://clipsports.app"),
  title: {
    default: "ClipSports — Free Sports Video Clipper & Highlight Maker",
    template: "%s | ClipSports",
  },
  description: "Free browser-based tools to clip youth sports highlights, merge videos into highlight reels, and export game footage — no uploads, no account required.",
  keywords: ["sports video clipper", "youth sports highlights", "free video editor", "sports highlight maker", "clip extractor", "no upload video editor", "soccer highlights", "basketball highlights"],
  authors: [{ name: "ClipSports" }],
  creator: "ClipSports",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://clipsports.app",
    siteName: "ClipSports",
    title: "ClipSports — Free Sports Video Clipper & Highlight Maker",
    description: "Clip sports highlights and create highlight reels right in your browser. No uploads. No account. Free forever.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "ClipSports — Free Sports Video Tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ClipSports — Free Sports Video Clipper & Highlight Maker",
    description: "Clip sports highlights and create highlight reels right in your browser. No uploads. No account. Free forever.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: "https://clipsports.app",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Google Tag Manager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-P82MPSG2');`,
          }}
        />
        {/* GA4 */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-VVWDFV6FCF" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-VVWDFV6FCF');`,
          }}
        />
        {/* AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5322298739584123"
          crossOrigin="anonymous"
        />
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "ClipSports",
              "url": "https://clipsports.app",
              "description": "Free browser-based sports video tools. Clip highlights and create highlight reels with no uploads required.",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://clipsports.app/?q={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* GTM noscript fallback */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-P82MPSG2"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
      </body>
    </html>
  );
}
