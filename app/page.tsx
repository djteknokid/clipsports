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
    description: "Paste a YouTube or Google Drive link and save the footage.",
    icon: "⬇",
    component: VideoDownloader,
    wide: false,
    step: "Step 1",
  },
  {
    id: "clip",
    name: "Extract Clips",
    description: "Load a video, mark in/out points, export your highlights.",
    icon: "✂",
    component: SpotExporter,
    wide: true,
    step: "Step 2",
  },
  {
    id: "merge",
    name: "Merge Videos",
    description: "Combine clips into one highlight reel.",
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
    <div className="app">
      <div className="container">
        <header className="hub-header">
          <h1 className="hub-title">ClipSports</h1>
          <p className="hub-sub">Download · Clip · Merge — film sessions for youth athletes.</p>
        </header>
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
      </div>
    </div>
  );
}
