"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Download, Music, Pause, Play } from "lucide-react";
import { motion } from "framer-motion";
import { musicManager } from "@/lib/music-manager";

const FloatingMusicPlayer: React.FC = () => {
  const pathname = usePathname();
  const [isPlaying, setIsPlaying] = useState(musicManager.getIsPlaying());

  useEffect(() => {
    const unsubscribe = musicManager.subscribe(() => {
      setIsPlaying(musicManager.getIsPlaying());
    });

    setIsPlaying(musicManager.getIsPlaying());
    musicManager.setMusicAllowed(pathname === "/");

    if (pathname !== "/" && musicManager.getIsPlaying()) {
      musicManager.togglePlay();
    }

    return unsubscribe;
  }, [pathname]);

  const togglePlay = () => {
    if (pathname === "/") {
      musicManager.togglePlay();
    }
  };

  const handleDownload = () => {
    musicManager.downloadMusic();
  };

  if (pathname !== "/") {
    return null;
  }

  return (
    <motion.div
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 left-3 md:left-6 z-40"
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.45, type: "spring", stiffness: 280, damping: 24 }}
    >
      <div className="flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-amber-600/95 via-orange-600/95 to-amber-700/95 backdrop-blur-xl text-white p-1.5 pr-2 border border-amber-300/35 shadow-[0_10px_30px_-6px_rgba(217,119,6,0.55)]">
        {/* Play / Pause Primary Pill Button */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause festival theme song" : "Play festival theme song"}
          className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-white text-orange-600 hover:bg-amber-50 flex items-center justify-center shadow-sm transition-transform active:scale-95 shrink-0 touch-manipulation"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current ml-0.5" />
          )}
        </button>

        {/* Track Info + Animated Wave Indicator */}
        <button
          type="button"
          onClick={togglePlay}
          className="flex flex-col items-start text-left pr-1 touch-manipulation"
        >
          <span className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight whitespace-nowrap flex items-center gap-1.5">
            <Music className="h-3 w-3 text-amber-200 hidden sm:inline" />
            <span>Theme Song</span>
          </span>
          <span className="text-[10px] text-amber-100/90 leading-tight flex items-center gap-1">
            {isPlaying ? (
              <>
                <span className="inline-flex items-end gap-[2px] h-2.5">
                  <span className="w-[2px] h-1.5 bg-emerald-300 rounded-full animate-pulse" />
                  <span className="w-[2px] h-2.5 bg-emerald-300 rounded-full animate-bounce" />
                  <span className="w-[2px] h-1.5 bg-emerald-300 rounded-full animate-pulse" />
                </span>
                <span>Playing</span>
              </>
            ) : (
              <span>Tap to play</span>
            )}
          </span>
        </button>

        {/* Divider */}
        <span aria-hidden="true" className="h-5 w-px bg-white/25" />

        {/* Download Track Button */}
        <button
          type="button"
          onClick={handleDownload}
          title="Download Festival Theme Song"
          aria-label="Download festival theme song"
          className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-95 shrink-0 touch-manipulation"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};

export default FloatingMusicPlayer;
