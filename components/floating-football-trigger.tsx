"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy } from "lucide-react";

type AnimPhase = "init" | "dropping" | "idle";

export function FloatingFootballTrigger() {
  const pathname = usePathname();
  const isHidden = pathname?.startsWith("/admin") || pathname === "/football";
  const isHome = pathname === "/";

  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropPosRef = useRef<HTMLDivElement>(null);
  const dropSpinRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const hasPlayedDropRef = useRef(false);

  const [phase, setPhase] = useState<AnimPhase>("init");

  useEffect(() => {
    if (isHidden) return;
    if (hasPlayedDropRef.current) {
      setPhase("idle");
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      hasPlayedDropRef.current = true;
      setPhase("idle");
      return;
    }

    let rafId = 0;
    let loadFallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let domObserver: MutationObserver | null = null;
    let cancelled = false;
    let hasTriggered = false;
    const activeAnimations: Animation[] = [];

    const hasFullscreenLoader = () =>
      Boolean(document.querySelector('[data-fullscreen-loader="true"]'));

    const startCompositorDrop = async () => {
      const el = wrapperRef.current;
      const posEl = dropPosRef.current;
      const imgEl = dropSpinRef.current;
      const shEl = shadowRef.current;
      const ripEl = rippleRef.current;

      if (!el || !posEl || !imgEl || !posEl.animate || !imgEl.animate) {
        hasPlayedDropRef.current = true;
        setPhase("idle");
        return;
      }

      // Pre-decode PNG into GPU texture cache before Frame 1 so first paint never hitches
      if (typeof imgEl.decode === "function") {
        await imgEl.decode().catch(() => {});
      }
      if (cancelled) return;

      hasPlayedDropRef.current = true;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isDesktop = vw >= 768;

      const destRect = el.getBoundingClientRect();
      const ballW = destRect.width || (isDesktop ? 56 : 52);
      const ballH = destRect.height || (isDesktop ? 56 : 52);
      const endX = destRect.left;
      const endY = destRect.top;

      // Measure settled navbar dock top surface cleanly (independent of dock mount slide)
      const dockSelector = isDesktop
        ? 'nav[aria-label="Primary desktop navigation"]'
        : 'nav[aria-label="Mobile bottom navigation"]';
      const dockEl = document.querySelector<HTMLElement>(dockSelector);

      let dockSurfaceY = vh - (isDesktop ? 76 : 64);
      let dockCenterX = vw * 0.56;

      if (dockEl && dockEl.offsetHeight > 0) {
        if (isDesktop) {
          dockSurfaceY = vh - 24 - dockEl.offsetHeight;
          const dockRect = dockEl.getBoundingClientRect();
          dockCenterX =
            dockRect.width > 0
              ? dockRect.left + dockRect.width * 0.56
              : vw * 0.55;
        } else {
          dockSurfaceY = vh - dockEl.offsetHeight;
          dockCenterX = vw * 0.56;
        }
      }

      const dockX = Math.max(
        endX + (isDesktop ? 120 : 64),
        Math.min(vw - ballW - 24, dockCenterX - ballW / 2)
      );
      const dockY = dockSurfaceY - ballH + 3;

      // Start from top-right inside viewport width (zero horizontal scrollbars on mobile)
      const startX = isDesktop
        ? Math.min(vw - ballW - 28, Math.max(dockX + 180, vw * 0.86))
        : vw - ballW - 12;
      const startY = -ballH - 16;

      // Exact constant-gravity parabola connecting dock rebound apex to destination
      const yPeak = Math.max(
        isDesktop ? 64 : 48,
        Math.min(endY, dockY) - (isDesktop ? 145 : 105)
      );
      const legA = Math.sqrt(Math.max(1, dockY - yPeak));
      const legB = Math.sqrt(Math.max(1, endY - yPeak));
      const uPeak = legA / (legA + legB);
      const halfG2 = Math.pow(legA + legB, 2);

      // Phase durations (seconds)
      const T1 = isDesktop ? 0.68 : 0.62;
      const T_IMPACT = 0.085;
      const T2 = isDesktop ? 0.76 : 0.68;
      const T3A = 0.32;
      const T3B = 0.22;
      const T_TOTAL = T1 + T_IMPACT + T2 + T3A + T3B;
      const durationMs = Math.round(T_TOTAL * 1000);

      // Sample physics trajectory at adaptive timestamps for native compositor interpolation
      const sampleFractions = new Set<number>([0, 1]);
      const STEPS = 52;
      for (let i = 1; i < STEPS; i++) {
        sampleFractions.add(i / STEPS);
      }
      // Extra exact boundary samples around dock contact & settling transitions
      const impactStart = T1 / T_TOTAL;
      const impactMid = (T1 + T_IMPACT * 0.5) / T_TOTAL;
      const impactEnd = (T1 + T_IMPACT) / T_TOTAL;
      const landStart = (T1 + T_IMPACT + T2) / T_TOTAL;
      const hopMid = (T1 + T_IMPACT + T2 + T3A * 0.5) / T_TOTAL;
      const hop2Start = (T1 + T_IMPACT + T2 + T3A) / T_TOTAL;
      const hop2Mid = (T1 + T_IMPACT + T2 + T3A + T3B * 0.5) / T_TOTAL;

      [
        impactStart,
        impactMid,
        impactEnd,
        landStart,
        hopMid,
        hop2Start,
        hop2Mid,
      ].forEach((f) => sampleFractions.add(Math.min(1, Math.max(0, f))));

      const sortedOffsets = Array.from(sampleFractions).sort((a, b) => a - b);

      const posKeyframes: Keyframe[] = [];
      const spinKeyframes: Keyframe[] = [];
      const shadowKeyframes: Keyframe[] = [];

      for (const offset of sortedOffsets) {
        const elapsed = offset * T_TOTAL;
        let curX = endX;
        let curY = endY;
        let curRot = -720;
        let sX = 1;
        let sY = 1;
        let shScale = 0.4;
        let shOp = 0;

        if (elapsed < T1) {
          const u = elapsed / T1;
          const quadU = 0.16 * u + 0.84 * u * u;
          curX = startX + (dockX - startX) * u;
          curY = startY + (dockY - startY) * quadU;
          curRot = -240 * u;
          const stretch = Math.max(0, (u - 0.55) / 0.45);
          sX = 1 - 0.06 * stretch;
          sY = 1 + 0.07 * stretch;
        } else if (elapsed < T1 + T_IMPACT) {
          const u = (elapsed - T1) / T_IMPACT;
          const compress = Math.sin(u * Math.PI);
          curX = dockX - 4 * u;
          curY = dockY + 4 * compress;
          curRot = -240 - 18 * u;
          sX = 1 + 0.24 * compress;
          sY = 1 - 0.23 * compress;
        } else if (elapsed < T1 + T_IMPACT + T2) {
          const u = (elapsed - T1 - T_IMPACT) / T2;
          curX = dockX - 4 + (endX - (dockX - 4)) * u;
          curY = yPeak + halfG2 * Math.pow(u - uPeak, 2);
          const spinEase = 1 - Math.pow(1 - u, 1.4);
          curRot = -258 - 322 * spinEase;

          if (u < 0.16) {
            const snap = Math.sin((u / 0.16) * Math.PI);
            sX = 1 - 0.07 * snap;
            sY = 1 + 0.09 * snap;
          } else if (u > 0.86) {
            const stretch = (u - 0.86) / 0.14;
            sX = 1 - 0.04 * stretch;
            sY = 1 + 0.05 * stretch;
          }

          if (u > 0.82) {
            const p = (u - 0.82) / 0.18;
            shScale = 0.45 + 0.55 * p;
            shOp = 0.35 * p;
          }
        } else if (elapsed < T1 + T_IMPACT + T2 + T3A) {
          const u = (elapsed - T1 - T_IMPACT - T2) / T3A;
          const arc = 4 * u * (1 - u);
          const bounceH = isDesktop ? 26 : 22;
          curX = endX;
          curY = endY - bounceH * arc;
          curRot = -580 - 95 * u;

          if (u < 0.22) {
            const sq = Math.sin((u / 0.22) * Math.PI);
            sX = 1 + 0.14 * sq;
            sY = 1 - 0.13 * sq;
          } else {
            sX = 1 - 0.03 * arc;
            sY = 1 + 0.03 * arc;
          }
          shScale = 1.05 - 0.42 * arc;
          shOp = 0.48 - 0.24 * arc;
        } else {
          const u = (elapsed - T1 - T_IMPACT - T2 - T3A) / T3B;
          const arc = 4 * u * (1 - u);
          curX = endX;
          curY = endY - 8 * arc;
          const easeOut = 1 - Math.pow(1 - u, 2);
          curRot = -675 - 45 * easeOut;

          if (u < 0.25) {
            const sq = Math.sin((u / 0.25) * Math.PI);
            sX = 1 + 0.06 * sq;
            sY = 1 - 0.06 * sq;
          }
          shScale = 1.0 - 0.18 * arc;
          shOp = 0.42 - 0.1 * arc;
        }

        const dx = Math.round((curX - endX) * 100) / 100;
        const dy = Math.round((curY - endY) * 100) / 100;

        posKeyframes.push({
          offset,
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sX.toFixed(3)}, ${sY.toFixed(3)})`,
        });

        spinKeyframes.push({
          offset,
          transform: `rotate(${curRot.toFixed(1)}deg)`,
        });

        shadowKeyframes.push({
          offset,
          transform: `translateX(-50%) scaleX(${shScale.toFixed(3)})`,
          opacity: shOp,
        });
      }

      // Position dock ripple directly via DOM style (zero mid-flight React re-render)
      if (ripEl) {
        ripEl.style.left = `${Math.round(dockX + ballW / 2 - 24)}px`;
        ripEl.style.top = `${Math.round(dockSurfaceY - 4)}px`;
        const ripAnim = ripEl.animate(
          [
            {
              transform: "scale(0.35, 0.7)",
              opacity: 0.75,
            },
            {
              transform: "scale(1.9, 1.15)",
              opacity: 0,
            },
          ],
          {
            delay: Math.round(T1 * 1000),
            duration: 360,
            easing: "ease-out",
            fill: "both",
          }
        );
        activeAnimations.push(ripAnim);
      }

      setPhase("dropping");

      const posAnim = posEl.animate(posKeyframes, {
        duration: durationMs,
        easing: "linear",
        fill: "forwards",
      });

      const spinAnim = imgEl.animate(spinKeyframes, {
        duration: durationMs,
        easing: "linear",
        fill: "forwards",
      });

      activeAnimations.push(posAnim, spinAnim);

      if (shEl) {
        const shAnim = shEl.animate(shadowKeyframes, {
          duration: durationMs,
          easing: "linear",
          fill: "forwards",
        });
        activeAnimations.push(shAnim);
      }

      posAnim.onfinish = () => {
        if (cancelled) return;
        activeAnimations.forEach((a) => {
          try {
            a.cancel();
          } catch {
            // ignore
          }
        });
        setPhase("idle");
      };
    };

    let isDocReady = document.readyState === "complete";

    const cleanupReadiness = () => {
      window.removeEventListener("load", onWindowLoad);
      if (loadFallbackTimer) {
        clearTimeout(loadFallbackTimer);
        loadFallbackTimer = null;
      }
      if (domObserver) {
        domObserver.disconnect();
        domObserver = null;
      }
    };

    const tryLaunch = () => {
      if (cancelled || hasTriggered || !isDocReady) {
        return;
      }
      if (hasFullscreenLoader()) {
        if (!domObserver && typeof MutationObserver !== "undefined") {
          domObserver = new MutationObserver(() => {
            tryLaunch();
          });
          domObserver.observe(document.body, {
            childList: true,
            subtree: true,
          });
        }
        return;
      }
      hasTriggered = true;
      cleanupReadiness();
      // Wait 1 paint frame after loader disappears so the destination page & dock are laid out
      rafId = window.requestAnimationFrame(() => {
        if (!cancelled) {
          void startCompositorDrop();
        }
      });
    };

    const onWindowLoad = () => {
      isDocReady = true;
      tryLaunch();
    };

    if (!isDocReady) {
      window.addEventListener("load", onWindowLoad, { once: true });
      // Do not stall indefinitely if a third-party async script delays window.load
      loadFallbackTimer = setTimeout(() => {
        isDocReady = true;
        tryLaunch();
      }, 2500);
    }

    if (hasFullscreenLoader() && typeof MutationObserver !== "undefined") {
      domObserver = new MutationObserver(() => {
        tryLaunch();
      });
      domObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    tryLaunch();

    return () => {
      cancelled = true;
      cleanupReadiness();
      if (rafId) window.cancelAnimationFrame(rafId);
      activeAnimations.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // ignore
        }
      });
    };
  }, [isHidden]);

  if (isHidden) {
    return null;
  }

  return (
    <>
      {/* GPU-composited dock bounce impact pulse (hidden until WAAPI delay triggers it) */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed z-[54] h-2 w-12 rounded-full bg-amber-300/80 ring-2 ring-white/85 will-change-transform"
      />

      <div
        ref={wrapperRef}
        className={`fixed left-3 md:left-6 ${
          phase === "dropping" ? "z-[55]" : "z-40"
        } ${
          isHome
            ? "bottom-[calc(12.25rem+env(safe-area-inset-bottom))] md:bottom-[152px]"
            : "bottom-[calc(8.5rem+env(safe-area-inset-bottom))] md:bottom-[88px]"
        } ${phase === "init" ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <Link
          href="/football"
          aria-label="Open 12th All India CM Gold Cup Football Tournament 2027"
          className="relative group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
        >
          <div
            className={`relative h-13 w-13 md:h-14 md:w-14 flex items-center justify-center transition-transform duration-200 ${
              phase === "idle" ? "group-hover:scale-110 group-active:scale-95" : ""
            }`}
          >
            {/* Outer Physics Layer driven on GPU compositor via WAAPI */}
            <div
              ref={dropPosRef}
              className="h-full w-full flex items-center justify-center will-change-transform"
            >
              {/* Inner Idle Layer driven on GPU compositor via CSS keyframes */}
              <div
                className={`relative h-full w-full flex items-center justify-center touch-manipulation ${
                  phase === "idle" ? "animate-football-idle-bounce" : ""
                }`}
              >
                {/* Lightweight static radial ambient depth (zero Gaussian blur pass) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-y-1 rounded-full bg-[radial-gradient(closest-side,rgba(0,0,0,0.28),rgba(0,0,0,0))]"
                />
                <img
                  ref={dropSpinRef}
                  src="/football.png"
                  alt="12th CM Gold Cup Football"
                  loading="eager"
                  decoding="async"
                  className={`relative h-full w-full object-contain select-none pointer-events-none will-change-transform ${
                    phase === "idle" ? "animate-football-idle-spin" : ""
                  }`}
                />
              </div>
            </div>

            {/* Pure gradient ground shadow (zero Gaussian blur filter overhead) */}
            <span
              ref={shadowRef}
              aria-hidden="true"
              style={
                phase === "idle"
                  ? undefined
                  : { opacity: 0, transform: "translateX(-50%) scaleX(0.4)" }
              }
              className={`absolute -bottom-1 left-1/2 h-2.5 w-11 rounded-full pointer-events-none ${
                phase === "idle" ? "animate-football-idle-shadow" : ""
              }`}
            >
              <span className="block h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(0,0,0,0.52),rgba(0,0,0,0))]" />
            </span>
          </div>

          {/* Desktop Hover Tooltip */}
          {phase === "idle" && (
            <div className="hidden md:flex opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-events-none absolute left-16 top-1/2 -translate-y-1/2 bg-gradient-to-r from-[#fffaf0] via-amber-50 to-orange-50 text-[#2a1810] text-xs px-3.5 py-2 rounded-xl shadow-[0_10px_28px_-6px_rgba(217,119,6,0.28)] whitespace-nowrap items-center gap-2 border border-amber-300/80 transition-all duration-200">
              <Trophy className="h-3.5 w-3.5 text-orange-600 shrink-0" />
              <div>
                <div className="font-bold leading-tight text-[#2a1810]">
                  12th CM Gold Cup &apos;27
                </div>
                <div className="text-[10px] text-amber-800/80 leading-tight">
                  5–22 Jan · View Fixtures &amp; Bracket
                </div>
              </div>
            </div>
          )}
        </Link>
      </div>
    </>
  );
}

export default FloatingFootballTrigger;
