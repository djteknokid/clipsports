"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./tools/clipsports.css";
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

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Open your game footage",
    body: "Drop any MP4, MOV, or MKV file directly into the tool. Nothing leaves your device.",
  },
  {
    step: "2",
    title: "Mark your highlights",
    body: "Press H while watching to instantly drop a highlight marker. Adjust the clip start and end on the timeline.",
  },
  {
    step: "3",
    title: "Export in seconds",
    body: "Export all clips at once or merge them into a single highlight reel. Saved directly to your device.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "ClipSports Clip Extractor",
      "url": "https://clipsports.app/clip",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "Any",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "description": "Free browser-based sports video clipper. Mark highlights while watching game footage and export them all at once. No upload required.",
    },
    {
      "@type": "WebApplication",
      "name": "ClipSports Video Merger",
      "url": "https://clipsports.app/merge",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "Any",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "description": "Free browser-based sports video merger. Combine multiple clips into one highlight reel. No upload required.",
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is ClipSports free?",
          "acceptedAnswer": { "@type": "Answer", "text": "Yes, ClipSports is completely free to use with no account required." },
        },
        {
          "@type": "Question",
          "name": "Do I need to upload my video to a server?",
          "acceptedAnswer": { "@type": "Answer", "text": "No. All video processing happens directly in your browser. Your footage never leaves your device." },
        },
        {
          "@type": "Question",
          "name": "What video formats does ClipSports support?",
          "acceptedAnswer": { "@type": "Answer", "text": "ClipSports supports MP4, MOV, and MKV video files." },
        },
      ],
    },
  ],
};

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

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
            Clip youth sports highlights and create highlight reels right in your browser — for soccer, basketball, football, and more.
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

        {/* How it works */}
        <section className="lp-how" id="how-it-works">
          <h2 className="lp-how-h2">How it works</h2>
          <div className="lp-how-steps">
            {HOW_IT_WORKS.map((s) => (
              <div key={s.step} className="lp-how-step">
                <span className="lp-how-num">{s.step}</span>
                <div>
                  <h3 className="lp-how-title">{s.title}</h3>
                  <p className="lp-how-body">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy */}
        <section className="lp-privacy" id="about">
          <h2 className="lp-privacy-h2">Your footage. Your device.</h2>
          <p className="lp-privacy-desc">
            No cloud storage. No waiting for uploads. All video processing happens locally in your browser using WebAssembly — your footage never leaves your device.
          </p>
        </section>

        {/* FAQ */}
        <section className="lp-faq" id="faq">
          <h2 className="lp-faq-h2">Frequently asked questions</h2>
          <dl className="lp-faq-list">
            <div className="lp-faq-item">
              <dt>Is ClipSports free?</dt>
              <dd>Yes, completely free. No account, no subscription, no watermarks.</dd>
            </div>
            <div className="lp-faq-item">
              <dt>Does my video get uploaded to a server?</dt>
              <dd>No. All processing happens in your browser using WebAssembly. Your footage never leaves your device.</dd>
            </div>
            <div className="lp-faq-item">
              <dt>What video formats are supported?</dt>
              <dd>MP4, MOV, and MKV. Works on desktop and mobile.</dd>
            </div>
            <div className="lp-faq-item">
              <dt>What sports does it work for?</dt>
              <dd>Any sport with game footage — soccer, basketball, football, baseball, lacrosse, hockey, and more.</dd>
            </div>
          </dl>
        </section>

      </main>

      <footer className="lp-footer lp-container">
        <span>© 2026 ClipSports</span>
        <span>Made for sports parents and athletes.</span>
      </footer>

    </div>
  );
}
