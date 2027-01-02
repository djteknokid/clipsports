import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import ClipPlayer from "../tools/ClipPlayer";
import "../tools/clipsports.css";

export const metadata: Metadata = {
  title: "Examples — ClipSports",
  description: "See ClipSports in action with real sports highlights.",
};

const EXAMPLES = [
  {
    id: 1,
    title: "2016 NBA Slam Dunk Contest",
    subtitle: "Aaron Gordon vs Zach LaVine — every dunk",
    url: "https://www.clipsports.app/marker/share?v=vGrzKRBwGX4&m=W1szNjYsMzcyLCIiXSxbMzgxLDQwMiwiIl0sWzQ4NSw0OTAsIiJdLFs1MTEsNTIzLCIiXSxbOTIxLDkyOSwiIl0sWzk0NCw5NzAsIiJdLFsxMDY1LDEwNzAsIiJdLFsxMDgzLDExMDYsIiJdLFsxMjQ1LDEyNTAsIiJdLFsxMjc0LDEyOTIsIiJdLFsxMzA0LDEzMTEsIiJdLFsxMzI2LDEzMzEsIiJdLFsxMzQ1LDEzNjksIiJdLFsxNDE0LDE0MTgsIiJdLFsxNDQyLDE0NzAsIiJdLFsxNTA3LDE1MTEsIiJdLFsxNTM0LDE1NDksIiJdLFsxNjM1LDE2MzcsIiJdLFsxNjUwLDE2NzQsIiJdLFsxNzA2LDE3MTIsIiJdLFsxNzI3LDE3NTAsIiJdLFsxODM3LDE4NDIsIiJdLFsxODYwLDE4ODgsIiJdLFsxOTI5LDE5MzMsIiJdLFsxOTUwLDE5OTEsIiJdXQ",
  },
  {
    id: 2,
    title: "All 8 Curry 3 Pointers",
    subtitle: "Stephen Curry — every three-pointer clipped",
    url: "https://www.clipsports.app/marker/share?v=uJs693eNfuQ&m=W1syMjIyLDIyMzEsIiJdLFsyNzE4LDI3MjYsIiJdLFszMzc1LDMzODIsIiJdLFszNjI0LDM2MzQsIiJdLFs1NjE3LDU2MjMsIiJdLFs1ODQxLDU4NTEsIiJdLFs1ODgxLDU4OTIsIiJdLFs2MDE1LDYwMjUsIiJdXQ",
  },
];

export default function ExamplesPage() {
  return (
    <div className="lp-body">
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <Image src="/logo.png" alt="ClipSports" width={160} height={40} priority style={{ height: 32, width: "auto" }} />
        </Link>
        <nav className="lp-nav">
          <Link href="/marker" className="lp-nav-link">Highlight Marker</Link>
          <Link href="/clip" className="lp-nav-link">Clip Exporter</Link>
          <Link href="/contact" className="lp-nav-link">Contact</Link>
        </nav>
      </header>

      <main className="lp-container" style={{ paddingBottom: 80 }}>
        <section style={{ padding: "56px 0 48px" }}>
          <h1 style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 12px" }}>
            Examples
          </h1>
          <p style={{ fontSize: 17, color: "var(--muted)", margin: 0, maxWidth: 520 }}>
            Real highlights clipped with ClipSports. Paste a YouTube link, mark the moments, share the link.
          </p>
        </section>

        <div className="examples-list">
          {EXAMPLES.map((ex) => (
            <div key={ex.id} className="examples-row">
              <div className="examples-meta">
                <span className="examples-num">#{ex.id}</span>
                <h2 className="examples-title">{ex.title}</h2>
                <p className="examples-subtitle">{ex.subtitle}</p>
                <a
                  href={ex.url}
                  className="lp-btn lp-btn-outline examples-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open full page ↗
                </a>
              </div>
              <div className="examples-player">
                <ClipPlayer url={ex.url} />
              </div>
            </div>
          ))}
        </div>

        <section style={{
          marginTop: 64,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: "40px 32px",
          textAlign: "center",
        }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", margin: "0 0 10px" }}>
            Clip your own highlights
          </h2>
          <p style={{ fontSize: 15, color: "var(--muted)", margin: "0 0 24px" }}>
            Paste any YouTube link, mark moments while you watch, share the link in seconds.
          </p>
          <Link href="/marker" className="lp-btn lp-btn-primary">
            Open Highlight Marker →
          </Link>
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
