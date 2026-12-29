"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import "../tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const SpotExporter = dynamic(() => import("../tools/SpotExporter"), { ssr: false });

type Mode = null | "file";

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

function parseClipSportsLink(input: string): { v: string; m: string } | null {
  try {
    const url = new URL(input.trim());
    const isClipSports =
      url.hostname === "clipsports.app" ||
      url.hostname === "www.clipsports.app" ||
      url.hostname === "localhost" ||
      url.hostname.endsWith(".vercel.app");
    if (!isClipSports) return null;
    if (!url.pathname.startsWith("/marker/share") && !url.pathname.startsWith("/marker")) return null;
    const v = url.searchParams.get("v");
    const m = url.searchParams.get("m");
    if (v && m) return { v, m };
    if (v) return { v, m: "" };
    return null;
  } catch {
    return null;
  }
}

function truncateUrl(url: string, max = 36) {
  return url.length > max ? url.slice(0, max) + "..." : url;
}

type ClipboardType = "youtube" | "clipsports" | null;

export default function ClipClient() {
  const [mode, setMode] = useState<Mode>(null);
  const [ytUrl, setYtUrl] = useState("");
  const [ytError, setYtError] = useState("");
  const [csUrl, setCsUrl] = useState("");
  const [csError, setCsError] = useState("");
  const [clipboardUrl, setClipboardUrl] = useState<string | null>(null);
  const [clipboardType, setClipboardType] = useState<ClipboardType>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof gtag !== "undefined") gtag("event", "clip_tool_opened");
  }, []);

  useEffect(() => {
    if (!navigator?.clipboard?.readText) return;
    navigator.clipboard.readText().then(text => {
      if (!text) return;
      const cs = parseClipSportsLink(text);
      if (cs) { setClipboardUrl(text.trim()); setClipboardType("clipsports"); return; }
      if (parseYouTubeId(text)) { setClipboardUrl(text.trim()); setClipboardType("youtube"); }
    }).catch(() => {});
  }, []);

  function handleYtSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = parseYouTubeId(ytUrl);
    if (!id) { setYtError("Paste a valid YouTube URL or video ID."); return; }
    setYtError("");
    window.location.href = `/marker?v=${id}`;
  }

  function handleCsSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseClipSportsLink(csUrl);
    if (!parsed) { setCsError("Paste a valid ClipSports highlight link."); return; }
    setCsError("");
    const dest = parsed.m
      ? `/marker?v=${parsed.v}&m=${parsed.m}`
      : `/marker?v=${parsed.v}`;
    window.location.href = dest;
  }

  function handleClipboardPaste() {
    if (!clipboardUrl) return;
    if (clipboardType === "clipsports") {
      const parsed = parseClipSportsLink(clipboardUrl);
      if (!parsed) return;
      window.location.href = parsed.m
        ? `/marker?v=${parsed.v}&m=${parsed.m}`
        : `/marker?v=${parsed.v}`;
      return;
    }
    const id = parseYouTubeId(clipboardUrl);
    if (!id) return;
    window.location.href = `/marker?v=${id}`;
  }

  if (mode === "file") return <SpotExporter />;

  return (
    <div className="clip-entry-wrap">
      {/* Clipboard banner */}
      {clipboardUrl && (
        <div className="clip-clipboard-banner">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-2"/>
          </svg>
          <span>
            {clipboardType === "clipsports" ? "Highlight video detected: " : "Copied link detected: "}
            <em>{truncateUrl(clipboardUrl)}</em>
          </span>
          <button className="clip-clipboard-paste-btn" onClick={handleClipboardPaste}>
            {clipboardType === "clipsports" ? "Open" : "Paste"}
          </button>
        </div>
      )}

      {/* Main card */}
      <div className="clip-entry-card-v2">

        {/* 1. Clip Your Own Video */}
        <p className="clip-entry-section-label">1. Clip Your Own Video</p>
        <button className="clip-entry-primary-btn" onClick={() => setMode("file")}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
          </svg>
          Browse file
        </button>
        <p className="clip-entry-hint">MP4, MOV, MKV · Stays on your device</p>

        <div className="clip-entry-divider" />

        {/* 2. Clip YouTube Video */}
        <p className="clip-entry-section-label">2. Clip YouTube Video</p>
        <form onSubmit={handleYtSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="clip-entry-url-row">
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none" style={{ flexShrink: 0 }}>
              <rect width="20" height="14" rx="3" fill="#FF0000"/>
              <path d="M8 4l5 3-5 3V4Z" fill="#fff"/>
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
          <button type="submit" className="clip-entry-primary-btn clip-entry-primary-btn-red">
            Load video
          </button>
        </form>

        <div className="clip-entry-divider" />

        {/* 3. Continue with highlights */}
        <p className="clip-entry-section-label">3. Continue with Highlights</p>
        <form onSubmit={handleCsSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="clip-entry-url-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            </svg>
            <input
              type="text"
              className="clip-entry-url-input"
              placeholder="Paste Your Highlight Video link..."
              value={csUrl}
              onChange={e => { setCsUrl(e.target.value); setCsError(""); }}
            />
          </div>
          {csError && <p className="ym-url-error" style={{ margin: 0 }}>{csError}</p>}
          <button type="submit" className="clip-entry-primary-btn" style={{ background: "#2563eb" }}>
            Open highlight video
          </button>
        </form>
      </div>
    </div>
  );
}
