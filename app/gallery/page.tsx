"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Film,
  Mail,
  Phone,
  X,
} from "lucide-react";

interface GalleryItem {
  src: string;
  title: string;
  category: string;
  year: "2027" | "2025" | "archive";
  isPoster?: boolean;
}

const MAGHE_2027_FILES: GalleryItem[] = [
  {
    src: "/magheimages/2027/1827ba85-d75d-4224-932f-3091a16f2677.JPG",
    title: "72nd Edition Maghey Sankranti Mela 2027 — Save The Dates (15–21 Jan)",
    category: "Community",
    year: "2027",
    isPoster: true,
  },
  {
    src: "/magheimages/2027/e10d9fd0-a349-4b4c-bcc8-4b68e217192f.JPG",
    title: "72nd Edition Maghey Sankranti Mela 2027 — Official Nepali Poster",
    category: "Cultural",
    year: "2027",
    isPoster: true,
  },
];

const MAGHE_2025_FILENAMES = [
  "DSC00032.jpg",
  "DSC00322.jpg",
  "DSC03477.jpg",
  "DSC03478.jpg",
  "DSC04587.jpg",
  "DSC04593.jpg",
  "DSC04604.jpg",
  "DSC04609.jpg",
  "DSC04614.jpg",
  "DSC04615.jpg",
  "DSC04620.jpg",
  "DSC04627.jpg",
  "DSC04628.jpg",
  "DSC04637.jpg",
  "DSC04640.jpg",
  "DSC04645.jpg",
  "DSC04677.jpg",
  "DSC04692.jpg",
  "DSC04776.jpg",
  "DSC04780.jpg",
  "DSC04781.jpg",
  "DSC04783.jpg",
  "DSC04792.jpg",
];

const MAGHE_2025_CATEGORIES = [
  "Community",
  "Cultural",
  "Cultural",
  "Cultural",
  "Cultural",
  "Community",
  "Entertainment",
  "Cultural",
  "Arts",
  "Community",
  "Cultural",
  "Agriculture",
  "Cultural",
  "Cultural",
  "Sports",
  "Community",
  "Entertainment",
  "Agriculture",
  "Entertainment",
  "Cultural",
  "Community",
  "Arts",
  "Cultural",
];

const MAGHE_2025_FILES: GalleryItem[] = MAGHE_2025_FILENAMES.map((file, idx) => ({
  src: `/magheimages/2025/${file}`,
  title: `Maghey Sankranti Mela 2025 — Celebration Moment ${idx + 1}`,
  category: MAGHE_2025_CATEGORIES[idx] || "Cultural",
  year: "2025",
}));

const EXISTING_GALLERY_ITEMS: GalleryItem[] = [
  {
    src: "/assets/gallery/logo launching.jpg",
    title: "72nd Maghey Mela Official Logo Launch Ceremony",
    category: "Cultural",
    year: "2027",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery1.jpeg",
    title: "Festival Welcome Arch & Gateways",
    category: "Community",
    year: "2027",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery12.jpeg",
    title: "Nayabazar Ground & Confluence Banners",
    category: "Community",
    year: "2027",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery123.jpeg",
    title: "Main Stage & Concert Production Setup",
    category: "Entertainment",
    year: "2027",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallery12ds.jpeg",
    title: "Triveni Ghat Evening Sandhya Aarati",
    category: "Cultural",
    year: "2027",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallerynew1.jpeg",
    title: "Indigenous Heritage Pavilion Displays",
    category: "Cultural",
    year: "2027",
  },
  {
    src: "/assets/gallery/banner gallery/bn0gallerynew2.jpeg",
    title: "SARAS Mela & Rural Artisans Pavilion",
    category: "Arts",
    year: "2027",
  },
  {
    src: "/assets/gallery/culture.jpg",
    title: "Cultural Dance Performance",
    category: "Cultural",
    year: "2025",
  },
  {
    src: "/assets/gallery/crowd 1.jpg",
    title: "Festival Crowd Celebration",
    category: "Community",
    year: "2025",
  },
  {
    src: "/assets/gallery/gurung dance.jpg",
    title: "Traditional Gurung Dance",
    category: "Cultural",
    year: "2025",
  },
  {
    src: "/assets/gallery/handicrafts.jpg",
    title: "Traditional Handicrafts",
    category: "Arts",
    year: "2025",
  },
  {
    src: "/assets/gallery/sports.jpg",
    title: "Festival Sports Events",
    category: "Sports",
    year: "2025",
  },
  {
    src: "/assets/gallery/giant wheel.jpg",
    title: "Giant Wheel Attraction",
    category: "Entertainment",
    year: "2025",
  },
  {
    src: "/assets/gallery/book stall.jpg",
    title: "Book Stall Exhibition",
    category: "Arts",
    year: "2025",
  },
  {
    src: "/assets/gallery/Damphu.jpg",
    title: "Damphu Traditional Music",
    category: "Cultural",
    year: "2025",
  },
  {
    src: "/assets/gallery/crowd 2.jpg",
    title: "Community Gathering",
    category: "Community",
    year: "2025",
  },
  {
    src: "/assets/gallery/jore.JPEG",
    title: "Jorethang Festival Scene",
    category: "Cultural",
    year: "2025",
  },
  {
    src: "/assets/gallery/one.jpeg",
    title: "Festival Highlights",
    category: "Cultural",
    year: "2025",
  },
  // Agricultural Haat Archive
  ...[
    "DSC04658.webp",
    "DSC04660.webp",
    "DSC04663.webp",
    "DSC04665.webp",
    "DSC04666.webp",
    "DSC04667.webp",
    "DSC04669.webp",
    "DSC04671.webp",
    "DSC04672.webp",
    "DSC04673.webp",
    "DSC04675.webp",
    "IMG_20260111_110426.webp",
    "IMG_20260111_111559.webp",
    "IMG_20260111_112327.webp",
    "IMG_20260111_112410.webp",
    "IMG_20260111_112453.webp",
    "IMG_20260111_114348.webp",
    "IMG_20260111_114424.webp",
    "IMG_20260111_114526.webp",
    "IMG_20260111_114714.webp",
  ].map((file, idx) => ({
    src: `/assets/agricultural-haatpic/${file}`,
    title: `Agricultural Haat & Farmers Showcase ${idx + 1}`,
    category: "Agriculture",
    year: "archive" as const,
  })),
];

