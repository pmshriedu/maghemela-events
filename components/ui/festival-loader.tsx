import React from "react";

interface FestivalLoaderProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  className?: string;
}

const FESTIVE_DOTS = [
  { pos: "top-1 left-1/2 -translate-x-1/2", color: "bg-amber-400", delay: "0ms" },
  { pos: "top-4 right-2", color: "bg-rose-500", delay: "250ms" },
  { pos: "bottom-4 right-2", color: "bg-emerald-500", delay: "500ms" },
  { pos: "bottom-1 left-1/2 -translate-x-1/2", color: "bg-orange-500", delay: "750ms" },
  { pos: "bottom-4 left-2", color: "bg-sky-400", delay: "1000ms" },
  { pos: "top-4 left-2", color: "bg-yellow-400", delay: "1250ms" },
];

export function FestivalLoader({
  label = "Maghey Sankranti Mela",
  sublabel = "15–22 Jan · Jorethang",
  fullScreen = true,
  className = "",
}: FestivalLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-fullscreen-loader={fullScreen ? "true" : undefined}
      className={`${
        fullScreen
          ? "min-h-screen w-full bg-[#fffbf2]"
          : "w-full h-full min-h-[260px] bg-gradient-to-br from-[#fffbf2] via-amber-50/55 to-orange-50/40 rounded-2xl border border-amber-200/70"
      } relative flex flex-col items-center justify-center px-6 py-8 overflow-hidden select-none ${className}`}
    >
      {/* Subtle celebratory ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-56 w-56 rounded-full bg-gradient-to-tr from-amber-300/20 via-orange-200/15 to-rose-200/15 blur-3xl"
      />

      {/* Center Emblem */}
      <div className="relative flex flex-col items-center">
        <div className="relative h-28 w-28 flex items-center justify-center">
          {/* Minimal festive prayer-flag & marigold confetti dots */}
          {FESTIVE_DOTS.map((dot, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              style={{ animationDelay: dot.delay }}
              className={`absolute ${dot.pos} h-1.5 w-1.5 rounded-full ${dot.color} opacity-80 animate-pulse`}
            />
          ))}

          {/* Slow rotating dashed heritage aureole */}
          <div
            aria-hidden="true"
            className="absolute inset-1.5 rounded-full border border-dashed border-amber-400/65 animate-[spin_14s_linear_infinite]"
          />

          {/* Saffron-gold active ring */}
          <div
            aria-hidden="true"
            className="absolute inset-3.5 rounded-full border-2 border-amber-200/50 border-t-amber-600 border-r-orange-500 animate-[spin_1.3s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite]"
          />

          {/* Inner ivory medallion holding the festival logo */}
          <div className="relative h-16 w-16 rounded-full bg-white/95 border border-amber-100 shadow-[0_8px_24px_rgba(180,83,9,0.12)] flex items-center justify-center p-2">
            <img
              src="/assets/logo.png"
              alt="Maghey Sankranti Mela"
              width={48}
              height={48}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Minimal typographic caption & sliding saffron hairline */}
        <div className="mt-5 flex flex-col items-center text-center space-y-2.5">
          <p className="font-playfair text-lg sm:text-xl font-semibold tracking-tight text-[#2a1810]">
            {label}
          </p>

          <div
            aria-hidden="true"
            className="h-[2px] w-28 rounded-full bg-amber-200/70 overflow-hidden"
          >
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 animate-festival-slide" />
          </div>

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber-800/70">
            {sublabel}
          </p>
        </div>
      </div>

      <span className="sr-only">Loading, please wait.</span>
    </div>
  );
}
