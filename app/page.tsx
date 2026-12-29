"use client";

import Link from "next/link";
import "./tools/clipsports.css";

declare const gtag: (...args: unknown[]) => void;

const TOOLS = [
  {
    id: "clip",
    href: "/clip",
    name: "Clip Highlights",
    headline: "The easiest way to clip sports highlights. For free.",
    description: "Upload a video or paste a YouTube link. Mark highlights while watching, then export clips or share a link.",
    cta: "Clip Highlights",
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
    body: "Drop any MP4, MOV, or MKV file directly into the tool — or paste a YouTube link to game footage shared by a coach or parent. Nothing leaves your device.",
  },
  {
    step: "2",
    title: "Mark your highlights while you watch",
    body: "Press H (or tap Highlight on mobile) while the video plays to instantly drop a marker at the current moment. Each marker creates a 10-second clip centered on that play.",
  },
  {
    step: "3",
    title: "Trim and rename each clip",
    body: "Drag the handles on the timeline to fine-tune the start and end of each clip. Give each one a name — 'Goal', 'Save', 'Assist' — to keep your reel organized.",
  },
  {
    step: "4",
    title: "Export or share in one click",
    body: "Export all clips at once as individual files, or merge them into a single highlight reel. For YouTube footage, copy a shareable link that opens your highlights on any device — no download needed.",
  },
];

const FAQ = [
  {
    q: "Is ClipSports free?",
    a: "Yes, completely free. No account, no subscription, no watermarks. All tools on ClipSports are free to use with no limits.",
  },
  {
    q: "Does my video get uploaded to a server?",
    a: "No. All processing happens in your browser using WebAssembly (FFmpeg). Your footage never leaves your device — not even temporarily. This also means it works offline once the page is loaded.",
  },
  {
    q: "What video formats are supported?",
    a: "MP4, MOV, and MKV. These cover the vast majority of footage from phones, action cameras, and game recording software. Works on both desktop and mobile.",
  },
  {
    q: "What sports does it work for?",
    a: "Any sport with game footage. ClipSports is used for soccer, basketball, football, baseball, lacrosse, hockey, volleyball, gymnastics, swimming, and more. If you have a video file, it works.",
  },
  {
    q: "Can I use ClipSports on my phone?",
    a: "Yes. The YouTube Highlight Marker is fully optimized for mobile — load a game link, tap Highlight while you watch, and copy a shareable link. The file-based Clip Extractor works on mobile but is best on desktop for precise timeline editing.",
  },
  {
    q: "How does the YouTube Highlight Marker work?",
    a: "Paste any YouTube link — game footage shared by a coach, club, or parent — and mark moments while you watch. ClipSports generates a shareable link that anyone can open to jump directly to your highlights. No downloads, no editing software needed.",
  },
  {
    q: "Can I re-edit my highlight video later?",
    a: "Yes. Your 'Your Highlight Video' link encodes all your clip timestamps in the URL itself. Paste it back into ClipSports at any time to reopen the editor with all your highlights loaded — add more clips, remove old ones, then copy a new link.",
  },
  {
    q: "How long does it take to export clips?",
    a: "Export speed depends on your device and clip length, but most clips export in a few seconds. All processing runs locally on your CPU — no internet connection required after the page loads.",
  },
  {
    q: "Can coaches and parents use this?",
    a: "Absolutely. ClipSports is designed for the whole sports family — athletes building recruiting reels, parents capturing game moments, and coaches reviewing footage with their team. No technical knowledge required.",
  },
  {
    q: "Is there a limit on video file size or length?",
    a: "There is no hard limit — full game footage works. Very large files (over 4GB) may be slower to load on some devices. For best performance, use a laptop or desktop for long full-game files.",
  },
];

const USE_CASES = [
  {
    title: "Youth sports recruiting reels",
    body: "Athletes use ClipSports to build highlight reels from game footage for college recruiting. Upload full game video, mark every standout play, and export a polished reel in minutes — no editing experience needed.",
  },
  {
    title: "Share game moments with family",
    body: "Paste the YouTube link your coach shared after the game. Mark the goal, the save, the big play — then send one link to grandparents, relatives, and friends who couldn't be there. They click and go straight to the moment.",
  },
  {
    title: "Coach film review",
    body: "Coaches use the YouTube Marker to highlight teaching moments in game footage. Mark defensive breakdowns, great reads, positioning errors — then share a link with the team that jumps to each moment for review.",
  },
  {
    title: "Club and academy teams",
    body: "Team managers paste game footage links and let players and parents mark their own moments. Everyone gets the same video; each person builds their own highlight link from it.",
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
              <Link
                href={t.href}
                className={`lp-btn lp-tool-btn ${t.featured ? "lp-btn-primary" : "lp-btn-outline"}`}
                onClick={() => {
                  if (typeof gtag !== "undefined") gtag("event", "tool_cta_clicked", { tool_id: t.id });
                }}
              >
                {t.cta} <span>→</span>
              </Link>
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

        {/* Use Cases */}
        <section className="lp-usecases" id="use-cases">
          <h2 className="lp-usecases-h2">Who uses ClipSports</h2>
          <div className="lp-usecases-grid">
            {USE_CASES.map((u) => (
              <div key={u.title} className="lp-usecase-card">
                <h3 className="lp-usecase-title">{u.title}</h3>
                <p className="lp-usecase-body">{u.body}</p>
              </div>
            ))}
          </div>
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
