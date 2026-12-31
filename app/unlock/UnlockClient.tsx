"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getFingerprint } from "../tools/fingerprint";
import "../tools/clipsports.css";

export default function UnlockClient() {
  const params = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const key = params.get("key");
    const sessionId = params.get("session_id");

    if (key) {
      activate(key);
    } else if (sessionId) {
      resolveSession(sessionId);
    } else {
      setStatus("error");
      setErrorMsg("No license key found in link.");
    }
  }, []);

  useEffect(() => {
    if (status !== "success") return;
    if (countdown === 0) { router.push("/clip"); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [status, countdown, router]);

  async function resolveSession(sessionId: string) {
    const res = await fetch("/api/session-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    const data = await res.json();
    if (data.key) {
      await activate(data.key);
    } else {
      setStatus("error");
      setErrorMsg(data.error ?? "Could not find your license key. Check your email.");
    }
  }

  async function activate(key: string) {
    const fingerprint = await getFingerprint();
    const res = await fetch("/api/validate-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, fingerprint }),
    });
    const data = await res.json();
    if (data.valid) {
      localStorage.setItem("cs_pro_key", key.trim().toUpperCase());
      setStatus("success");
    } else {
      setStatus("error");
      setErrorMsg(
        data.reason === "machine_limit"
          ? "This key has reached its 3-device limit. Email hello@clipsports.app to reset."
          : "Invalid license key. Check your email and try again."
      );
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif" }}>
      <div style={{ textAlign: "center", maxWidth: 400, padding: "0 24px" }}>
        {status === "loading" && (
          <>
            <p style={{ fontSize: 20, fontWeight: 700 }}>Activating your license...</p>
            <p style={{ color: "#626976" }}>Just a moment.</p>
          </>
        )}
        {status === "success" && (
          <>
            <p style={{ fontSize: 40, margin: "0 0 12px" }}>✓</p>
            <p style={{ fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>ClipSports Pro activated!</p>
            <p style={{ color: "#626976", margin: "0 0 24px" }}>Taking you back in {countdown}s...</p>
            <button
              onClick={() => router.push("/clip")}
              style={{ padding: "12px 28px", background: "#0866ff", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 }}
            >
              Go back now →
            </button>
          </>
        )}
        {status === "error" && (
          <>
            <p style={{ fontSize: 20, fontWeight: 700, color: "#b91c1c" }}>Activation failed</p>
            <p style={{ color: "#626976" }}>{errorMsg}</p>
            <button
              onClick={() => router.push("/clip")}
              style={{ marginTop: 16, padding: "12px 28px", background: "#0866ff", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 15 }}
            >
              Back to ClipSports
            </button>
          </>
        )}
      </div>
    </div>
  );
}
