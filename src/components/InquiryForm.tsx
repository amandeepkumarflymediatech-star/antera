"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { SITE } from "@/data/site";
import { useToast } from "./ToastProvider";

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "light" | "dark" | "auto";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

interface InquiryFormProps {
  endpoint: string;
  submitLabel: string;
  children: React.ReactNode;
  className?: string;
  turnstileSiteKey?: string;
}

export function InquiryForm({
  endpoint,
  submitLabel,
  children,
  className,
  turnstileSiteKey,
}: InquiryFormProps) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const siteKey =
    turnstileSiteKey || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || SITE.turnstileSiteKey;

  useEffect(() => {
    if (!siteKey) return;

    const renderWidget = () => {
      const container = turnstileContainerRef.current;
      if (!container || !window.turnstile || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(container, {
        sitekey: siteKey,
        theme: "light",
        callback: (token) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup error if already removed
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, scriptLoaded]);

  const resetTurnstile = () => {
    setTurnstileToken("");
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore reset error
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const formData = new FormData(form);
      if (turnstileToken && !formData.get("cf-turnstile-response")) {
        formData.set("cf-turnstile-response", turnstileToken);
      }
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        const msg = data.message || "Thank you! Your inquiry has been received.";
        setStatusMsg({ ok: true, text: msg });
        showToast(msg, "success");
        form.reset();
        resetTurnstile();
      } else {
        const msg = data.message || "Something went wrong. Please try again.";
        setStatusMsg({ ok: false, text: msg });
        showToast(msg, "error");
        resetTurnstile();
      }
    } catch {
      const msg = "Network error. Please try again.";
      setStatusMsg({ ok: false, text: msg });
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={() => setScriptLoaded(true)}
        />
      )}
      {statusMsg && (
        <div className={statusMsg.ok ? "form-success" : "form-error"} role="alert">
          <span>{statusMsg.ok ? "✓" : "✕"}</span>
          <span>{statusMsg.text}</span>
        </div>
      )}
      <form onSubmit={handleSubmit} className={className}>
        <div
          style={{
            display: "none",
            visibility: "hidden",
            position: "absolute",
            left: "-9999px",
          }}
          aria-hidden="true"
        >
          <input type="text" name="website_url_hp" tabIndex={-1} autoComplete="off" />
        </div>
        {children}
        {siteKey && (
          <div
            ref={turnstileContainerRef}
            style={{ margin: "12px 0 16px", minHeight: 65 }}
          />
        )}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          style={{ width: "100%", justifyContent: "center", fontSize: "1rem", padding: "16px" }}
        >
          {submitting ? "Sending..." : submitLabel}
        </button>
      </form>
    </>
  );
}
