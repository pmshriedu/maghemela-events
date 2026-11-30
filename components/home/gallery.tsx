"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, History, Filter } from "lucide-react";

export interface GalleryPhoto {
  src: string;
  alt: string;
  category: "Cultural" | "Community" | "Sports" | "Haat & Stalls" | "Entertainment";
  period: "latest" | "past";
  periodLabel: string;
}

const galleryPhotos: GalleryPhoto[] = [
  // 1. Latest Additions (New Year 2027 Edition)
  {
    src: "/assets/gallery/banner gallery/bn0gallery1.jpeg",
    alt: "Maghey Sankranti Mela 2027 Festival Gateway & Welcome Arch",
    category: "Community",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/logo launching.jpg",
    alt: "72nd Maghey Sankranti Mela 2027 Official Logo Launch Ceremony",
    category: "Cultural",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery12.jpeg",
    alt: "Nayabazar Mela Ground & Rangeet River Confluence Banners",
    category: "Community",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery123.jpeg",
    alt: "Nayabazar Main Stage & Headliner Concert Production Setup",
    category: "Entertainment",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallerynew1.jpeg",
    alt: "Indigenous Heritage Pavilion & Ethnic Exhibition Galleries",
    category: "Cultural",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallerynew2.jpeg",
    alt: "SARAS National Rural Artisans & Traditional Crafts Stalls",
    category: "Haat & Stalls",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery12ds.jpeg",
    alt: "Triveni Ghat Evening Maha Aarti & Cultural River Stage",
    category: "Cultural",
    period: "latest",
    periodLabel: "Latest",
  },

  // 2. Past Celebrations Archive (2026 and earlier)
  {
    src: "/assets/gallery/culture.jpg",
    alt: "Traditional Himalayan Folk Dance Performance",
    category: "Cultural",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/crowd 1.jpg",
    alt: "Festival Crowd Gathering at Jorethang Nayabazar",
    category: "Community",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/gurung dance.jpg",
    alt: "Indigenous Gurung Community Cultural Dance Showcase",
    category: "Cultural",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/sports.jpg",
    alt: "11th All India Chief Minister's Gold Cup Football Match",
    category: "Sports",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/giant wheel.jpg",
    alt: "Carnival Giant Wheel Attraction & Fairground",
    category: "Entertainment",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/handicrafts.jpg",
    alt: "Traditional Sikkim Cane, Bamboo & Handloom Crafts",
    category: "Haat & Stalls",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/book stall.jpg",
    alt: "Regional Literature Exhibition & Book Fair Stalls",
    category: "Haat & Stalls",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/Damphu.jpg",
    alt: "Traditional Damphu Folk Music & Cultural Instruments",
    category: "Cultural",
    period: "past",
    periodLabel: "Past Celebration",
  },
  {
    src: "/assets/gallery/crowd 2.jpg",
    alt: "Community Gathering & Riverbank Celebrations",
    category: "Community",
    period: "past",
    periodLabel: "Past Celebration",
  },
];

