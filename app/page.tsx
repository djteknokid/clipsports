"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import "./tools/clipsports.css";

const SpotExporter = dynamic(() => import("./tools/SpotExporter"), { ssr: false });
const MergeExporter = dynamic(() => import("./tools/MergeExporter"), { ssr: false });
const VideoDownloader = dynamic(() => import("./tools/VideoDownloader"), { ssr: false });

const TOOLS = [
  {
    id: "download",
    name: "YouTube Downloader",
    headline: "Download your game footage from YouTube and Google Drive.",
    description: "Paste a YouTube or Google Drive link and save your game footage.",
    cta: "Download Video",
    icon: (
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    component: VideoDownloader,
    wide: false,
    featured: false,
  },
  {
    id: "clip",
    name: "Clip Extractor",
    headline: "The easiest way to clip sports highlights. For free.",
    description: "Mark multiple highlights while watching a game. Export them all at once.",
    cta: "Extract Clips",
    icon: (
      <svg viewBox="0 0 24 24" fill="none">
        <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="1.8"/>
        <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8"/>
        <path d="m8 8 13 13M8 16 21 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
    component: SpotExporter,
    wide: true,
    featured: true,
  },
  {
    id: "merge",
    name: "Video Merger",
    headline: "Turn your favorite plays into one highlight reel.",
    description: "Combine your favorite clips into one highlight reel.",
    cta: "Merge Videos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none">
        <path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    component: MergeExporter,
    wide: false,
    featured: false,
  },
];

export default function Home() {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const tool = TOOLS.find((t) => t.id === activeTool);

  if (tool) {
    const ToolComponent = tool.component;
    return (
      <div className={`app${tool.wide ? " app-wide" : ""}`}>
        <div className={`container${tool.wide ? " container-wide" : ""}`}>
          <header>
            <div className="header-row">
              <div className="header-back-group">
                <button className="btn-back" onClick={() => setActiveTool(null)}>
                  ← ClipSports
                </button>
                <h1>{tool.name}</h1>
              </div>
            </div>
          </header>
          <ToolComponent />
        </div>
      </div>
    );
  }

  return (
    <div className="lp-body">

      {/* Header */}
      <header className="lp-header lp-container">
        <button className="lp-logo" onClick={() => setActiveTool(null)}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <path d="M7 5L26 16L7 27Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
          </svg>
          <span>ClipSports</span>
        </button>
      </header>

      <main className="lp-container">

        {/* Hero */}
        <section className="lp-hero">
          <h1 className="lp-hero-h1">
            Free Sports Video Tools.<br />
            <span className="lp-blue">No Uploads. No Account.</span>
          </h1>
          <p className="lp-hero-desc">
            Download game footage, clip highlights, and create highlight reels — right in your browser.
          </p>
        </section>

        {/* Tools */}
        <section className="lp-tools-grid" id="tools">
          {TOOLS.map((t) => (
            <article key={t.id} className={`lp-tool-card${t.featured ? " featured" : ""}`}>
              <div className="lp-tool-icon">{t.icon}</div>
              <h2 className="lp-tool-name">{t.name}</h2>
              <p className={`lp-tool-headline${t.featured ? " featured" : ""}`}>{t.headline}</p>
              <p className="lp-tool-desc">{t.description}</p>
              <button
                className={`lp-btn lp-tool-btn ${t.featured ? "lp-btn-primary" : "lp-btn-outline"}`}
                onClick={() => setActiveTool(t.id)}
              >
                {t.cta} <span>→</span>
              </button>
            </article>
          ))}
        </section>

        {/* Privacy */}
        <section className="lp-privacy" id="about">
          <h2 className="lp-privacy-h2">Your footage. Your device.</h2>
          <p className="lp-privacy-desc">
            No cloud storage. No waiting for uploads. Edit and export directly on your device.
          </p>
        </section>

      </main>

      <footer className="lp-footer lp-container">
        <span>© 2026 ClipSports</span>
        <span>Made for sports parents and athletes.</span>
      </footer>

    </div>
  );
}
