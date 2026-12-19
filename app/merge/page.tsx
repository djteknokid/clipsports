import type { Metadata } from "next";
import Link from "next/link";
import MergeClient from "./MergeClient";

export const metadata: Metadata = {
  title: "Free Sports Video Merger — Combine Clips into a Highlight Reel",
  description: "Combine your favorite sports clips into one highlight reel. Free, no upload, works in your browser. Perfect for youth soccer, basketball, football highlights.",
  alternates: { canonical: "https://clipsports.app/merge" },
  openGraph: {
    title: "Free Sports Video Merger | ClipSports",
    description: "Combine your favorite clips into one highlight reel. No upload. No account. Free.",
    url: "https://clipsports.app/merge",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function MergePage() {
  return (
    <div className="app">
      <div className="container">
        <header>
          <div className="header-row">
            <div className="header-back-group">
              <Link href="/" className="btn-back">← ClipSports</Link>
              <h1>Video Merger</h1>
            </div>
          </div>
        </header>
        <MergeClient />
      </div>
    </div>
  );
}