const FILTERS = [
  { id: "all", label: "All Photos", icon: Filter },
  { id: "latest", label: "Latest" },
  { id: "past", label: "Past Celebrations", icon: History },
  { id: "cultural", label: "Cultural & Heritage" },
  { id: "sports", label: "Sports & CM Gold Cup" },
  { id: "haat", label: "Haat, SARAS & Stalls" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export function Gallery() {
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const filteredPhotos = galleryPhotos.filter((photo) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "latest") return photo.period === "latest";
    if (activeFilter === "past") return photo.period === "past";
    if (activeFilter === "cultural") return photo.category === "Cultural";
    if (activeFilter === "sports") return photo.category === "Sports";
    if (activeFilter === "haat") return photo.category === "Haat & Stalls";
    return true;
  });

  const openModal = (index: number) => {
    setSelectedPhotoIndex(index);
  };

  const closeModal = () => {
    setSelectedPhotoIndex(null);
  };

  const nextImage = () => {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((selectedPhotoIndex + 1) % filteredPhotos.length);
  };

  const prevImage = () => {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((selectedPhotoIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (selectedPhotoIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex, filteredPhotos.length]);

  return (
    <>
      <section className="py-20 bg-background" id="gallery">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Section Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200 mb-3">
              <History className="w-3.5 h-3.5 text-amber-600" />
              <span>Visual Archive &amp; Memories</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-balance text-foreground">
              Gallery
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
              Moments captured from past celebrations
            </p>
          </motion.div>

          {/* Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="flex items-center justify-center gap-2 flex-wrap mb-10"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              const Icon = "icon" in filter ? filter.icon : null;
              return (
                <button
                  key={filter.id}
                  onClick={() => {
                    setActiveFilter(filter.id);
                    setSelectedPhotoIndex(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? "bg-amber-600 text-white border-amber-600 shadow-md transform scale-105"
                      : "bg-card text-foreground border-border hover:bg-amber-50 hover:text-amber-900 hover:border-amber-300"
                  }`}
                >
                  {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-amber-600"}`} />}
                  <span>{filter.label}</span>
                </button>
              );
            })}
          </motion.div>

          {/* Active Filter Counter */}
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 px-1">
            <span>
              Showing <strong className="text-foreground">{filteredPhotos.length}</strong> photo
              {filteredPhotos.length === 1 ? "" : "s"}
            </span>
            {activeFilter !== "all" && (
              <button
                onClick={() => setActiveFilter("all")}
                className="text-amber-600 hover:underline font-medium"
              >
                Reset to all photos
              </button>
            )}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {filteredPhotos.map((photo, index) => (
              <motion.div
                key={`${photo.src}-${index}`}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: (index % 8) * 0.05, duration: 0.4 }}
                viewport={{ once: true }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden group cursor-pointer border border-border/80 bg-muted/40 shadow-sm hover:shadow-xl transition-all duration-300"
                onClick={() => openModal(index)}
              >
                {/* Photo Element */}
                <Image
                  src={photo.src || "/placeholder.svg"}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-108 transition-transform duration-500"
                />

                {/* Status Badge (Latest vs Past) */}
                <div className="absolute top-3 right-3 z-10 pointer-events-none">
                  {photo.period === "latest" ? (
                    <span className="inline-flex items-center bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md border border-white/30 backdrop-blur-xs">
                      Latest
                    </span>
                  ) : (
                    <span className="inline-flex items-center bg-black/60 text-white/90 text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-xs border border-white/20">
                      Past Celebration
                    </span>
                  )}
                </div>

                {/* Dark Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 z-10">
                  <div className="flex justify-end">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                      <ZoomIn className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300">
                      {photo.category}
                    </span>
                    <p className="text-white text-sm font-semibold line-clamp-2 mt-0.5 drop-shadow">
                      {photo.alt}
                    </p>
                    <p className="text-gray-300 text-[11px] mt-1">
                      {photo.periodLabel}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* View Full Gallery Link Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-full font-semibold text-base hover:from-amber-700 hover:to-orange-700 transition-all duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <span>Explore Complete Photo Archive</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhotoIndex !== null && filteredPhotos[selectedPhotoIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl max-h-[92vh] w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={closeModal}
                className="absolute -top-11 right-0 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-7 h-7" />
              </button>

              {/* Main Image Container */}
              <div className="relative aspect-video md:aspect-[16/10] w-full max-h-[72vh] rounded-xl overflow-hidden bg-black/70 border border-white/10 shadow-2xl">
                <Image
                  src={filteredPhotos[selectedPhotoIndex].src}
                  alt={filteredPhotos[selectedPhotoIndex].alt}
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              {/* Navigation Arrows */}
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute left-2 sm:-left-12 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/90 text-white p-2.5 sm:p-3 rounded-full border border-white/20 shadow-lg transition-all"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute right-2 sm:-right-12 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/90 text-white p-2.5 sm:p-3 rounded-full border border-white/20 shadow-lg transition-all"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </>
              )}

              {/* Caption & Metadata */}
              <div className="mt-3 text-center px-4 max-w-2xl">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    {filteredPhotos[selectedPhotoIndex].category}
                  </span>
                  <span className="text-gray-500">•</span>
                  <span className="text-xs text-gray-300">
                    {filteredPhotos[selectedPhotoIndex].periodLabel}
                  </span>
                </div>
                <p className="text-white text-sm sm:text-base font-medium">
                  {filteredPhotos[selectedPhotoIndex].alt}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {selectedPhotoIndex + 1} of {filteredPhotos.length}
                </p>
              </div>

              {/* Thumbnails Row */}
              {filteredPhotos.length > 1 && (
                <div className="mt-4 flex justify-center gap-2 overflow-x-auto max-w-full pb-1 px-2 no-scrollbar">
                  {filteredPhotos.map((photo, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPhotoIndex(idx);
                      }}
                      className={`shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border-2 transition-all ${
                        idx === selectedPhotoIndex
                          ? "border-amber-500 scale-105 shadow-md"
                          : "border-gray-700 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={56}
                        height={56}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
