import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import "../tools/clipsports.css";

export const metadata: Metadata = {
  title: "YouTube Video Downloader — Free, No Account",
  description: "Download YouTube videos as MP4 or audio. Free, no account required.",
  robots: { index: false, follow: false },
};

const VideoDownloader = dynamic(() => import("../tools/VideoDownloader"), { ssr: false });

export default function DownloaderPage() {
  return (
    <div className="app app-wide">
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
