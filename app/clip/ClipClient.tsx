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

function truncateUrl(url: string, max = 36) {
  return url.length > max ? url.slice(0, max) + "..." : url;
}

export default function ClipClient() {
  const [mode, setMode] = useState<Mode>(null);
  const [ytUrl, setYtUrl] = useState("");
  const [ytError, setYtError] = useState("");
  const [initialVideoId, setInitialVideoId] = useState<string | null>(null);
  const [clipboardUrl, setClipboardUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof gtag !== "undefined") gtag("event", "clip_tool_opened");
  }, []);

  // Check clipboard for a YouTube URL on mount
  useEffect(() => {
    if (!navigator?.clipboard?.readText) return;
    navigator.clipboard.readText().then(text => {
      if (text && parseYouTubeId(text)) setClipboardUrl(text.trim());
    }).catch(() => {});
  }, []);

  function handleYtSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = parseYouTubeId(ytUrl);
    if (!id) { setYtError("Paste a valid YouTube URL or video ID."); return; }
    setYtError("");
    setInitialVideoId(id);
    setMode("youtube");
  }

  function handleClipboardPaste() {
    if (!clipboardUrl) return;
    const id = parseYouTubeId(clipboardUrl);
    if (!id) return;
    setInitialVideoId(id);
    setMode("youtube");
  }

  if (mode === "file") return <SpotExporter />;
  if (mode === "youtube") return <YouTubeMarker initialVideoId={initialVideoId as string} />;

  return (
    <div className="clip-entry-wrap">
      {/* Clipboard banner */}
      {clipboardUrl && (
        <div className="clip-clipboard-banner">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-2"/>
          </svg>
          <span>Copied link detected: <em>{truncateUrl(clipboardUrl)}</em></span>
          <button className="clip-clipboard-paste-btn" onClick={handleClipboardPaste}>Paste</button>
        </div>
      )}

      {/* Main card */}
      <div className="clip-entry-card-v2">
        <h2 className="clip-entry-title">Upload Video or<br />Paste YouTube Link</h2>
        <p className="clip-entry-subtitle">MP4 · MOV · MKV (stays on device) · Game footage from coach, club, or parent</p>

        {/* Browse file */}
        <button className="clip-entry-primary-btn" onClick={() => setMode("file")}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
          </svg>
          Browse file
        </button>
        <p className="clip-entry-hint">MP4, MOV, MKV · Stays on your device</p>

        <div className="clip-entry-or">— or —</div>

        {/* YouTube input */}
        <form onSubmit={handleYtSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="clip-entry-url-row">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: "var(--muted)" }}>
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            </svg>
            <input
              ref={inputRef}
              type="text"
              className="clip-entry-url-input"
              placeholder="Paste YouTube video link..."
              value={ytUrl}
              onChange={e => { setYtUrl(e.target.value); setYtError(""); }}
            />
          </div>
          {ytError && <p className="ym-url-error" style={{ margin: 0 }}>{ytError}</p>}
          <button type="submit" className="clip-entry-primary-btn">
            Load video
          </button>
        </form>
      </div>
    </div>
  );
}
