"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { WifiOff, Wifi, ArrowRight } from "lucide-react";

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [showRestoredNotice, setShowRestoredNotice] = useState(false);

  useEffect(() => {
    // 1. Initial check
    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine);
    }

    const handleOffline = () => {
      setIsOffline(true);
      setShowRestoredNotice(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowRestoredNotice(true);
      const timer = setTimeout(() => {
        setShowRestoredNotice(false);
      }, 3500);
      return () => clearTimeout(timer);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    // 2. Register Service Worker for PWA & Offline caching
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("Maghe PWA Service Worker registered:", reg.scope);
        })
        .catch((err) => {
          console.warn("Service Worker registration failed:", err);
        });
    }

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (isOffline) {
    return (
      <aside
        aria-live="polite"
        className="fixed top-0 left-0 right-0 z-[100] bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 text-white px-4 py-2 text-xs sm:text-sm font-medium shadow-md flex items-center justify-between animate-in slide-in-from-top duration-300"
      >
        <div className="flex items-center gap-2 max-w-xl mx-auto sm:mx-0">
          <WifiOff className="h-4 w-4 shrink-0 animate-pulse text-amber-200" />
          <span>
            Connection lost. Offline mode active with cached festival guide.
          </span>
        </div>
        <Link
          href="/offline"
          className="inline-flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded-md text-xs font-bold transition-colors shrink-0"
        >
          <span>Offline Guide</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </aside>
    );
  }

  if (showRestoredNotice) {
    return (
      <aside
        aria-live="polite"
        className="fixed top-0 left-0 right-0 z-[100] bg-emerald-600 text-white px-4 py-1.5 text-xs sm:text-sm font-medium shadow-md flex items-center justify-center gap-2 animate-in slide-in-from-top duration-300"
      >
        <Wifi className="h-4 w-4 text-emerald-200" />
        <span>Internet connection restored. You are back online.</span>
      </aside>
    );
  }

  return null;
}
