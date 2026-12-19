"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import "../tools/clipsports.css";

const SpotExporter = dynamic(() => import("../tools/SpotExporter"), { ssr: false });

export default function ClipPage() {
  return (
    <div className="app app-wide">
      <div className="container container-wide">
        <header>
          <div className="header-row">
            <div className="header-back-group">
              <Link href="/" className="btn-back">← ClipSports</Link>
              <h1>Clip Extractor</h1>
            </div>
          </div>
        </header>
        <SpotExporter />
      </div>
    </div>
  );
}
