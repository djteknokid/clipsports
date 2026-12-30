"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import "../tools/clipsports.css";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
      setName(""); setEmail(""); setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="lp-body">
      <header className="lp-header lp-container">
        <Link href="/" className="lp-logo">
          <Image src="/logo.png" alt="ClipSports" width={160} height={40} priority style={{ height: 32, width: "auto" }} />
        </Link>
      </header>

      <main className="lp-container" style={{ maxWidth: 560, paddingTop: 48, paddingBottom: 80 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 8px" }}>Contact us</h1>
        <p style={{ color: "var(--muted)", fontSize: 15, margin: "0 0 32px" }}>
          Have a question, bug report, or just want to say hi? We&apos;ll get back to you within 24 hours.
        </p>

        {status === "success" ? (
          <div className="cs-contact-success">
            <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
            <p style={{ fontWeight: 600, fontSize: 17, margin: "0 0 6px" }}>Message sent!</p>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>We&apos;ll get back to you at {email}.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="cs-contact-form">
            <label className="cs-contact-label">
              Name
              <input
                className="cs-contact-input"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </label>
            <label className="cs-contact-label">
              Email
              <input
                className="cs-contact-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="cs-contact-label">
              Message
              <textarea
                className="cs-contact-input cs-contact-textarea"
                placeholder="What's on your mind?"
                value={message}
                onChange={e => setMessage(e.target.value)}
                required
                rows={5}
              />
            </label>
            {status === "error" && (
              <p style={{ color: "#b91c1c", fontSize: 14, margin: "0 0 12px" }}>
                Something went wrong. Email us directly at <a href="mailto:djteknokid@gmail.com" style={{ color: "inherit" }}>djteknokid@gmail.com</a>.
              </p>
            )}
            <button
              type="submit"
              className="lp-btn lp-btn-primary"
              style={{ width: "100%", padding: "14px", fontSize: 15 }}
              disabled={status === "loading"}
            >
              {status === "loading" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}

        <p style={{ marginTop: 32, fontSize: 14, color: "var(--muted)" }}>
          Or email us directly at{" "}
          <a href="mailto:djteknokid@gmail.com" style={{ color: "var(--blue)" }}>djteknokid@gmail.com</a>
        </p>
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
