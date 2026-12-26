"use client";

import { useEffect } from "react";

export function MermaidInit() {
  useEffect(() => {
    const existing = document.querySelector("script[data-zk0-mermaid]");
    const run = () => {
      const mermaid = (
        window as unknown as {
          mermaid?: {
            initialize: (opts: Record<string, unknown>) => void;
            run: (opts?: { querySelector?: string }) => Promise<void>;
          };
        }
      ).mermaid;
      if (!mermaid) return;
      mermaid.initialize({
        startOnLoad: false,
        theme: "default",
        securityLevel: "loose",
      });
      void mermaid.run({ querySelector: ".mermaid" });
    };
    if (existing) {
      run();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js";
    script.dataset.zk0Mermaid = "true";
    script.onload = run;
    document.body.appendChild(script);
  }, []);
  return (
    <style>{`
      .mermaid {
        display: block;
        margin: 1em 0;
        padding: 1em;
        background-color: #f8f9fa;
        border: 1px solid #dee2e6;
        border-radius: 0.25rem;
        overflow-x: auto;
      }
    `}</style>
  );
}
