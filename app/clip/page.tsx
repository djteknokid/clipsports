import type { Metadata } from "next";
import Link from "next/link";
import ClipClient from "./ClipClient";

export const metadata: Metadata = {
  title: "Free Sports Clip Highlights — Mark & Export or Share",
  description: "Mark multiple highlights while watching game footage. Export clips or share a YouTube highlight link. Free, no upload required.",
  alternates: { canonical: "https://clipsports.app/clip" },
  openGraph: {
    title: "Free Sports Clip Highlights | ClipSports",
    description: "Mark highlights while watching, export them all at once or share a YouTube link. No upload. No account. Free.",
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
              <h1>Clip Highlights</h1>
            </div>
          </div>
        </header>
        <ClipClient />
      </div>
    </div>
  );
}
