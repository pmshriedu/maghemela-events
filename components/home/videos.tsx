"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Film, Play, ExternalLink } from "lucide-react";

const videos = [
  {
    url: "https://youtu.be/Gd1okK9O7H8?si=ubqUNkx3HJBp1Dtu",
    title: "Festival Celebration Highlights",
  },
  {
    url: "https://youtube.com/shorts/zoYJzWjrKx0?si=my439sYtMmrgYb3_",
    title: "Rangeet Valley Glimpses",
  },
  {
    url: "https://youtube.com/shorts/ispvtG3CU3k?si=HrnWyxIA002C9RER",
    title: "Cultural Stage & Performances",
  },
  {
    url: "https://youtu.be/naV6EeXMnWw?si=Rrv942HQlzLOgL3j",
    title: "Maghey Mela Jorethang Reel",
  },
];

const getYouTubeThumbnail = (url: string) => {
  const videoId = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:.*v=|.*\/|.*embed\/|.*v\/|.*shorts\/))([^&\n?#]+)/
  )?.[1];
  return videoId
    ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
    : "";
};

export function Videos() {
  return (
    <section className="py-14 sm:py-18 md:py-22 bg-muted/30 border-y border-border/50">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/12 border border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-semibold tracking-wide mb-3">
            <Film className="h-3.5 w-3.5" />
            <span>YouTube &amp; Feature Clips</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-balance font-playfair tracking-tight text-foreground">
            Video Gallery
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
            Experience the sights, music, and festivities through our video
            collection
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {videos.map((video, index) => (
            <motion.div
              key={video.url}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              viewport={{ once: true }}
              className="group"
            >
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl overflow-hidden bg-card border border-border/80 hover:border-amber-500/45 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-video overflow-hidden bg-stone-950">
                  <Image
                    src={getYouTubeThumbnail(video.url)}
                    alt={video.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    quality={75}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-13 h-13 sm:w-14 sm:h-14 bg-white/95 rounded-full flex items-center justify-center shadow-xl ring-4 ring-white/25 group-hover:scale-110 transition-transform">
                      <Play
                        className="w-6 h-6 text-orange-600 ml-0.5"
                        fill="currentColor"
                      />
                    </div>
                  </div>
                  <span className="absolute top-3 right-3 bg-red-600 px-2 py-0.5 rounded-md text-[10px] text-white font-bold uppercase tracking-wider shadow-sm">
                    YouTube
                  </span>
                </div>
                <div className="p-3.5 sm:p-4 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-foreground line-clamp-1">
                    {video.title}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                </div>
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
