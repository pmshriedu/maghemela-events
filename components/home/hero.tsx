"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  // AudioLines,
  Calendar,
  ChevronDown,
  MapPin,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { NavigationBlocker } from "../ui/navigation-blocker";

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "default" | "outline";
  size?: "default" | "lg";
}

const Button: React.FC<ButtonProps> = ({
  children,
  className = "",
  variant = "default",
  size = "default",
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center rounded-md font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  const variants: Record<"default" | "outline", string> = {
    default: "bg-amber-500 text-black hover:bg-amber-600",
    outline:
      "border border-white/35 bg-white/10 text-white hover:bg-white/20",
  };
  const sizes: Record<"default" | "lg", string> = {
    default: "h-10 px-4 py-2",
    lg: "min-h-[44px] sm:min-h-[48px] px-5 sm:px-6 py-2.5 text-sm md:text-base",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Deterministic celebration confetti & festive bokeh (hydration-safe, warm marigold & Sikkim palette)
const CELEBRATION_COLORS = [
  "#fbbf24", // marigold gold
  "#f97316", // saffron orange
  "#ef4444", // crimson
  "#10b981", // emerald
  "#38bdf8", // sky blue
  "#fde047", // warm yellow
];

const CONFETTI_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: ((i * 37 + 7) % 96) + 2,
  size: i % 4 === 0 ? 10 : i % 3 === 0 ? 8 : 6,
  isRibbon: i % 3 === 0,
  color: CELEBRATION_COLORS[i % CELEBRATION_COLORS.length],
  duration: 4.5 + (i % 5) * 0.9,
  delay: (i % 6) * 0.45,
  drift: i % 2 === 0 ? 18 : -18,
  desktopOnly: i % 2 === 1,
}));

