"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./tools/clipsports.css";
import AdSlot from "./tools/AdSlot";
import InterstitialAd from "./tools/InterstitialAd";

const TOOLS = [
  {
    id: "clip",
    href: "/clip",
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
    featured: true,
  },
  {
    id: "merge",
    href: "/merge",
    name: "Video Merger",
    headline: "Turn your favorite plays into one highlight reel.",
    description: "Combine your favorite clips into one highlight reel.",
    cta: "Merge Videos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none">
        <path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    featured: false,
  },
];

export default function Home() {
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  function handleToolClick(e: React.MouseEvent, href: string) {
    e.preventDefault();
    setPendingHref(href);
  }

  function onInterstitialDone() {
    if (pendingHref) router.push(pendingHref);
    setPendingHref(null);
  }

  return (
    <div className="lp-body">

      {/* Interstitial — shown when user clicks a tool */}
      {pendingHref && <InterstitialAd onDone={onInterstitialDone} />}

      {/* Header */}
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <path d="M7 5L26 16L7 27Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
          </svg>
          <span>ClipSports</span>
        </Link>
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
              <a
                href={t.href}
                className={`lp-btn lp-tool-btn ${t.featured ? "lp-btn-primary" : "lp-btn-outline"}`}
                onClick={(e) => handleToolClick(e, t.href)}
              >
                {t.cta} <span>→</span>
              </a>
            </article>
          ))}
        </section>

        {/* 300×250 rectangle ad — after tools grid */}
        <div className="lp-ad-rectangle">
          <AdSlot format="rectangle" />
        </div>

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

      {/* Sticky 320×50 bottom banner */}
      <div className="lp-ad-banner-sticky">
        <AdSlot format="banner" />
      </div>

    </div>
  );
}
