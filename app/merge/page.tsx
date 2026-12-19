"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import "../tools/clipsports.css";

const MergeExporter = dynamic(() => import("../tools/MergeExporter"), { ssr: false });

export default function MergePage() {
  return (
    <div className="app">
      <div className="container">
        <header>
          <div className="header-row">
            <div className="header-back-group">
              <Link href="/" className="btn-back">← ClipSports</Link>
              <h1>Video Merger</h1>
            </div>
          </div>
        </header>
        <MergeExporter />
      </div>
    </div>
  );
}
