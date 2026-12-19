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
    description: "Paste a YouTube link and save the footage to your device.",
    icon: "⬇",
    component: VideoDownloader,
    wide: false,
    step: "Step 1",
  },
  {
    id: "clip",
    name: "Extract Clips",
    description: "Watch the game, hit H on every highlight, export them all.",
    icon: "✂",
    component: SpotExporter,
    wide: true,
    step: "Step 2",
  },
  {
    id: "merge",
    name: "Merge Videos",
    description: "Combine your clips into one highlight reel.",
    icon: "⊕",
    component: MergeExporter,
    wide: false,
    step: "Step 3",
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
    <div className="app landing-app">
      <div className="container landing-container">

        {/* Hero */}
        <div className="landing-hero">
          <div className="landing-badge">Free · No account · No uploads</div>
          <h1 className="landing-title">Your kid's best moments.<br />Finally easy to find.</h1>
          <p className="landing-sub">
            ClipSports is a free video toolkit for youth sports parents. Download game footage,
            cut the highlights, and build a reel — all in the browser, nothing leaves your device.
          </p>
        </div>

        {/* Use cases */}
        <div className="landing-uses">
          <div className="landing-use">
            <span className="landing-use-icon">🎬</span>
            <div>
              <div className="landing-use-title">Film sessions with your athlete</div>
              <div className="landing-use-desc">Review the game together. Pull the moments that matter — good and bad — and talk through them.</div>
            </div>
          </div>
          <div className="landing-use">
            <span className="landing-use-icon">❤️</span>
            <div>
              <div className="landing-use-title">Share the memories</div>
              <div className="landing-use-desc">Build a highlight reel from the season. The kind of thing they'll watch ten years from now.</div>
            </div>
          </div>
          <div className="landing-use">
            <span className="landing-use-icon">📋</span>
            <div>
              <div className="landing-use-title">Send clips to the coach</div>
              <div className="landing-use-desc">Export exactly the plays your coach needs to see — trimmed, named, ready to share.</div>
            </div>
          </div>
        </div>

        {/* Tools */}
        <div className="landing-tools-label">Three tools. One workflow.</div>
        <div className="tool-grid">
          {TOOLS.map((t) => (
            <button key={t.id} className="tool-card" onClick={() => setActiveTool(t.id)}>
              <span className="tool-card-icon">{t.icon}</span>
              <span className="tool-card-name">{t.name}</span>
              <span className="tool-card-desc">{t.description}</span>
              <span className="tool-card-step">{t.step}</span>
            </button>
          ))}
        </div>

        {/* Footer note */}
        <p className="landing-footer">
          Everything runs in your browser. No account. No subscription. No file upload.
          Your videos stay on your device.
        </p>

      </div>
    </div>
  );
}
