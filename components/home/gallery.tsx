"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Filter,
  History,
  X,
  ZoomIn,
} from "lucide-react";

export interface GalleryPhoto {
  src: string;
  alt: string;
  category:
    | "Cultural"
    | "Community"
    | "Sports"
    | "Haat & Stalls"
    | "Entertainment";
  period: "latest" | "past";
  periodLabel: string;
  isPoster?: boolean;
}

const galleryPhotos: GalleryPhoto[] = [
  // 1. Latest Additions
  // {
  //   src: "/assets/gallery/gallery2027new1.png",
  //   alt: "Maghey Sankranti Mela 2027 Lineup & 16 Major Activities Poster",
  //   category: "Entertainment",
  //   period: "latest",
  //   periodLabel: "Latest",
  //   isPoster: true,
  // },
  {
    src: "/magheimages/2027/1827ba85-d75d-4224-932f-3091a16f2677.JPG",
    alt: "Maghey Sankranti Mela — Save The Dates Poster (English)",
    category: "Community",
    period: "latest",
    periodLabel: "Latest",
    isPoster: true,
  },
  {
    src: "/magheimages/2027/e10d9fd0-a349-4b4c-bcc8-4b68e217192f.JPG",
    alt: "Maghey Sankranti Mela — Official Festival Poster (Nepali)",
    category: "Cultural",
    period: "latest",
    periodLabel: "Latest",
    isPoster: true,
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery1.jpeg",
    alt: "Maghey Sankranti Mela Festival Gateway & Welcome Arch",
    category: "Community",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/logo launching.jpg",
    alt: "Maghey Sankranti Mela Official Logo Launch Ceremony",
    category: "Cultural",
    period: "latest",
    periodLabel: "Latest",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery123.jpeg",
    alt: "Nayabazar Main Stage & Concert Production Setup",
    category: "Entertainment",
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

  // 2. Past Celebrations Archive
  {
    src: "/magheimages/2025/DSC00032.jpg",
    alt: "Maghey Sankranti Mela — Opening Celebrations at Jorethang",
    category: "Community",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC00322.jpg",
    alt: "Maghey Sankranti Mela — Cultural Gathering & Stage Moments",
    category: "Cultural",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC03477.jpg",
    alt: "Maghey Sankranti Mela — Traditional Stage Showcase",
    category: "Cultural",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC03478.jpg",
    alt: "Maghey Sankranti Mela — Folk Ensemble & Festivities",
    category: "Cultural",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04604.jpg",
    alt: "Maghey Sankranti Mela — Visitor Crowd & Bazaar Vibe",
    category: "Community",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04627.jpg",
    alt: "Maghey Sankranti Mela — Artisan Pavilions & Local Stalls",
    category: "Haat & Stalls",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04637.jpg",
    alt: "Maghey Sankranti Mela — Cultural Dance & Heritage Costumes",
    category: "Cultural",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04677.jpg",
    alt: "Maghey Sankranti Mela — Fairground & Community Celebration",
    category: "Entertainment",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04692.jpg",
    alt: "Maghey Sankranti Mela — Exhibition Stalls & Local Produce",
    category: "Haat & Stalls",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04776.jpg",
    alt: "Maghey Sankranti Mela — Cultural Performances & Crowd Joy",
    category: "Entertainment",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04781.jpg",
    alt: "Maghey Sankranti Mela — Evening Stage & Riverfront Gatherings",
    category: "Community",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/magheimages/2025/DSC04792.jpg",
    alt: "Maghey Sankranti Mela — Grand Festival Finale Moments",
    category: "Cultural",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/assets/gallery/sports.jpg",
    alt: "11th All India Chief Minister's Gold Cup Football Match",
    category: "Sports",
    period: "past",
    periodLabel: "Past",
  },
  {
    src: "/assets/gallery/handicrafts.jpg",
    alt: "Traditional Sikkim Cane, Bamboo & Handloom Crafts",
    category: "Haat & Stalls",
    period: "past",
    periodLabel: "Past",
  },
];

const FILTERS = [
  { id: "all", label: "All Photos", icon: Filter },
  { id: "latest", label: "Latest" },
  { id: "past", label: "Past", icon: History },
  { id: "cultural", label: "Cultural & Heritage" },
  { id: "sports", label: "Sports & CM Gold Cup" },
  { id: "haat", label: "Haat, SARAS & Stalls" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export function Gallery() {
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null
  );
  const [showAllInPreview, setShowAllInPreview] = useState(false);

  const filteredPhotos = galleryPhotos.filter((photo) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "latest") return photo.period === "latest";
    if (activeFilter === "past") return photo.period === "past";
    if (activeFilter === "cultural") return photo.category === "Cultural";
    if (activeFilter === "sports") return photo.category === "Sports";
    if (activeFilter === "haat") return photo.category === "Haat & Stalls";
    return true;
  });

  const visiblePhotos =
    showAllInPreview || filteredPhotos.length <= 12
      ? filteredPhotos
      : filteredPhotos.slice(0, 12);

  const openModal = (index: number) => {
    setSelectedPhotoIndex(index);
  };

  const closeModal = useCallback(() => {
    setSelectedPhotoIndex(null);
  }, []);

  const nextImage = useCallback(() => {
    setSelectedPhotoIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredPhotos.length
    );
  }, [filteredPhotos.length]);

  const prevImage = useCallback(() => {
    setSelectedPhotoIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (selectedPhotoIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex, closeModal, nextImage, prevImage]);

  return (
    <>
      <section
        className="py-14 sm:py-18 md:py-22 bg-gradient-to-b from-background via-muted/20 to-background"
        id="gallery"
      >
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Section Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-10"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/12 text-amber-800 dark:text-amber-300 border border-amber-500/25 mb-3">
              <Camera className="w-3.5 h-3.5 text-amber-600" />
              <span>Visual Archive &amp; Memories</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-balance font-playfair tracking-tight text-foreground">
              Festival Gallery
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
              Moments captured from recent editions and past celebrations
            </p>
          </motion.div>

          {/* Horizontal Scrollable Mobile Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            viewport={{ once: true }}
            className="flex items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-2 mb-6 sm:mb-8"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              const Icon = "icon" in filter ? filter.icon : null;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(filter.id);
                    setSelectedPhotoIndex(null);
                    setShowAllInPreview(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer border whitespace-nowrap shrink-0 touch-manipulation ${
                    isActive
                      ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-600 shadow-md"
                      : "bg-card text-foreground border-border hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-200 hover:border-amber-500/30"
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        isActive ? "text-white" : "text-amber-600"
                      }`}
                    />
                  )}
                  <span>{filter.label}</span>
                </button>
              );
            })}
          </motion.div>

          {/* Active Filter Counter */}
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 px-1">
            <span>
              Showing{" "}
              <strong className="text-foreground">{visiblePhotos.length}</strong>{" "}
              of <strong className="text-foreground">{filteredPhotos.length}</strong>{" "}
              photo{filteredPhotos.length === 1 ? "" : "s"}
            </span>
            {activeFilter !== "all" && (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("all");
                  setShowAllInPreview(false);
                }}
                className="text-primary hover:underline font-semibold"
              >
                Reset to all photos
              </button>
            )}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {visiblePhotos.map((photo, index) => (
              <motion.div
                key={`${photo.src}-${index}`}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: (index % 8) * 0.04, duration: 0.35 }}
                viewport={{ once: true }}
                className={`relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer border border-border/80 shadow-sm hover:shadow-xl transition-all duration-300 ${
                  photo.isPoster ? "bg-stone-950" : "bg-muted/40"
                }`}
                onClick={() => openModal(index)}
              >
                <Image
                  src={photo.src || "/placeholder.svg"}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  quality={75}
                  className={`${
                    photo.isPoster ? "object-contain p-1.5" : "object-cover"
                  } group-hover:scale-105 transition-transform duration-500`}
                />

                {/* Status Badge (Latest 2027 vs Past 2025) */}
                <div className="absolute top-2.5 right-2.5 z-10 pointer-events-none">
                  {photo.period === "latest" ? (
                    <span className="inline-flex items-center bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-white/30">
                      Latest
                    </span>
                  ) : (
                    <span className="inline-flex items-center bg-black/65 text-white/95 text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-xs border border-white/20">
                      Past
                    </span>
                  )}
                </div>

                {/* Readable Mobile + Desktop Bottom Gradient Caption */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-2.5 sm:p-4 z-10">
                  <div className="hidden sm:flex justify-end">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                      <ZoomIn className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-auto">
                    <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider text-amber-300 block">
                      {photo.category} · {photo.periodLabel}
                    </span>
                    <p className="text-white text-[11px] sm:text-sm font-semibold line-clamp-2 mt-0.5 drop-shadow leading-snug">
                      {photo.alt}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* View Full Gallery Link Button */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mt-8 sm:mt-12 flex flex-wrap items-center justify-center gap-3"
          >
            {!showAllInPreview && filteredPhotos.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllInPreview(true)}
                className="inline-flex items-center gap-2 px-6 py-3 sm:px-7 sm:py-3.5 bg-card text-foreground border border-border hover:border-amber-500/45 rounded-full font-semibold text-sm sm:text-base transition-all duration-200 shadow-xs"
              >
                <span>Show All {filteredPhotos.length} Photos</span>
              </button>
            )}
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 px-6 py-3 sm:px-8 sm:py-3.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-full font-semibold text-sm sm:text-base hover:from-amber-700 hover:to-orange-700 transition-all duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-0.5"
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
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative max-w-5xl max-h-[92vh] w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeModal}
                className="absolute -top-11 right-0 text-white/85 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-7 h-7" />
              </button>

              <div className="relative aspect-video md:aspect-[16/10] w-full max-h-[70vh] rounded-xl overflow-hidden bg-black/70 border border-white/10 shadow-2xl">
                <Image
                  src={filteredPhotos[selectedPhotoIndex].src}
                  alt={filteredPhotos[selectedPhotoIndex].alt}
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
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
                    type="button"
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

              {filteredPhotos.length > 1 && (
                <div className="mt-4 flex justify-center gap-2 overflow-x-auto max-w-full pb-1 px-2 no-scrollbar">
                  {filteredPhotos.map((photo, idx) => (
                    <button
                      key={idx}
                      type="button"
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
