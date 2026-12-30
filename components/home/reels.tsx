"use client";

import { motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import {
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  MessageSquare,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";

const reels = [
  {
    src: "/assets/shorts-video/2027/apun-ko-garden-homestay.mp4",
    title: "Apun Ko Garden Homestay",
    tag: "2027 · Stay",
    description:
      "Accommodation stay along the connecting Zoom, Tatopani & Rock Garden circuit near Jorethang",
  },
  {
    src: "/assets/shorts-video/2027/riverside-eco-homestay.mp4",
    title: "Riverside Eco Homestay",
    tag: "2027 · Stay",
    description:
      "Scenic Rangeet riverside eco-homestay connecting Jorethang Mela with Tatopani & Rock Garden",
  },
  {
    src: "/assets/shorts-video/2027/wayside-amenity.mp4",
    title: "Wayside Amenity (Zoom)",
    tag: "2027 · Stay",
    description:
      "Cottage accommodation at Zoom Wayside Amenity serving visitors along the Zoom, Rock Garden & Tatopani route",
  },
  {
    src: "/assets/shorts-video/maghe-mela-jan10-reel.mp4",
    title: "Maghe Mela Highlights",
    description:
      "Experience the vibrant celebrations and cultural essence of Maghe Mela",
  },
  {
    src: "/assets/shorts-video/reel3.mp4",
    title: "Homestay Experience",
    description: "Traditional homestays offering genuine local hospitality",
  },
  {
    src: "/assets/shorts-video/reel2.mp4",
    title: "Village Cultural Tour",
    description: "Immerse yourself in authentic Sikkimese village culture",
  },
  {
    src: "/assets/shorts-video/reel1.mp4",
    title: "Mountain Trek Adventure",
    description: "Thrilling mountain treks through Sikkim's pristine trails",
  },
  {
    src: "/assets/shorts-video/Passing_Through_Kitam_Bird_Sanctuary_sikkim_visitsikkim_travel_biketrip_720P.mp4",
    title: "Kitam Bird Sanctuary",
    description: "Discover the avian paradise at Kitam Bird Sanctuary",
  },
  {
    src: "/assets/shorts-video/Famous_Place_Tatopani_Ko_Mini_Vlog_Sikkim_Hot_Spring_720P.mp4",
    title: "Tatopani Hot Springs",
    description:
      "Experience the natural hot springs and scenic beauty of Tatopani",
  },
  {
    src: "/assets/shorts-video/chakung_west_sikkim_720P.mp4",
    title: "Chakung - West Sikkim",
    description:
      "Explore the breathtaking landscapes of Chakung in West Sikkim",
  },
];

export function Reels() {
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRefs = useRef<(IntersectionObserver | null)[]>([]);

  const playVideo = (index: number) => {
    if (videoRefs.current[index]) {
      videoRefs.current.forEach((video, i) => {
        if (i !== index && video) {
          video.pause();
        }
      });

      const video = videoRefs.current[index];
      video?.play().catch(() => {
        // Autoplay blocked until interaction
      });
    }
  };

  const toggleMute = () => {
    const currentVideo = videoRefs.current[currentReelIndex];
    if (!currentVideo) return;
    currentVideo.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  useEffect(() => {
    if (videoRefs.current[currentReelIndex]) {
      playVideo(currentReelIndex);
    }
  }, [currentReelIndex]);

  const handleIntersection = (entries: IntersectionObserverEntry[]) => {
    entries.forEach((entry) => {
      const index = parseInt(entry.target.getAttribute("data-index") || "0", 10);
      if (entry.isIntersecting) {
        setCurrentReelIndex(index);
        playVideo(index);
      } else if (videoRefs.current[index]) {
        videoRefs.current[index]?.pause();
      }
    });
  };

  useEffect(() => {
    const setupObservers = () => {
      if (!containerRef.current) return;

      reels.forEach((_, index) => {
        const observer = new IntersectionObserver(handleIntersection, {
          threshold: 0.5,
          root: containerRef.current,
        });
        observerRefs.current[index] = observer;
      });

      videoRefs.current.forEach((video, index) => {
        if (video && observerRefs.current[index]) {
          observerRefs.current[index]?.observe(video);
        }
      });
    };

    const timer = setTimeout(setupObservers, 100);
    return () => {
      clearTimeout(timer);
      observerRefs.current.forEach((observer) => observer?.disconnect());
    };
  }, []);

  useEffect(() => {
    const firstVideo = videoRefs.current[0];
    if (!firstVideo) return;

    const handleLoadedData = () => {
      playVideo(0);
    };

    firstVideo.addEventListener("loadeddata", handleLoadedData);
    if (firstVideo.readyState >= 2) {
      playVideo(0);
    }

    return () => {
      firstVideo.removeEventListener("loadeddata", handleLoadedData);
    };
  }, []);

  return (
    <section className="py-14 sm:py-18 md:py-22 bg-background">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wide mb-3">
            <Clapperboard className="h-3.5 w-3.5" />
            <span>Vertical Stories &amp; Sikkim Trails</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-balance font-playfair tracking-tight text-foreground">
            Mela Shorts &amp; Adventures
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
            Watch 2027 stay spotlights around Zoom, Tatopani &amp; Rock Garden
            alongside vibrant festival moments and eco-tourism trails
          </p>
        </motion.div>

        {/* Desktop Layout: Interactive Phone Reel Frame + Playlist Switcher */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
          {/* Reel Frame */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[340px] aspect-[9/16] max-h-[600px] bg-stone-950 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-amber-500/20 border border-amber-500/30">
              <video
                ref={(el) => {
                  videoRefs.current[currentReelIndex] = el;
                }}
                src={reels[currentReelIndex].src}
                className="w-full h-full object-cover"
                muted={isMuted}
                playsInline
                preload="metadata"
                autoPlay
                onEnded={() => {
                  const currentVideo = videoRefs.current[currentReelIndex];
                  currentVideo?.pause();
                  setCurrentReelIndex((prev) => (prev + 1) % reels.length);
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 pointer-events-none" />

              {/* Top Progress Bars */}
              <div className="absolute top-3.5 left-3.5 right-3.5 flex gap-1.5 z-10">
                {reels.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Play short ${index + 1}`}
                    onClick={() => setCurrentReelIndex(index)}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      index === currentReelIndex
                        ? "bg-amber-400"
                        : "bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>

              {/* Prev / Next Overlay Buttons */}
              <button
                type="button"
                aria-label="Previous short"
                onClick={() =>
                  setCurrentReelIndex(
                    (prev) => (prev - 1 + reels.length) % reels.length
                  )
                }
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next short"
                onClick={() =>
                  setCurrentReelIndex((prev) => (prev + 1) % reels.length)
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-xs transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Bottom Caption & Audio Toggle */}
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 z-10">
                <div className="text-white flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Short {currentReelIndex + 1} of {reels.length}
                  </span>
                  <h3 className="text-base font-bold leading-snug">
                    {reels[currentReelIndex].title}
                  </h3>
                  <p className="text-xs text-white/85 mt-1 line-clamp-2">
                    {reels[currentReelIndex].description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="p-2.5 bg-black/55 rounded-full text-white hover:bg-black/80 border border-white/20 transition-colors shrink-0"
                >
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Right Side Story + Playlist Selector */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-3xl font-bold mb-3 font-playfair text-foreground">
                Connecting Stays &amp; Mela Adventures
              </h3>
              <p className="text-base text-muted-foreground leading-relaxed">
                Explore verified homestays and wayside cottages in nearby
                connecting areas including <strong>Zoom</strong>,{" "}
                <strong>Tatopani</strong>, and <strong>Zoom Rock Garden</strong>,
                alongside Kitam Bird Sanctuary and Chakhung trails.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {reels.map((reel, idx) => {
                const isSelected = idx === currentReelIndex;
                return (
                  <button
                    key={reel.src}
                    type="button"
                    onClick={() => setCurrentReelIndex(idx)}
                    className={`text-left p-3.5 rounded-2xl border transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-amber-500/15 to-orange-500/10 border-amber-500/45 shadow-sm"
                        : "bg-card border-border/80 hover:border-amber-500/30 hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-foreground truncate">
                        {reel.title}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          isSelected
                            ? "bg-amber-600 text-white"
                            : reel.tag
                              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isSelected
                          ? "Playing"
                          : reel.tag || String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                      {reel.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/homestays"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <BedDouble className="w-4 h-4" />
                <span>Explore Stays &amp; Homestays</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Inquire About Adventures</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Layout: Responsive Vertical Snap Feed */}
        <div className="lg:hidden">
          <div
            ref={containerRef}
            className="relative w-full max-w-[340px] mx-auto aspect-[9/16] max-h-[70dvh] overflow-y-auto snap-y snap-mandatory rounded-3xl shadow-2xl border border-amber-500/25 bg-stone-950 no-scrollbar"
          >
            {reels.map((reel, index) => (
              <div
                key={reel.src}
                className="relative w-full h-full snap-start flex items-center justify-center bg-stone-950 overflow-hidden"
              >
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={
                    Math.abs(index - currentReelIndex) <= 1 ? reel.src : undefined
                  }
                  data-index={index}
                  className="w-full h-full object-cover"
                  muted={isMuted}
                  playsInline
                  preload={index === currentReelIndex ? "metadata" : "none"}
                  onLoadedData={() => {
                    if (index === currentReelIndex) {
                      setTimeout(() => playVideo(index), 100);
                    }
                  }}
                  onEnded={() => {
                    const currentVideo = videoRefs.current[index];
                    currentVideo?.pause();
                    setCurrentReelIndex((prev) => (prev + 1) % reels.length);
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex gap-1 z-10">
                  {reels.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i === currentReelIndex ? "bg-amber-400" : "bg-white/30"
                      }`}
                    />
                  ))}
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 z-10">
                  <div className="text-white flex-1 min-w-0">
                    {reel.tag && (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">
                        {reel.tag}
                      </span>
                    )}
                    <h3 className="text-base font-bold">{reel.title}</h3>
                    <p className="text-xs text-white/85 mt-0.5 line-clamp-2">
                      {reel.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute video" : "Mute video"}
                    className="p-2.5 bg-black/55 rounded-full text-white hover:bg-black/80 border border-white/20 transition-colors shrink-0 touch-manipulation"
                  >
                    {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] text-muted-foreground mt-3">
            Swipe inside frame to watch all {reels.length} shorts
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/homestays"
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-sm font-semibold rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <BedDouble className="w-4 h-4" />
              <span>Explore Stays</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Inquire About Adventures</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
