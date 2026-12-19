"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import "../tools/clipsports.css";

const VideoDownloader = dynamic(() => import("../tools/VideoDownloader"), { ssr: false });

export default function DownloaderPage() {
  return (
    <div className="app">
      <div className="container">
        <header>
          <div className="header-row">
            <div className="header-back-group">
              <Link href="/" className="btn-back">← ClipSports</Link>
              <h1>YouTube Downloader</h1>
            </div>
          </div>
        </header>
        <VideoDownloader />
      </div>
    </div>
  );
}
