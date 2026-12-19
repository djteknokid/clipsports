import type { Metadata } from "next";
import Link from "next/link";
import ClipClient from "./ClipClient";

export const metadata: Metadata = {
  title: "Free Sports Clip Extractor — Mark & Export Highlights",
  description: "Mark multiple highlights while watching game footage and export them all at once. Free, no upload, works in your browser. Perfect for youth sports parents and coaches.",
  alternates: { canonical: "https://clipsports.app/clip" },
  openGraph: {
    title: "Free Sports Clip Extractor | ClipSports",
    description: "Mark highlights while watching, export them all at once. No upload. No account. Free.",
    url: "https://clipsports.app/clip",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function ClipPage() {
  return (
    <div className="app app-wide">
      <div className="container container-wide">
        <header>
          <div className="header-row">
            <div className="header-back-group">
              <Link href="/" className="btn-back">← ClipSports</Link>
              <h1>Clip Extractor</h1>
            </div>
          </div>
        </header>
        <ClipClient />
      </div>
    </div>
  );
}
