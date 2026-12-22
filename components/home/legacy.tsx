"use client";

import { motion } from "framer-motion";
import { Award, Flame, Heart, History, Users } from "lucide-react";

const milestones = [
  {
    year: "1955",
    title: "Foundation",
    description: "First heritage celebration organized at Jorethang",
  },
  {
    year: "1980",
    title: "Expansion",
    description: "Festival grows into an iconic annual tradition",
  },
  {
    year: "2000",
    title: "Recognition",
    description: "Honored with state cultural heritage status",
  },
  {
    year: "Present",
    title: "72 Years",
    description: "Celebrating 72 Years of Culture & Community",
  },
];

const values = [
  {
    icon: Heart,
    label: "Community",
    description: "Building lasting connections",
  },
  {
    icon: Users,
    label: "Diversity",
    description: "Celebrating all cultures",
  },
  {
    icon: Award,
    label: "Excellence",
    description: "Quality in every detail",
  },
  {
    icon: Flame,
    label: "Innovation",
    description: "Tradition meets modernity",
  },
];

export function Legacy() {
  return (
    <section className="py-14 sm:py-18 md:py-22 bg-background border-t border-border/50">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide mb-3">
            <History className="h-3.5 w-3.5" />
            <span>Since 1955 · Sacred Triveni Tradition</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-balance font-playfair tracking-tight text-foreground">
            Our Legacy
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
            Seven decades of cultural celebration, community building, and
            heritage preservation
          </p>
        </motion.div>

        {/* Connected Celebratory Milestones */}
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-10 sm:mb-14">
          {milestones.map((milestone, index) => (
            <motion.div
              key={milestone.year}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              viewport={{ once: true }}
              className="relative rounded-2xl bg-gradient-to-br from-amber-500/8 via-card to-orange-500/5 border border-border/80 p-4 sm:p-6 text-center shadow-xs hover:shadow-md hover:border-amber-500/35 transition-all"
            >
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300 bg-amber-500/12 px-2.5 py-0.5 rounded-full mb-2">
                {milestone.title}
              </span>
              <div className="text-2xl sm:text-4xl font-extrabold font-playfair bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-1.5">
                {milestone.year}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {milestone.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Core Cultural Values */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <motion.div
                key={value.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
                viewport={{ once: true }}
                className="group bg-card rounded-2xl p-4 sm:p-6 text-center border border-border/80 shadow-xs hover:shadow-lg hover:border-primary/35 transition-all duration-300"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-amber-500/15 to-orange-500/15 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
                </div>
                <h3 className="text-base sm:text-lg font-bold font-playfair mb-1 text-foreground">
                  {value.label}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
