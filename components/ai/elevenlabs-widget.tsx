"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "elevenlabs-convai": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          "agent-id"?: string;
          "variant"?: "tiny" | "compact" | "full" | string;
          "placement"?: string;
          "start-collapsed"?: "never" | "mobile" | "always" | string;
          "mobile-fullscreen"?: "true" | "false" | string;
        },
        HTMLElement
      >;
    }
  }
}

const ELEVENLABS_AGENT_ID = "agent_0301mak8kvsvfgkt8jxp372frrrz";

const SHADOW_RESPONSIVE_CSS = `
  :host {
    --el-overlay-padding: 20px !important;
    box-sizing: border-box !important;
  }
  @media (max-width: 767px) {
    :host {
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: calc(4.6rem + env(safe-area-inset-bottom)) !important;
      width: 100% !important;
      max-width: 100vw !important;
      height: auto !important;
      --el-overlay-padding: 8px !important;
      z-index: 45 !important;
    }
    .overlay {
      top: 8px !important;
      right: 8px !important;
      bottom: 8px !important;
      left: 8px !important;
      max-width: calc(100vw - 16px) !important;
      box-sizing: border-box !important;
    }
    .launcher {
      max-width: calc(100vw - 16px) !important;
      margin-left: auto !important;
    }
    .sheet,
    [data-variant="compact"].sheet,
    [data-variant="expanded"].sheet,
    [data-variant="fullscreen"].sheet {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      height: min(460px, calc(100% - 12px)) !important;
      max-height: calc(100dvh - 6.5rem) !important;
      margin: 0 !important;
      box-sizing: border-box !important;
      border-radius: 18px !important;
    }
  }
`;

export function ElevenLabsWidget() {
  const pathname = usePathname();
  const widgetRef = useRef<HTMLElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const injectShadowStyles = useCallback(() => {
    const el = widgetRef.current as (HTMLElement & { __magheStyled?: boolean }) | null;
    const root = el?.shadowRoot;
    if (!el || !root) return false;

    // Append via adoptedStyleSheets so overrides beat widget's own adoptedStyleSheets
    if (
      typeof CSSStyleSheet !== "undefined" &&
      "adoptedStyleSheets" in root &&
      !el.__magheStyled
    ) {
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(SHADOW_RESPONSIVE_CSS);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        el.__magheStyled = true;
      } catch {
        // Fall through to <style> injection
      }
    }

    if (!root.querySelector("style[data-maghe-responsive]")) {
      const styleEl = document.createElement("style");
      styleEl.setAttribute("data-maghe-responsive", "true");
      styleEl.textContent = SHADOW_RESPONSIVE_CSS;
      root.appendChild(styleEl);
    }

    return true;
  }, []);

  useEffect(() => {
    if (isAdmin) return;

    if (injectShadowStyles()) return;

    let cancelled = false;
    if (typeof customElements !== "undefined" && customElements.whenDefined) {
      customElements.whenDefined("elevenlabs-convai").then(() => {
        if (!cancelled) {
          setTimeout(() => injectShadowStyles(), 50);
          setTimeout(() => injectShadowStyles(), 300);
        }
      });
    }

    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (injectShadowStyles() || attempts > 80) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isAdmin, pathname, injectShadowStyles]);

  // Hide widget across admin portal routes
  if (isAdmin) {
    return null;
  }

  return (
    <>
      <div className="elevenlabs-widget-shell" aria-label="Festival Voice Assistant">
        <elevenlabs-convai
          ref={widgetRef as React.RefObject<HTMLElement>}
          agent-id={ELEVENLABS_AGENT_ID}
          variant={isMobile ? "tiny" : "compact"}
          placement="bottom-right"
          start-collapsed="mobile"
          mobile-fullscreen="false"
        />
      </div>
      <Script
        src="https://unpkg.com/@elevenlabs/convai-widget-embed"
        strategy="afterInteractive"
        onLoad={() => {
          setTimeout(() => injectShadowStyles(), 100);
          setTimeout(() => injectShadowStyles(), 500);
        }}
      />
    </>
  );
}

export default ElevenLabsWidget;