const FestiveCelebrationLayer = () => {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      {/* Subtle Top Himalayan Ceremonial Accent Bar */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sky-500 via-amber-400 via-50% to-emerald-500 opacity-85 z-20" />

      {/* Warm Celebratory Ambient Glows */}
      <div className="hidden sm:block absolute -top-24 left-1/3 w-[480px] sm:w-[720px] h-[340px] rounded-full bg-amber-500/20 blur-[110px]" />
      <div className="hidden md:block absolute top-1/3 -left-24 w-72 h-72 rounded-full bg-orange-500/15 blur-[95px]" />
      <div className="hidden md:block absolute bottom-1/4 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-[95px]" />

      {/* Floating Celebration Confetti & Ribbons */}
      {CONFETTI_PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          className={`${p.isRibbon ? "rounded-xs" : "rounded-full"} ${
            p.desktopOnly ? "hidden sm:block" : ""
          }`}
          style={{
            position: "absolute",
            left: `${p.left}%`,
            width: p.isRibbon ? p.size * 0.55 : p.size,
            height: p.isRibbon ? p.size * 1.6 : p.size,
            background: p.color,
          }}
          initial={{
            y: -24,
            x: 0,
            rotate: 0,
            opacity: 0,
          }}
          animate={{
            y: ["0vh", "105vh"],
            x: [0, p.drift, -p.drift * 0.5, 0],
            rotate: [0, 180, 360],
            opacity: [0, 0.85, 0.85, 0],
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
  );
};

export default function Hero() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  useEffect(() => {
    setIsClient(true);
    const timer = setTimeout(() => setShowCelebration(true), 250);
    return () => clearTimeout(timer);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  const videos = [
    "/assets/herosection/hero.mp4",
    "/assets/herosection/hero2.mp4",
    "/assets/herosection/drone4.mp4",
    "/assets/herosection/drone7.mp4",
  ];
  const [loadedVideos, setLoadedVideos] = useState<number[]>([0]);

  useEffect(() => {
    const nextIdx = (currentVideoIndex + 1) % videos.length;
    const prefetchTimer = setTimeout(() => {
      setLoadedVideos((prev) =>
        prev.includes(nextIdx) ? prev : [...prev, nextIdx]
      );
    }, 5500);
    return () => clearTimeout(prefetchTimer);
  }, [currentVideoIndex, videos.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentVideoIndex((prevIndex) => {
        const next = (prevIndex + 1) % videos.length;
        setLoadedVideos((prev) => (prev.includes(next) ? prev : [...prev, next]));
        return next;
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [videos.length]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-[74dvh] sm:min-h-[78dvh] lg:min-h-[82dvh] flex items-center justify-center overflow-hidden bg-stone-950"
    >
      {/* Background Video Slideshow (Progressive Loading — 1 active clip first instead of 4x 30MB downloads) */}
      <motion.div
        className="absolute inset-0 w-full h-full bg-stone-950"
        style={isClient ? { scale } : {}}
      >
        {videos.map((videoSrc, index) => {
          if (!loadedVideos.includes(index)) return null;
          return (
            <motion.video
              key={videoSrc}
              autoPlay
              loop
              muted
              playsInline
              preload={index === 0 ? "metadata" : "none"}
              poster={
                index === 0 ? "/heritage-festival-celebration.jpg" : undefined
              }
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: index === 0 ? 1 : 0 }}
              animate={{ opacity: index === currentVideoIndex ? 1 : 0 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            >
              <source src={videoSrc} type="video/mp4" />
            </motion.video>
          );
        })}
        {/* Fallback background for mobile */}
        <div className="absolute inset-0 bg-[url('/heritage-festival-celebration.jpg')] bg-cover bg-center md:hidden" />
      </motion.div>

      {/* Atmospheric Vignette & Warm Heritage Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85 lg:bg-gradient-to-r lg:from-black/75 lg:via-black/55 lg:to-black/70" />
      <div className="absolute inset-0 bg-gradient-to-tr from-amber-950/35 via-transparent to-emerald-950/30" />

      {/* Festive Celebration Layer */}
      {showCelebration && <FestiveCelebrationLayer />}

      {/* Split Hero Container (Centered Frosted White Crest above Left Logo Showcase & Right Content) */}
      <div className="container mx-auto px-4 pt-5 pb-14 sm:pt-7 sm:pb-16 lg:py-10 relative z-10 max-w-7xl">
        {/* Centered Ceremonial Ivory-Gold Medallion Crest spanning above both sections */}
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-3 sm:mb-4 lg:mb-5"
        >
          <div className="relative flex items-center justify-center">
            {/* Soft warm celebratory aureole */}
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-full border border-dashed border-amber-300/50 animate-[spin_28s_linear_infinite] pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-amber-400/25 blur-xl scale-115 pointer-events-none"
            />
            {/* Warm luminous ivory-champagne medallion so dark bronze horns & black attire pop crisply */}
            <div className="relative rounded-full p-2.5 sm:p-3 bg-[radial-gradient(circle_at_center,_rgba(255,251,235,0.96)_0%,_rgba(254,243,199,0.90)_68%,_rgba(245,158,11,0.42)_100%)] backdrop-blur-md border-2 border-amber-300/80 ring-4 ring-amber-500/20 shadow-[0_14px_40px_-6px_rgba(245,158,11,0.55)]">
              <Image
                src="/assets/logo.png"
                alt="Maghey Sankranti Mela Logo"
                width={96}
                height={96}
                sizes="(max-width: 640px) 72px, 96px"
                quality={85}
                className="object-contain drop-shadow-md w-18 h-18 sm:w-20 sm:h-20 lg:w-24 lg:h-24"
                priority
              />
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-center">
          {/* LEFT COLUMN: Heritage Pill + Hero Logo Showcase */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 flex flex-col items-center justify-center"
          >
            {/* Heritage Edition Pill */}
            <div className="mb-2.5 sm:mb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-300/45 text-amber-200 text-[10px] sm:text-xs font-semibold tracking-wider uppercase shadow-md">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse" />
                <span>72 Years of Heritage · 1955–2027</span>
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse" />
              </div>
            </div>

            {/* Hero Logo Artwork */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.7 }}
              className="relative w-full max-w-[270px] sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl mx-auto"
            >
              <div className="absolute inset-6 bg-amber-500/20 blur-3xl rounded-full pointer-events-none" />
              <div className="relative w-full h-auto">
                <Image
                  src="/mmhero.png"
                  alt="Maghey Sankranti Mela - Jorethang, Nayabazar, Namchi District, Sikkim"
                  width={1369}
                  height={970}
                  sizes="(max-width: 640px) 270px, (max-width: 1024px) 448px, 576px"
                  quality={85}
                  className="w-full h-auto object-contain drop-shadow-[0_14px_35px_rgba(0,0,0,0.7)] rounded-lg"
                  priority
                  style={{
                    maxWidth: "100%",
                    height: "auto",
                  }}
                />
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN: Festival Details, Description, CTAs & Quote */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            {/* Date & Venue Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-2.5 mb-3.5 sm:mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium shadow-md">
                <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400 shrink-0" />
                <span>15–22 January</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium shadow-md">
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0" />
                <span>Jorethang Nayabazar, Sikkim</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-base md:text-lg lg:text-xl text-stone-100/95 max-w-2xl leading-relaxed drop-shadow-md mb-5 sm:mb-6">
              Experience Sikkim&apos;s grandest cultural festival at the sacred
              confluence of Rangeet and Rammam rivers. Celebrating 72 years of
              heritage, tradition, and unity from{" "}
              <span className="text-amber-300 font-semibold">
                January 15-22
              </span>{" "}
              at Jorethang Nayabazar, Namchi District.
            </p>

            {/* Responsive Frosted-Glass CTA Group */}
            <div className="w-full max-w-md sm:max-w-2xl lg:max-w-none flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
              {/* Primary Frosted Amber CTA */}
              <motion.div
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <NavigationBlocker href="/events" className="block w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto rounded-full px-5 sm:px-6 text-sm md:text-base font-bold text-white shadow-[0_10px_28px_-6px_rgba(245,158,11,0.5)] hover:shadow-[0_14px_34px_-6px_rgba(245,158,11,0.7)] transition-all duration-300 bg-gradient-to-r from-amber-500/90 to-orange-600/90 hover:from-amber-500 hover:to-orange-600 backdrop-blur-xl border border-amber-300/50 touch-manipulation"
                  >
                    <span>Explore Events</span>
                    <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5 shrink-0" />
                  </Button>
                </NavigationBlocker>
              </motion.div>

              {/* Secondary Frosted Glass CTA (Sarvam Live Call CTA commented out & hidden) */}
              <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto">
                {/* <motion.div
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto"
                >
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("maghe-ai:start-live-call")
                        );
                      }
                    }}
                    className="w-full sm:w-auto rounded-full px-3.5 sm:px-5.5 text-xs sm:text-sm md:text-base font-semibold shadow-lg transition-all duration-300 bg-white/12 hover:bg-white/20 backdrop-blur-xl text-white border border-white/30 hover:border-emerald-300/60 gap-2 touch-manipulation"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                    <AudioLines className="h-4 w-4 text-emerald-300 shrink-0" />
                    <span className="truncate whitespace-nowrap">Maghe AI Live</span>
                  </Button>
                </motion.div> */}

                <motion.div
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto"
                >
                  <NavigationBlocker href="/about" className="block w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto rounded-full px-5 sm:px-6 text-sm md:text-base font-semibold shadow-lg transition-all duration-300 border border-white/30 bg-white/10 hover:bg-white/18 backdrop-blur-xl text-white/95 hover:border-amber-300/55 touch-manipulation"
                    >
                      <span className="truncate whitespace-nowrap">Our Heritage</span>
                    </Button>
                  </NavigationBlocker>
                </motion.div>
              </div>
            </div>

            {/* Celebratory Caption */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="mt-4 lg:border-l-2 lg:border-amber-400/55 lg:pl-4 max-w-xl"
            >
              <p className="text-xs sm:text-sm text-amber-100/90 font-light italic tracking-wide drop-shadow-xs">
                &ldquo;Where Rivers Meet, Where Cultures Converge, Where Hearts
                Meet in Joy&rdquo;
              </p>
              <p className="text-[11px] sm:text-xs text-stone-300/75 mt-1">
                Join thousands in celebrating tradition, adventure, and
                spiritual unity
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Subtle Scroll Hint (Desktop only) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8, y: [0, 5, 0] }}
        transition={{
          opacity: { delay: 1.1, duration: 0.6 },
          y: { repeat: Infinity, duration: 2.2, ease: "easeInOut" },
        }}
        className="hidden lg:flex flex-col items-center gap-0.5 absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none text-white/70"
      >
        <span className="text-[10px] uppercase tracking-[0.2em] font-medium">
          Scroll to Explore
        </span>
        <ChevronDown className="h-4 w-4 text-amber-300" />
      </motion.div>
    </section>
  );
}

// Named export for compatibility
export { Hero };
