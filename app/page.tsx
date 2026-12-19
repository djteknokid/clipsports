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
    name: "Download Video",
    description: "Paste a YouTube or Google Drive link and save the video directly to your device.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
    ),
    component: VideoDownloader,
    wide: false,
    step: "Step 1",
    featured: false,
  },
  {
    id: "clip",
    name: "Extract Clips",
    tagline: "The easiest way to clip sports highlights. For free.",
    description: "Watch your game, mark multiple highlights, and export them all at once.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
        <line x1="20" y1="4" x2="8.12" y2="15.88"/>
        <line x1="14.47" y1="14.48" x2="20" y2="20"/>
        <line x1="8.12" y1="8.12" x2="12" y2="12"/>
      </svg>
    ),
    component: SpotExporter,
    wide: true,
    step: "Step 2",
    featured: true,
  },
  {
    id: "merge",
    name: "Merge Videos",
    description: "Combine multiple clips into one highlight reel.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="6" height="10" rx="1"/>
        <rect x="9" y="7" width="6" height="10" rx="1"/>
        <rect x="16" y="7" width="6" height="10" rx="1"/>
        <line x1="8" y1="12" x2="9" y2="12"/>
        <line x1="15" y1="12" x2="16" y2="12"/>
      </svg>
    ),
    component: MergeExporter,
    wide: false,
    step: "Step 3",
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
    <div className="lp-root">

      {/* Nav */}
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <div className="lp-logo">
            <div className="lp-logo-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <polygon points="3,2 14,8 3,14" fill="white"/>
              </svg>
            </div>
            ClipSports
          </div>
          <div className="lp-nav-links">
            <span className="lp-nav-link">Tools</span>
            <span className="lp-nav-link">About</span>
          </div>
          <button className="lp-nav-cta" onClick={() => setActiveTool("clip")}>
            Explore Tools
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <div className="lp-hero-left">
            <h1 className="lp-hero-title">
              Simple video tools<br />for youth sports.
            </h1>
            <p className="lp-hero-sub">
              Download, clip, and merge game videos.<br />All in your browser, for free.
            </p>
            <div className="lp-hero-badges">
              <span className="lp-badge"><span className="lp-badge-icon">⚡</span> Free</span>
              <span className="lp-badge-sep">/</span>
              <span className="lp-badge"><span className="lp-badge-icon">🖥</span> No account</span>
              <span className="lp-badge-sep">/</span>
              <span className="lp-badge"><span className="lp-badge-icon">☁</span> No uploads</span>
            </div>
          </div>
          <div className="lp-hero-right">
            <div className="lp-mockup">
              <div className="lp-mockup-bar">
                <span className="lp-mockup-back">← ClipSports</span>
                <span className="lp-mockup-title">Extract Clips</span>
              </div>
              <div className="lp-mockup-screen">
                <div className="lp-mockup-video" />
                <div className="lp-mockup-controls">
                  <div className="lp-mockup-transport">
                    <div className="lp-mockup-play">▶</div>
                    <div className="lp-mockup-time">0:04.5 / 0:08.4</div>
                    <div className="lp-mockup-speeds">
                      <span className="lp-mockup-speed active">1×</span>
                      <span className="lp-mockup-speed">1.5×</span>
                      <span className="lp-mockup-speed">2×</span>
                      <span className="lp-mockup-speed">3×</span>
                    </div>
                    <div className="lp-mockup-hlbtn">◆ Highlight</div>
                  </div>
                  <div className="lp-mockup-timeline">
                    <div className="lp-mockup-clip" style={{left: '10%', width: '22%'}} />
                    <div className="lp-mockup-clip" style={{left: '58%', width: '18%'}} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools section */}
      <section className="lp-tools">
        <div className="lp-tools-inner">
          <div className="lp-section-label">THE CLIPSPORTS TOOLKIT</div>
          <h2 className="lp-section-title">Three free tools for your game videos.</h2>
          <div className="lp-tool-grid">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                className={`lp-tool-card${t.featured ? " featured" : ""}`}
                onClick={() => setActiveTool(t.id)}
              >
                <div className="lp-tool-icon">{t.icon}</div>
                <div className="lp-tool-name">{t.name}</div>
                {t.tagline && <div className="lp-tool-tagline">{t.tagline}</div>}
                <div className="lp-tool-desc">{t.description}</div>
                <div className="lp-tool-arrow">
                  {t.featured
                    ? <span className="lp-tool-cta">Start Clipping →</span>
                    : <span className="lp-tool-chevron">→</span>
                  }
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy strip */}
      <section className="lp-privacy">
        <div className="lp-privacy-inner">
          <div className="lp-privacy-icon">🔒</div>
          <div>
            <div className="lp-privacy-title">Your footage stays yours.</div>
            <div className="lp-privacy-desc">Edit and export videos directly on your device. No cloud storage. No waiting for uploads. Nothing ever leaves your browser.</div>
          </div>
        </div>
      </section>

    </div>
  );
}
