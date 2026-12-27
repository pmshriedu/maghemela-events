"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Ticket } from "lucide-react";

interface BannerSlide {
  id: string;
  src: string;
  alt: string;
  badge: string;
  href: string;
  ctaLabel: string;
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: "featured-banner",
    src: "/home-caro/second.png",
    alt: "Maghey Sankranti Mela 2027 Featured Showcase Banner",
    badge: "2027 Featured Spotlight",
    href: "/events",
    ctaLabel: "View Events",
  },
  {
    id: "festival-banner",
    src: "/assets/banner/banner.jpg",
    alt: "Maghey Sankranti Mela Banner",
    badge: "Official Festival Banner",
    href: "/events",
    ctaLabel: "View Events",
  },
];

// Deterministic hydration-safe celebratory confetti pieces
const BANNER_CONFETTI_COLORS = [
  "#f59e0b", // amber
  "#ea580c", // saffron orange
  "#ef4444", // crimson
  "#10b981", // emerald
  "#eab308", // marigold
  "#38bdf8", // sky
];

const BANNER_CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: ((i * 41 + 9) % 94) + 3,
  isRibbon: i % 2 === 0,
  size: i % 3 === 0 ? 9 : 6,
  color: BANNER_CONFETTI_COLORS[i % BANNER_CONFETTI_COLORS.length],
  duration: 4.2 + (i % 5) * 0.75,
  delay: (i % 6) * 0.45,
  drift: i % 2 === 0 ? 14 : -14,
  desktopOnly: i % 2 === 1,
}));

export function Banner() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  // Auto-advance every 5 seconds unless user is hovering/touching
  useEffect(() => {
    if (!emblaApi || isPaused || BANNER_SLIDES.length <= 1) return;
    const timer = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [emblaApi, isPaused]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  const currentSlide = BANNER_SLIDES[selectedIndex] || BANNER_SLIDES[0];

  return (
    <section
      aria-label="Festival Showcase Banners"
      className="relative overflow-hidden py-8 sm:py-12 md:py-14 bg-gradient-to-b from-amber-50/75 via-orange-50/35 to-background dark:from-amber-950/15 dark:via-background dark:to-background"
    >
      {/* Celebratory Background Confetti Layer (No neon glow, mobile-safe overflow) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {BANNER_CONFETTI.map((p) => (
          <motion.span
            key={p.id}
            className={`${p.isRibbon ? "rounded-xs" : "rounded-full"} ${
              p.desktopOnly ? "hidden sm:block" : ""
            }`}
            style={{
              position: "absolute",
              left: `${p.left}%`,
              width: p.isRibbon ? p.size * 0.55 : p.size,
              height: p.isRibbon ? p.size * 1.65 : p.size,
              backgroundColor: p.color,
            }}
            initial={{ y: -20, x: 0, rotate: 0, opacity: 0 }}
            animate={{
              y: ["0%", "420px"],
              x: [0, p.drift, -p.drift * 0.5, 0],
              rotate: [0, 180, 360],
              opacity: [0, 0.55, 0.55, 0],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear",
            }}
          />
        ))}
      </div>

      <div className="container relative z-10 mx-auto px-3 sm:px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          {/* Mobile-First Celebratory Header Bar Above Showcase */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card/90 backdrop-blur-xs border border-amber-500/30 shadow-2xs text-[11px] sm:text-xs font-semibold text-amber-800 dark:text-amber-300">
              <Ticket className="h-3.5 w-3.5 text-orange-600 dark:text-amber-400 shrink-0" />
              <span>{currentSlide.badge}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>15–22 January · Jorethang</span>
            </div>
          </div>

          {/* Crisp Framed Carousel Showcase (No Green Glow) */}
          <div
            className="relative rounded-2xl sm:rounded-3xl bg-card border border-amber-500/25 shadow-[0_18px_45px_-15px_rgba(180,83,9,0.22)] overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            {/* Subtle Ceremonial Festive Top Ribbon */}
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 via-60% to-rose-500" />

            {/* Embla Carousel Viewport */}
            <div className="relative bg-gradient-to-br from-[#2a1408] via-[#1b0d06] to-[#2e160a]">
              <div
                ref={emblaRef}
                className="overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
              >
                <div className="flex">
                  {BANNER_SLIDES.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="relative flex-[0_0_100%] min-w-0 aspect-[2.36/1] min-h-[160px] sm:min-h-[240px] md:min-h-[320px] lg:min-h-[390px] overflow-hidden"
                    >
                      {/* Soft ambient color backdrop matching the poster */}
                      <Image
                        src={slide.src}
                        alt=""
                        fill
                        aria-hidden="true"
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 92vw, 1152px"
                        quality={40}
                        className="object-cover scale-110 blur-2xl opacity-45 pointer-events-none select-none"
                      />

                      {/* Crisp Full-Width Banner Artwork */}
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        priority={index === 0}
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 92vw, 1152px"
                        quality={82}
                        className="object-contain select-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Clean Overlay Navigation Arrows on sm+ */}
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous banner"
                className="hidden sm:flex items-center justify-center absolute left-3 md:left-4 top-1/2 -translate-y-1/2 h-9 w-9 md:h-10 md:w-10 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-sm border border-white/25 shadow-lg transition-all active:scale-95 z-10"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next banner"
                className="hidden sm:flex items-center justify-center absolute right-3 md:right-4 top-1/2 -translate-y-1/2 h-9 w-9 md:h-10 md:w-10 rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-sm border border-white/25 shadow-lg transition-all active:scale-95 z-10"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile-First Bottom Control Bar */}
            <div className="bg-card/95 backdrop-blur-xs px-3 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 border-t border-border/70">
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Mobile Touch Prev/Next */}
                <div className="flex sm:hidden items-center gap-1.5">
                  <button
                    type="button"
                    onClick={scrollPrev}
                    aria-label="Previous banner"
                    className="h-9 w-9 rounded-full bg-amber-500/12 active:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-500/20 flex items-center justify-center touch-manipulation"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollNext}
                    aria-label="Next banner"
                    className="h-9 w-9 rounded-full bg-amber-500/12 active:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-500/20 flex items-center justify-center touch-manipulation"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Pagination Dots */}
                <div
                  className="flex items-center gap-1.5"
                  role="tablist"
                  aria-label="Banner slides"
                >
                  {BANNER_SLIDES.map((slide, idx) => {
                    const isActive = idx === selectedIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Go to banner ${idx + 1}`}
                        onClick={() => scrollTo(idx)}
                        className={`h-2 rounded-full transition-all duration-300 touch-manipulation ${
                          isActive
                            ? "w-7 sm:w-9 bg-gradient-to-r from-amber-500 to-orange-600"
                            : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                        }`}
                      />
                    );
                  })}
                </div>

                <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground tabular-nums">
                  {selectedIndex + 1} / {BANNER_SLIDES.length}
                </span>
              </div>

              {/* Primary CTA */}
              <Link href={currentSlide.href}>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  className="min-h-[38px] sm:min-h-[40px] px-4 sm:px-5 py-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs sm:text-sm font-semibold rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 touch-manipulation"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
