"use client";

import dynamic from "next/dynamic";
import "../tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const YouTubeMarker = dynamic(() => import("../tools/YouTubeMarker"), { ssr: false });

export default function MarkerClient() {
  return <YouTubeMarker />;
}