const ALL_GALLERY_IMAGES: GalleryItem[] = [
  ...MAGHE_2027_FILES,
  ...EXISTING_GALLERY_ITEMS.filter((i) => i.year === "2027"),
  ...MAGHE_2025_FILES,
  ...EXISTING_GALLERY_ITEMS.filter((i) => i.year !== "2027"),
];

const CATEGORIES = [
  "All",
  "Latest",
  "Past",
  "Cultural",
  "Community",
  "Sports",
  "Agriculture",
  "Arts",
  "Entertainment",
];

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null
  );

  const filteredImages = ALL_GALLERY_IMAGES.filter((image) => {
    if (selectedCategory === "All") return true;
    if (selectedCategory === "Latest") {
      return image.year === "2027";
    }
    if (selectedCategory === "Past") {
      return image.year === "2025" || image.year === "archive";
    }
    return image.category === selectedCategory;
  });

  const openModal = (index: number) => setSelectedImageIndex(index);
  const closeModal = useCallback(() => setSelectedImageIndex(null), []);

  const nextImage = useCallback(() => {
    setSelectedImageIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredImages.length
    );
  }, [filteredImages.length]);

  const prevImage = useCallback(() => {
    setSelectedImageIndex((prev) =>
      prev === null
        ? null
        : prev === 0
        ? filteredImages.length - 1
        : prev - 1
    );
  }, [filteredImages.length]);

  useEffect(() => {
    if (selectedImageIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedImageIndex, closeModal, nextImage, prevImage]);

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Hero Header */}
        <section className="relative pt-10 pb-8 sm:py-16 px-4 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary mb-4">
                <Camera className="h-3.5 w-3.5" />
                <span>Latest &amp; Past Visual Archive</span>
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4 font-playfair tracking-tight">
                Festival Gallery
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                Explore the latest festival visuals alongside cherished
                celebration moments from Maghey Sankranti Mela.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Scrollable Mobile-First Category Filters */}
        <section className="pt-6 pb-2 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="flex items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-2">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category);
                      setSelectedImageIndex(null);
                    }}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 transition-all touch-manipulation ${
                      isActive
                        ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-600 shadow-sm"
                        : "bg-card text-foreground border-border hover:bg-amber-500/10 hover:border-amber-500/40"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-muted-foreground mt-2 px-1">
              Showing{" "}
              <strong className="text-foreground">
                {filteredImages.length}
              </strong>{" "}
              photos
            </div>
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="py-4 sm:py-6 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredImages.map((image, index) => (
                <motion.div
                  key={`${image.src}-${index}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, delay: (index % 8) * 0.03 }}
                  className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border border-border/80 hover:shadow-xl transition-all duration-300 cursor-pointer ${
                    image.isPoster ? "bg-stone-950" : "bg-card"
                  }`}
                  onClick={() => openModal(index)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {image.isPoster && (
                      <Image
                        src={image.src}
                        alt=""
                        fill
                        aria-hidden="true"
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover scale-110 blur-xl opacity-45 pointer-events-none"
                      />
                    )}
                    <Image
                      src={image.src}
                      alt={image.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className={`${
                        image.isPoster
                          ? "object-contain p-1.5"
                          : "object-cover"
                      } group-hover:scale-105 transition-transform duration-500`}
                    />

                    {/* Edition Badge */}
                    <div className="absolute top-2.5 right-2.5 z-10 pointer-events-none">
                      {image.year === "2027" ? (
                        <span className="inline-flex items-center bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md border border-white/30">
                          Latest
                        </span>
                      ) : (
                        <span className="inline-flex items-center bg-black/65 text-white/95 text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-xs border border-white/20">
                          Past
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2.5 sm:p-4">
                      <div className="text-white">
                        <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">
                          {image.category}
                        </span>
                        <h3 className="font-semibold text-[11px] sm:text-sm line-clamp-2 leading-snug">
                          {image.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Festival Highlights Video */}
        <section className="py-10 sm:py-14 px-4">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-10"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold mb-3">
                <Film className="h-3.5 w-3.5" />
                <span>Highlight Film</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold mb-3 text-foreground font-playfair">
                Festival Highlights Video
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
                Experience the magic and tradition of Maghey Sankranti Mela
                through our highlight reel
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="max-w-4xl mx-auto"
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl bg-black border border-border">
                <video
                  controls
                  className="w-full h-full object-cover"
                  preload="metadata"
                >
                  <source
                    src="/assets/Highlights Video/Highlights.mp4"
                    type="video/mp4"
                  />
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="mt-5 text-center">
                <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-1">
                  Maghey Sankranti Mela Cultural Highlights
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  A celebration of culture, community, and tradition spanning
                  seven decades
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Call to Share */}
        <section className="py-6 sm:py-10 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-amber-500/8 via-card to-emerald-500/8 border border-border shadow-xs">
              <h2 className="text-xl sm:text-3xl font-bold mb-3 text-foreground font-playfair">
                Share Your Memories
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mb-6 max-w-2xl mx-auto leading-relaxed">
                Have photos or videos from past festivals? Share your memories
                with the celebration committee to feature in our archive.
              </p>
              <div className="flex flex-wrap justify-center gap-3 text-xs sm:text-sm">
                <a
                  href="mailto:contact@magheymela.in"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border hover:border-primary/40 transition-colors"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  <span>contact@magheymela.in</span>
                </a>
                <a
                  href="tel:+916296796429"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border hover:border-primary/40 transition-colors"
                >
                  <Phone className="h-4 w-4 text-emerald-600" />
                  <span>+91 6296 796 429</span>
                </a>
                <span className="inline-flex items-center px-4 py-2 bg-card rounded-full border border-border font-medium">
                  #MagheySankrantiMela
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox Modal */}
      {selectedImageIndex !== null && filteredImages[selectedImageIndex] && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={closeModal}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative max-w-5xl max-h-[92vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close image modal"
              className="absolute -top-11 right-0 z-10 p-2 text-white hover:text-gray-300 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 p-2.5 sm:p-3 bg-black/55 hover:bg-black/80 text-white rounded-full border border-white/20 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 p-2.5 sm:p-3 bg-black/55 hover:bg-black/80 text-white rounded-full border border-white/20 transition-colors"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            <div className="relative aspect-video md:aspect-[16/10] max-h-[72vh] rounded-xl overflow-hidden bg-black">
              <Image
                src={filteredImages[selectedImageIndex].src}
                alt={filteredImages[selectedImageIndex].title}
                fill
                className="object-contain"
                priority
              />
            </div>

            <div className="mt-4 text-center text-white px-4">
              <h3 className="text-base sm:text-xl font-semibold mb-1.5">
                {filteredImages[selectedImageIndex].title}
              </h3>
              <div className="inline-flex items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-xs bg-amber-600/90 font-semibold">
                  {filteredImages[selectedImageIndex].year === "2027"
                    ? "Latest"
                    : "Past"}
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs bg-white/15">
                  {filteredImages[selectedImageIndex].category}
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-2">
                {selectedImageIndex + 1} of {filteredImages.length}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      <DesktopDock />
      <MobileNav />
    </>
  );
}
