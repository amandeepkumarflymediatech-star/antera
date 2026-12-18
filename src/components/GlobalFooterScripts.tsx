"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function GlobalFooterScripts({ html }: { html: string }) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";
    if (!html || !html.trim() || pathname.startsWith("/admin")) return;

    const template = document.createElement("template");
    template.innerHTML = html;

    const nodes = Array.from(template.content.childNodes);
    for (const node of nodes) {
      if (node instanceof HTMLScriptElement) {
        const s = document.createElement("script");
        for (const attr of Array.from(node.attributes)) {
          s.setAttribute(attr.name, attr.value);
        }
        if (!node.src && node.textContent) {
          s.textContent = node.textContent;
        }
        container.appendChild(s);
      } else {
        container.appendChild(node.cloneNode(true));
      }
    }

    return () => {
      container.innerHTML = "";
    };
  }, [html, pathname]);

  return <div ref={containerRef} data-global-footer-scripts="" />;
}
