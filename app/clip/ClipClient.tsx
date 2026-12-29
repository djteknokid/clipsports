"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import "../tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const SpotExporter = dynamic(() => import("../tools/SpotExporter"), { ssr: false });
const YouTubeMarker = dynamic(() => import("../tools/YouTubeMarker"), { ssr: false });

type Mode = null | "file" | "youtube";

function parseYouTubeId(input: string) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = input.trim().match(p);
    if (m) return m[1];
  }
  return null;
}

export default function ClipClient() {
  const [mode, setMode] = useState<Mode>(null);
  const [ytUrl, setYtUrl] = useState("");
  const [ytError, setYtError] = useState("");
  const [initialVideoId, setInitialVideoId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof gtag !== "undefined") gtag("event", "clip_tool_opened");
  }, []);

  function handleYtSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = parseYouTubeId(ytUrl);
    if (!id) { setYtError("Paste a valid YouTube URL or video ID."); return; }
    setYtError("");
    setInitialVideoId(id);
    setMode("youtube");
  }

  if (mode === "file") return <SpotExporter />;
  if (mode === "youtube") return <YouTubeMarker initialVideoId={initialVideoId as string} />;

  return (
    <div className="clip-entry-grid">
      {/* Upload a video file */}
      <button className="clip-entry-card" onClick={() => setMode("file")}>
        <div className="drop-icon">🎬</div>
        <p className="drop-title">Upload a video</p>
        <p className="drop-sub">MP4 · MOV · MKV — stays on your device</p>
        <span className="btn-primary clip-entry-btn">Choose file →</span>
      </button>

      <div className="clip-entry-divider"><span>or</span></div>

      {/* YouTube — inline URL input */}
      <div className="clip-entry-card clip-entry-card-yt">
        <div className="drop-icon">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="#ff0000" opacity="0.08"/>
            <path d="M16 13.5l13 6.5-13 6.5V13.5Z" fill="#ff0000"/>
          </svg>
        </div>
        <p className="drop-title">Paste a YouTube link</p>
        <p className="drop-sub">Game footage shared by a coach, club, or parent</p>
        <form onSubmit={handleYtSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            ref={inputRef}
            type="text"
            className="merge-name-input"
            placeholder="https://www.youtube.com/watch?v=..."
            value={ytUrl}
            onChange={e => { setYtUrl(e.target.value); setYtError(""); }}
            style={{ width: "100%", fontSize: 13 }}
          />
          {ytError && <p className="ym-url-error" style={{ margin: 0 }}>{ytError}</p>}
          <button type="submit" className="btn-primary clip-entry-btn" style={{ pointerEvents: "auto", width: "100%" }}>
            Load video →
          </button>
        </form>
      </div>
    </div>
  );
}
