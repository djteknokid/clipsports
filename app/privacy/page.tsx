import type { Metadata } from "next";
import Link from "next/link";
import "../tools/clipsports.css";

export const metadata: Metadata = {
  title: "Privacy Policy — ClipSports",
  description: "ClipSports privacy policy. Learn how we handle your data — your video files never leave your device.",
  alternates: { canonical: "https://clipsports.app/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="lp-body">
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <path d="M7 5L26 16L7 27Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
          </svg>
          <span>ClipSports</span>
        </Link>
      </header>

      <main className="lp-container" style={{ maxWidth: 680, paddingBottom: 64 }}>
        <section style={{ padding: "40px 0 32px" }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 8px" }}>
            Privacy Policy
          </h1>
          <p style={{ fontSize: 14, color: "var(--muted)", margin: 0 }}>
            Last updated: December 28, 2026
          </p>
        </section>

        <div className="lp-prose">
          <h2>Overview</h2>
          <p>
            ClipSports ("we", "us", or "our") operates the website at clipsports.app. This Privacy Policy describes how we collect, use, and protect information when you use our free sports video tools.
          </p>
          <p>
            The short version: <strong>your video files never leave your device.</strong> All video processing happens entirely in your browser using WebAssembly. We do not upload, store, or transmit your video footage to any server.
          </p>

          <h2>Information We Collect</h2>

          <h3>Information you provide</h3>
          <p>
            ClipSports does not require an account to use. We do not collect your name, email address, or any personal information. No registration is required.
          </p>

          <h3>YouTube links</h3>
          <p>
            When you use the YouTube Marker feature, you paste a YouTube video URL into our tool. That URL is used solely to embed the YouTube player in your browser. We do not store or log YouTube URLs you enter. The embedded player is provided by YouTube (Google LLC) and subject to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's Privacy Policy</a>.
          </p>

          <h3>Automatically collected information</h3>
          <p>
            We use Google Analytics (GA4) and Google Tag Manager to collect anonymous usage data, including:
          </p>
          <ul>
            <li>Pages visited and time spent on each page</li>
            <li>Browser type, operating system, and device type</li>
            <li>General geographic location (country/city level)</li>
            <li>How you arrived at our site (search, direct, referral)</li>
            <li>Tool interactions (e.g., when a video is loaded or clips are exported)</li>
          </ul>
          <p>
            This data is collected in aggregate and cannot be used to identify you personally. It helps us understand how ClipSports is used so we can improve it.
          </p>

          <h2>Advertising</h2>
          <p>
            ClipSports displays advertisements through Google AdSense. Google may use cookies and similar technologies to serve ads based on your prior visits to this site and other sites. You can opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google's Ads Settings</a>.
          </p>

          <h2>Cookies</h2>
          <p>
            We do not set any first-party cookies. Third-party services we use (Google Analytics, Google AdSense, YouTube) may set cookies in accordance with their own privacy policies. You can control cookies through your browser settings.
          </p>

          <h2>Your Video Files</h2>
          <p>
            When you upload a video file to ClipSports, that file is processed entirely within your browser using WebAssembly technology. <strong>Your video is never uploaded to our servers.</strong> It never leaves your device. We have no access to your video content whatsoever.
          </p>
          <p>
            Exported clips and highlight reels are saved directly to your device. We do not retain copies.
          </p>

          <h2>Shared Highlight Links</h2>
          <p>
            When you use the "Copy link" feature in YouTube Marker, the highlight timestamps and clip labels are encoded directly in the URL itself — no data is stored on our servers. Anyone with the link can view the highlights; the data lives entirely in the URL string.
          </p>

          <h2>Children's Privacy</h2>
          <p>
            ClipSports is not directed to children under 13. We do not knowingly collect personal information from children. If you believe a child has provided personal information through our site, please contact us and we will delete it.
          </p>

          <h2>Third-Party Services</h2>
          <p>ClipSports uses the following third-party services:</p>
          <ul>
            <li><strong>Google Analytics / GTM</strong> — anonymous usage analytics (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
            <li><strong>Google AdSense</strong> — advertising (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
            <li><strong>YouTube IFrame API</strong> — embedded video playback (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
            <li><strong>Vercel</strong> — website hosting (<a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>)</li>
          </ul>

          <h2>Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated date. Continued use of ClipSports after changes constitutes acceptance of the updated policy.
          </p>

          <h2>Contact</h2>
          <p>
            If you have questions about this Privacy Policy, you can reach us at:{" "}
            <a href="mailto:privacy@clipsports.app">privacy@clipsports.app</a>
          </p>
        </div>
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
