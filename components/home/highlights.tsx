"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Palette, Trophy, Utensils, Landmark } from "lucide-react";

const highlights = [
  {
    title: "Cultural Arts",
    category: "Heritage",
    icon: Palette,
    description:
      "Traditional folk dance, classical music, and vibrant cultural performances celebrating Sikkim's heritage.",
    image: "/assets/Festival Highlights/cultural.jpg",
    accent: "from-amber-500 to-orange-600",
  },
  {
    title: "Sports & Games",
    category: "Athletics",
    icon: Trophy,
    href: "/football",
    description:
      "12th All India CM Gold Cup Football matches, traditional sports competitions, and games for all ages.",
    image: "/assets/Festival Highlights/sports.jpg",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    title: "Culinary Journey",
    category: "Flavors",
    icon: Utensils,
    description:
      "Authentic Sikkimese delicacies, organic festive food stalls, and street food from regional chefs.",
    image: "/assets/Festival Highlights/culinary.jpg",
    accent: "from-rose-500 to-orange-600",
  },
  {
    title: "Exhibitions",
    category: "Handicrafts",
    icon: Landmark,
    description:
      "Historical artifacts, SARAS rural artisan stalls, floriculture showcases, and organic farm displays.",
    image: "/assets/Festival Highlights/exibition.jpg",
    accent: "from-indigo-500 to-sky-600",
  },
];

export function Highlights() {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-background via-amber-50/40 to-amber-50/70 dark:via-background dark:to-background">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide mb-3">
            <Compass className="h-3.5 w-3.5" />
            <span>15–22 January · Curated Experiences</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-balance font-playfair tracking-tight text-foreground">
            Festival Highlights
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
            Discover the diverse experiences that make our festival
            unforgettable
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {highlights.map((highlight, index) => {
            const Icon = highlight.icon;
            return (
              <motion.div
                key={highlight.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
                viewport={{ once: true }}
                className="group"
              >
                <Link
                  href={(highlight as { href?: string }).href || "/events"}
                  className="h-full rounded-2xl overflow-hidden bg-card border border-border/80 hover:border-amber-500/45 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-amber-100 dark:bg-stone-900 overflow-hidden">
                    <Image
                      src={highlight.image}
                      alt={highlight.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      quality={78}
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white bg-gradient-to-r ${highlight.accent} shadow-md`}
                    >
                      <Icon className="h-3 w-3" />
                      {highlight.category}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold mb-1.5 font-playfair text-foreground group-hover:text-primary transition-colors">
                        {highlight.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {highlight.description}
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-semibold text-primary pt-1">
                      <span>Explore Program</span>
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
