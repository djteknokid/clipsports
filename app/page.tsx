"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ClipPlayer from "./tools/ClipPlayer";
import "./tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const HOW_ITEMS = [
  {
    id: "your-video",
    title: "Your video",
    body: "Drop any MP4, MOV, or MKV file directly into ClipSports. Mark highlights while watching, trim each clip, and export them all at once — no upload, no account, nothing leaves your device.",
  },
  {
    id: "youtube-link",
    title: "YouTube link",
    body: "Paste any YouTube link — game footage shared by a coach, club, or parent. Watch right inside ClipSports, tap Highlight to mark moments, then copy a shareable link your whole team can open.",
  },
  {
    id: "clipsports-link",
    title: "ClipSports link",
    body: "Every highlight session generates a shareable link that encodes all your timestamps. Anyone can open it to jump straight to your highlights — no app download, no account required.",
  },
];

const FAQ = [
  {
    q: "Is ClipSports free?",
    a: "Yes — 4 free highlights per session, no card needed. Pro is $4.99 one-time for unlimited highlights.",
  },
  {
    q: "Does my video get uploaded to a server?",
    a: "No. All processing happens in your browser using WebAssembly (FFmpeg). Your footage never leaves your device — not even temporarily.",
  },
  {
    q: "What video formats are supported?",
    a: "MP4, MOV, and MKV. Works on both desktop and mobile.",
  },
  {
    q: "What sports does it work for?",
    a: "Any sport with game footage — soccer, basketball, football, baseball, lacrosse, hockey, volleyball, gymnastics, and more.",
  },
  {
    q: "Can I use ClipSports on my phone?",
    a: "Yes. The YouTube Highlight Marker is fully optimized for mobile — load a game link, tap Highlight while you watch, and copy a shareable link.",
  },
  {
    q: "How does the YouTube Highlight Marker work?",
    a: "Paste any YouTube link — game footage shared by a coach, club, or parent — and mark moments while you watch. ClipSports generates a shareable link that anyone can open to jump directly to your highlights.",
  },
  {
    q: "Can I re-edit my highlight video later?",
    a: "Yes. Your highlight link encodes all timestamps in the URL itself. Paste it back into ClipSports at any time to reopen the editor with all your highlights loaded.",
  },
  {
    q: "Can coaches and parents use this?",
    a: "Absolutely. ClipSports is designed for athletes building recruiting reels, parents capturing game moments, and coaches reviewing footage with their team.",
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
      "@type": "FAQPage",
      "mainEntity": FAQ.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
};

export default function Home() {
  const [openItem, setOpenItem] = useState<string>("your-video");

  return (
    <div className="lp-body">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      {/* Header */}
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <Image src="/logo.png" alt="ClipSports" width={160} height={40} priority style={{ height: 32, width: "auto" }} />
        </Link>
        <nav className="lp-nav">
          <a href="#how-it-works" className="lp-nav-link">How it works</a>
          <Link href="/examples" className="lp-nav-link">Examples</Link>
          <a href="#faq" className="lp-nav-link">FAQ</a>
          <Link href="/contact" className="lp-nav-link">Contact</Link>
        </nav>
      </header>

      <main className="lp-container">

        {/* Hero */}
        <section className="lp-hero">
          <div className="lp-hero-left">
            <div className="lp-hero-badge">⚡ 100% IN-BROWSER · INSTANT EXPORT</div>
            <h1 className="lp-hero-h1">
              Clip Highlight Reels From<br />
              <span className="lp-blue">Your Video or YouTube Link</span>
            </h1>
            <ul className="lp-hero-bullets">
              <li>No account required</li>
              <li>No upload required</li>
              <li>4 free highlights — no card needed</li>
            </ul>
            <Link
              href="/clip"
              className="lp-btn lp-btn-primary lp-hero-cta"
              onClick={() => { if (typeof gtag !== "undefined") gtag("event", "hero_cta_clicked", {}); }}
            >
              Start Clipping Free →
            </Link>
          </div>
          <div className="lp-hero-right">
            <Image
              src="/hero-screenshot.png"
              alt="ClipSports app showing YouTube game footage with highlight markers on the timeline"
              width={848}
              height={672}
              priority
              className="lp-hero-img"
            />
          </div>
        </section>

        {/* How it works */}
        <section className="lp-how" id="how-it-works">
          <h2 className="lp-how-h2">How it works</h2>
          <div className="lp-accordion">
            {HOW_ITEMS.map((item) => {
              const open = openItem === item.id;
              return (
                <div key={item.id} className={`lp-accordion-item${open ? " open" : ""}`}>
                  <button
                    className="lp-accordion-trigger"
                    onClick={() => setOpenItem(open ? "" : item.id)}
                    aria-expanded={open}
                  >
                    <span>{item.title}</span>
                    <svg className="lp-accordion-chevron" width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  {open && <p className="lp-accordion-body">{item.body}</p>}
                </div>
              );
            })}
          </div>
        </section>

        {/* See it in action */}
        <section style={{ padding: "48px 0 0" }}>
          <h2 style={{ fontSize: "clamp(22px,3vw,32px)", fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 8px" }}>
            See it in action
          </h2>
          <p style={{ fontSize: 15, color: "var(--muted)", margin: "0 0 24px" }}>
            2016 NBA Slam Dunk Contest — Aaron Gordon vs Zach LaVine, every dunk clipped with ClipSports.
          </p>
          <ClipPlayer url="https://www.clipsports.app/marker/share?v=vGrzKRBwGX4&m=W1szNjYsMzcyLCIiXSxbMzgxLDQwMiwiIl0sWzQ4NSw0OTAsIiJdLFs1MTEsNTIzLCIiXSxbOTIxLDkyOSwiIl0sWzk0NCw5NzAsIiJdLFsxMDY1LDEwNzAsIiJdLFsxMDgzLDExMDYsIiJdLFsxMjQ1LDEyNTAsIiJdLFsxMjc0LDEyOTIsIiJdLFsxMzA0LDEzMTEsIiJdLFsxMzI2LDEzMzEsIiJdLFsxMzQ1LDEzNjksIiJdLFsxNDE0LDE0MTgsIiJdLFsxNDQyLDE0NzAsIiJdLFsxNTA3LDE1MTEsIiJdLFsxNTM0LDE1NDksIiJdLFsxNjM1LDE2MzcsIiJdLFsxNjUwLDE2NzQsIiJdLFsxNzA2LDE3MTIsIiJdLFsxNzI3LDE3NTAsIiJdLFsxODM3LDE4NDIsIiJdLFsxODYwLDE4ODgsIiJdLFsxOTI5LDE5MzMsIiJdLFsxOTUwLDE5OTEsIiJdXQ" />
          <div style={{ marginTop: 16 }}>
            <Link href="/examples" className="lp-btn lp-btn-outline" style={{ fontSize: 14 }}>
              See more examples →
            </Link>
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
            {FAQ.map((item) => (
              <div key={item.q} className="lp-faq-item">
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

      </main>

      <footer className="lp-footer lp-container">
        <span>© 2026 ClipSports</span>
        <span>
          <Link href="/contact" style={{ color: "var(--muted)", textDecoration: "none" }}>Contact</Link>
          {" · "}
          <Link href="/privacy" style={{ color: "var(--muted)", textDecoration: "none" }}>Privacy Policy</Link>
          {" · "}
          <Link href="/terms" style={{ color: "var(--muted)", textDecoration: "none" }}>Terms of Service</Link>
        </span>
      </footer>
    </div>
  );
}
