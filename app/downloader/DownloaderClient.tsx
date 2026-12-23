"use client";

import dynamic from "next/dynamic";
import "../tools/clipsports.css";

const VideoDownloader = dynamic(() => import("../tools/VideoDownloader"), { ssr: false });

export default function DownloaderClient() {
  return <VideoDownloader />;
}
