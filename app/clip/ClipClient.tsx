"use client";

import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import "../tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const SpotExporter = dynamic(() => import("../tools/SpotExporter"), { ssr: false });
const YouTubeMarker = dynamic(() => import("../tools/YouTubeMarker"), { ssr: false });

type Mode = null | "file" | "youtube";

export default function ClipClient() {
  const [mode, setMode] = useState<Mode>(null);

  useEffect(() => {
    if (typeof gtag !== "undefined") gtag("event", "clip_tool_opened");
  }, []);

  if (mode === "file") return <SpotExporter />;
  if (mode === "youtube") return <YouTubeMarker />;

  return (
    <div className="clip-entry-grid">
      {/* Upload a video file */}
      <button
        className="clip-entry-card"
        onClick={() => setMode("file")}
      >
        <div className="drop-icon">🎬</div>
        <p className="drop-title">Upload a video</p>
        <p className="drop-sub">MP4 · MOV · MKV — stays on your device</p>
        <span className="btn-primary clip-entry-btn">Choose file →</span>
      </button>

      <div className="clip-entry-divider">
        <span>or</span>
      </div>

      {/* Paste a YouTube link */}
      <button
        className="clip-entry-card"
        onClick={() => setMode("youtube")}
      >
        <div className="drop-icon">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="#ff0000" opacity="0.08"/>
            <path d="M16 13.5l13 6.5-13 6.5V13.5Z" fill="#ff0000"/>
          </svg>
        </div>
        <p className="drop-title">Paste a YouTube link</p>
        <p className="drop-sub">Game footage shared by a coach, club, or parent</p>
        <span className="btn-primary clip-entry-btn">Load YouTube video →</span>
      </button>
    </div>
  );
}
