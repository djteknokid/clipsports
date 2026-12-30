"use client";

import Image from "next/image";
import Link from "next/link";
import "./tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const FAQ = [
  {
    q: "Is ClipSports free?",
    a: "The YouTube Marker and Video Merger are free. Clip Highlights (file-based) gives you 4 free highlights per session — after that, Pro is $4.99 one-time.",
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
      "mainEntity": FAQ.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <div className="lp-body">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      {/* Header */}
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <path d="M7 5L26 16L7 27Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
          </svg>
          <span>ClipSports</span>
        </Link>
        <nav className="lp-nav">
          <a href="#how-it-works" className="lp-nav-link">How it works</a>
          <a href="#tools" className="lp-nav-link">Features</a>
          <a href="#faq" className="lp-nav-link">Pricing (Always Free)</a>
        </nav>
        <Link
          href="/clip"
          className="lp-btn lp-btn-primary"
          style={{ padding: "9px 20px", fontSize: 14 }}
          onClick={() => { if (typeof gtag !== "undefined") gtag("event", "hero_cta_clicked", {}); }}
        >
          Start Clipping Free
        </Link>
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

        {/* Tools */}
        <section className="lp-tools-grid" id="tools">
          {/* Clip Highlights */}
          <article className="lp-tool-card featured">
            <div className="lp-tool-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="1.8"/>
                <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8"/>
                <path d="m8 8 13 13M8 16 21 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className="lp-tool-name">Clip Highlights</h2>
            <p className="lp-tool-headline featured">The easiest way to clip sports highlights. For free.</p>
            <p className="lp-tool-desc">
              Upload a video or paste a YouTube link. Mark highlights while watching, then export clips or share a link. Works on YouTube game footage shared by your coach or club.
            </p>
            <Link
              href="/clip"
              className="lp-btn lp-tool-btn lp-btn-primary"
              onClick={() => { if (typeof gtag !== "undefined") gtag("event", "tool_cta_clicked", { tool_id: "clip" }); }}
            >
              Clip Highlights Now <span>→</span>
            </Link>
          </article>

          {/* Video Merger */}
          <article className="lp-tool-card">
            <div className="lp-tool-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="lp-tool-name">Video Merger</h2>
            <p className="lp-tool-headline">Combine your favorite plays into one epic highlight reel.</p>
            <p className="lp-tool-desc">Drag in multiple clips and merge them into a single highlight video. Export in one click — no editing software needed.</p>
            <Link
              href="/merge"
              className="lp-btn lp-tool-btn lp-btn-outline"
              onClick={() => { if (typeof gtag !== "undefined") gtag("event", "tool_cta_clicked", { tool_id: "merge" }); }}
            >
              Merge Videos <span>→</span>
            </Link>
          </article>
        </section>

        {/* Sport pills */}
        <div className="lp-sport-pills">
          <span>⚽ Soccer</span>
          <span>🏀 Basketball</span>
          <span>🏈 Football</span>
          <span>🥍 Lacrosse</span>
          <span>🏐 Volleyball</span>
          <span>+ More</span>
        </div>

        {/* How it works */}
        <section className="lp-how" id="how-it-works">
          <h2 className="lp-how-h2">How it works</h2>
          <div className="lp-how-steps">
            {[
              {
                step: "1",
                title: "Open your game footage",
                body: "Drop any MP4, MOV, or MKV file — or paste a YouTube link to game footage shared by a coach or parent. Nothing leaves your device.",
              },
              {
                step: "2",
                title: "Mark your highlights while you watch",
                body: "Press H (or tap Highlight on mobile) while the video plays to instantly drop a marker. Each marker creates a 10-second clip centered on that play.",
              },
              {
                step: "3",
                title: "Trim and rename each clip",
                body: "Drag the handles on the timeline to fine-tune each clip. Give each one a name — 'Goal', 'Save', 'Assist' — to keep your reel organized.",
              },
              {
                step: "4",
                title: "Export or share in one click",
                body: "Export all clips as individual files, or merge into a single highlight reel. For YouTube footage, copy a shareable link that opens your highlights on any device.",
              },
            ].map((s) => (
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
          <Link href="/privacy" style={{ color: "var(--muted)", textDecoration: "none" }}>Privacy Policy</Link>
          {" · "}
          <Link href="/terms" style={{ color: "var(--muted)", textDecoration: "none" }}>Terms of Service</Link>
        </span>
      </footer>
    </div>
  );
}
