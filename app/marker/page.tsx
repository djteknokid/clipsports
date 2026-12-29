import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import MarkerClient from "./MarkerClient";

export const metadata: Metadata = {
  title: "YouTube Highlight Marker — ClipSports",
  description: "Paste a YouTube game link. Mark highlights while you watch. Share timestamped moments with family and coaches — no downloads, no uploads.",
};

export default function MarkerPage() {
  return (
    <div className="app app-wide">
      <div className="container-wide">
        <header>
          <div className="header-row">
            <div className="header-back-group">
              <Link href="/" className="btn-back">← ClipSports</Link>
              <h1>YouTube Highlight Marker</h1>
              <p className="marker-subheader" style={{ fontSize: 13, color: '#626976', margin: '2px 0 0' }}>
                Mark moments while you watch. Share timestamped links — no downloads needed.
              </p>
            </div>
          </div>
        </header>
        <Suspense>
          <MarkerClient />
        </Suspense>
      </div>
    </div>
  );
}
