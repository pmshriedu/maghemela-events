"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Compass,
  Crown,
  Heart,
  Home,
  Leaf,
  Mail,
  Map,
  MapPin,
  Mountain,
  Palette,
  Phone,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Target,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { Button } from "@/components/ui/button";

const ZONE_LEGEND = [
  {
    no: "1",
    event: "Playground, Cultural Events",
    venue: "Jorethang Main Playground",
  },
  {
    no: "2",
    event: "Parking for Vehicles",
    venue: "Riverside (General & Akaray Parking)",
  },
  {
    no: "3",
    event: "Sandhiya Aarti, Meena Mela, Rangeet Retreat",
    venue: "Nayabazar / Soreng Stand",
  },
  {
    no: "4",
    event: "Expo Events",
    venue: "Van Stand",
  },
  {
    no: "5",
    event: "Traditional Stalls",
    venue: "Old Truck Stand",
  },
  {
    no: "6",
    event: "Expo Exhibitions",
    venue: "SNT Complex",
  },
  {
    no: "7",
    event: "Bangay Bazar",
    venue: "Volleyball Ground",
  },
  {
    no: "8",
    event: "Generation Next Street",
    venue: "Middle Lane",
  },
  {
    no: "9",
    event: "Saras Mela, J.B Line, Manihari Stalls",
    venue: "J.B Line & Market Corridors",
  },
  {
    no: "10",
    event: "Entertainment Zone",
    venue: "Green Park",
  },
  {
    no: "11",
    event: "New Hotels",
    venue: "Near Forest Check Post",
  },
  {
    no: "12",
    event: "Local Hotels",
    venue: "Town & Soreng Stand Areas",
  },
  {
    no: "13",
    event: "Welcome Gate",
    venue: "Festival Entry Points",
  },
  {
    no: "14",
    event: "Organic Market",
    venue: "Food Godown",
  },
  {
    no: "15",
    event: "Departmental Stall",
    venue: "Old Truck Stand",
  },
];

const COLOR_ZONES = [
  { color: "bg-orange-500", label: "1 (Orange) – Playground, Cultural Events" },
  { color: "bg-blue-500", label: "2 (Blue) – Parking for Vehicles / Riverside" },
  {
    color: "bg-purple-500",
    label: "3 (Purple) – Sandhiya Aarti, Meena Mela, Rangeet Retreat / Nayabazar / Soreng Stand",
  },
  { color: "bg-emerald-600", label: "4 & 10 (Green) – Expo Events (Van Stand) & Entertainment Zone (Green Park)" },
  { color: "bg-yellow-500", label: "5 & 8 (Yellow) – Traditional Stalls (Old Truck Stand) & Branded Shops (Middle Lane)" },
  { color: "bg-cyan-500", label: "6 (Cyan) – Expo Exhibitions / SNT Complex" },
  { color: "bg-amber-700", label: "7 (Olive Amber) – Bangay Bazar / Volleyball Ground" },
  { color: "bg-red-500", label: "9 & 12 (Red / Violet) – Saras Mela, J.B Line, Manihari Stalls & Local Hotels" },
];

export default function EventsPage() {
  const [selectedFilter, setSelectedFilter] = useState("All");

  const events = [
    {
      title: "Sandhya Aarati",
      date: "15-22 January",
      time: "5pm-6pm",
      location: "River Confluence",
      description:
        "Sacred evening Aarati with circling lamps, prayers, and devotional music at the Rangeet–Rammam confluence, led by the Mandir Committee and spiritual groups.",
      category: "Spiritual",
      group: "Spiritual & Culture",
      color: "from-orange-500 to-red-500",
      icon: Heart,
      image: "/assets/gallery/eve/Sandhya Aarati.jpeg",
    },
    {
      title: "Traditional Culture & Heritage Mela",
      date: "15-22 January",
      time: "24/7",
      location: "Heritage Pavilion",
      description:
        "Traditional Sikkimese dress, crafts, music, and folk dances paired with community stalls sharing village heritage and cultural stories.",
      category: "Cultural",
      group: "Spiritual & Culture",
      color: "from-amber-500 to-yellow-500",
      icon: Palette,
      image: "/assets/gallery/eve/Traditional Culture & Heritage Mela.jpeg",
    },
    {
      title: "Golden Music & Dance Competition",
      date: "15-22 January",
      time: "10:00 AM - 8:00 PM",
      location: "Main Stage",
      description:
        "Finals showcase bringing Golden Feet, Golden Beat, and Golden Voice together on 18 January with live singing and dance acts into the evening.",
      category: "Cultural",
      group: "Spiritual & Culture",
      color: "from-yellow-500 to-orange-500",
      icon: Palette,
      image: "/assets/gallery/eve/Golden Music & Dance Competition.jpeg",
    },
    {
      title: "12th All India Chief Minister's Gold Cup Football Tournament",
      date: "5-22 January 2027",
      time: "1:30 PM (Final 12:00 PM)",
      location: "Jorethang Football Stadium",
      description:
        "16-team knockout championship from 5 January featuring quarter-finals (15–17 Jan), semi-finals (19–20 Jan), and the Grand Final on 22 January.",
      category: "Sports",
      group: "Sports & Adventure",
      color: "from-green-500 to-emerald-500",
      icon: Trophy,
      href: "/football",
      image: "/footballbanner.jpeg",
    },
    {
      title: "Agriculture & Floriculture Exhibition",
      date: "15-22 January",
      time: "9:00 AM - 7:00 PM",
      location: "Agriculture Pavilion",
      description:
        "Terrace gardening, grafting demonstrations, floriculture displays, and Sikkim produce including oranges, tomatoes, avocados, and button mushrooms.",
      category: "Agriculture",
      group: "Trade & Stalls",
      color: "from-lime-500 to-green-500",
      icon: Leaf,
      image: "/assets/gallery/eve/Agriculture & Floriculture Exhibition.jpeg",
    },
    {
      title: "Adventure & River Tourism Activities",
      date: "15-22 January",
      time: "8:00 AM - 6:00 PM",
      location: "Adventure Zone & Riverside",
      description:
        "Paragliding from Zoom Dara to the riverside bagar, Rangeet rafting, motorbiking, Zoom Rock Garden climbing demos, and proposed helicopter joyrides.",
      category: "Adventure",
      group: "Sports & Adventure",
      color: "from-teal-500 to-cyan-500",
      icon: Mountain,
      image: "/assets/gallery/eve/Adventure & River Tourism Activities.jpeg",
    },
    {
      title: "SARAS Mela",
      date: "15-22 January",
      time: "24/7",
      location: "Women's Pavilion",
      description:
        "Rural women self-help group exhibition offering locally prepared foods, handloom textiles, and village crafts directly from the makers.",
      category: "Empowerment",
      group: "Trade & Stalls",
      color: "from-purple-500 to-pink-500",
      icon: Crown,
      image: "/assets/gallery/eve/Saras Mela.jpeg",
    },
    {
      title: "Bangey Bazar 2.0",
      date: "15-22 January",
      time: "24/7",
      location: "Main Festival Ground",
      description:
        "Adults-only Stone Age Living evening hub featuring thatched bamboo huts, open-fire roasted meats, local dishes, karaoke, comedy, and live acts.",
      category: "Commerce",
      group: "Trade & Stalls",
      color: "from-blue-500 to-cyan-500",
      icon: ShoppingCart,
      image: "/assets/gallery/eve/Bangey Bazar 2.0.jpeg",
    },
    {
      title: "Investors Meet & Business Summit",
      date: "15-22 January",
      time: "10am-10pm",
      location: "Business Pavilion",
      description:
        "B2B networking forum connecting local producers and entrepreneurs with distributors, buyers, hospitality operators, and prospective investors.",
      category: "Business",
      group: "Trade & Stalls",
      color: "from-slate-500 to-gray-600",
      icon: Briefcase,
      image: "/assets/gallery/eve/Investors Meet & Business Summit.jpeg",
    },
    {
      title: "Food & Cuisine Festival",
      date: "15-22 January",
      time: "24/7",
      location: "Food Court & Stalls",
      description:
        "Traditional family recipes, seasonal ingredients, and contemporary kitchens serving authentic Sikkimese and regional dishes for families and friends.",
      category: "Culinary",
      group: "Food & Youth",
      color: "from-red-500 to-orange-500",
      icon: ChefHat,
      image: "/assets/gallery/eve/Food & Cuisine Festival.jpeg",
    },
    {
      title: "Teen's Street",
      date: "15-22 January",
      time: "10am - 12pm",
      location: "Youth Zone",
      description:
        "Gen Z youth hub between matches and evening concerts featuring live music, dance showcases, gaming, photography, and young creators' visual art.",
      category: "Youth",
      group: "Food & Youth",
      color: "from-violet-500 to-purple-500",
      icon: User,
      image: "/assets/gallery/eve/Teen's Street.jpeg",
    },
    {
      title: "Children's Fun Zone",
      date: "15-22 January",
      time: "10am-10pm",
      location: "Kids Area",
      description:
        "Family-friendly play zone combining rides, group games, hands-on craft workshops, and storytelling sessions for younger festival visitors.",
      category: "Family",
      group: "Food & Youth",
      color: "from-pink-500 to-rose-500",
      icon: Home,
      image: "/assets/gallery/eve/Children's Fun Zone.jpeg",
    },
    {
      title: "Tourism Promotion & Destination Showcase",
      date: "15-22 January",
      time: "24/7",
      location: "Tourism Pavilion",
      description:
        "Five-day, four-night West Sikkim circuit showcase linking Jorethang with Zoom, Tatopani hot springs, Kitam Bird Sanctuary, Chisopani, and Chirbirey.",
      category: "Tourism",
      group: "Trade & Stalls",
      color: "from-sky-500 to-blue-500",
      icon: Map,
      image:
        "/assets/gallery/eve/Tourism Promotion & Destination Showcase.jpeg",
    },
    {
      title: "Government Services & Public Outreach Pavilion",
      date: "15-22 January",
      time: "10am-10pm",
      location: "Government Pavilion",
      description:
        "Departmental exhibits covering grafting, terrace gardening, fish breeds, local produce, and guidance on qualifying for public welfare schemes.",
      category: "Public Service",
      group: "Trade & Stalls",
      color: "from-indigo-500 to-blue-500",
      icon: Shield,
      image:
        "/assets/gallery/eve/Government Services & Public Outreach Pavilion.jpeg",
    },
    {
      title: "Merchandise",
      date: "15-22 January",
      time: "24/7",
      location: "Merchandise Stalls",
      description:
        "Official festival merchandise, Bagarey Bazar riverside stalls beside the Rangeet, Housie venues, Meena Mela attractions near Akar Bridge, and crafts.",
      category: "Shopping",
      group: "Trade & Stalls",
      color: "from-emerald-500 to-teal-500",
      icon: ShoppingBag,
      image: "/assets/gallery/eve/Merchandise.jpeg",
    },
    {
      title: "Rural Sports & Others",
      date: "5-22 January",
      time: "8am - 5pm",
      location: "Sports Ground",
      description:
        "Traditional rural sports competitions and folk games alongside the Mela programme, sharing showcase days with the Gold Cup knockout stages.",
      category: "Traditional Sports",
      group: "Sports & Adventure",
      color: "from-orange-600 to-red-600",
      icon: Target,
      image: "/assets/gallery/eve/Rural Sports & Others.jpeg",
    },
  ];

  const filterGroups = [
    "All",
    "Spiritual & Culture",
    "Sports & Adventure",
    "Trade & Stalls",
    "Food & Youth",
  ];

  const filteredActivities = useMemo(() => {
    if (selectedFilter === "All") return events;
    return events.filter((evt) => evt.group === selectedFilter);
  }, [selectedFilter]);

  const newFeatures = [
    "Enhanced Sandhya Aarti ceremony",
    "Upgraded football stadium facilities",
    "Digital payment integration across stalls",
    "Interactive festival grounds map & navigation",
    "Eco-friendly waste management",
    "Regional & Himalayan cuisine pavilions",
  ];

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Hero Header */}
        <section className="relative pt-10 pb-8 sm:py-16 px-4 bg-gradient-to-br from-amber-500/12 via-orange-500/6 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary mb-4">
                <Calendar className="h-3.5 w-3.5" />
                <span>Eight Days · 16 Major Festival Attractions</span>
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4 font-playfair tracking-tight">
                Events &amp; Activities
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                Experience 16 signature festival attractions alongside live
                stage concerts, sports, spiritual ceremonies, and exhibitions at
                Maghey Sankranti Mela.
              </p>

              <div className="flex flex-wrap justify-center gap-2.5 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-card rounded-full border border-border">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  <span>15–22 January</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-card rounded-full border border-border">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Jorethang, Nayabazar</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-card rounded-full border border-border">
                  <Users className="h-3.5 w-3.5 text-amber-600" />
                  <span>200,000+ Expected Visitors</span>
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Live Upcoming & Past Events Carousel */}
        <UpcomingEvents />

        {/* 2027 Mela Venue Plot & Zone Mapping */}
        <section className="py-10 sm:py-16 px-4 bg-muted/20 border-y border-border/50">
          <div className="container mx-auto max-w-6xl space-y-8">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                <Compass className="h-3.5 w-3.5" />
                <span>Mela Venue · Ground Layout</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-foreground font-playfair">
                Jorethang–Nayabazar Maghey Sankranti Mela – 2027
              </h2>
              <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                <Link href="/map">
                  <Button className="rounded-full bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold gap-2">
                    <Compass className="h-4 w-4" />
                    <span>Open Live Interactive Map</span>
                  </Button>
                </Link>
                <Link href="/football">
                  <Button
                    variant="outline"
                    className="rounded-full border-amber-500/40 font-semibold gap-2"
                  >
                    <Trophy className="h-4 w-4 text-amber-600" />
                    <span>2027 Gold Cup Fixtures</span>
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-md overflow-hidden">
              <Image
                src="/assets/zone-map/mapplot2027.jpg"
                alt="Jorethang–Nayabazar Maghey Sankranti Mela 2027 Mela Venue Plot Map"
                width={3536}
                height={2277}
                sizes="(max-width: 1024px) 100vw, 1152px"
                quality={82}
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Major Location Labels */}
            <div className="bg-card rounded-2xl border border-border p-5 sm:p-6">
              <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider text-muted-foreground mb-4">
                Major Location Labels
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs sm:text-sm">
                {[
                  "Akar Bridge",
                  "Jorethang",
                  "Green Park",
                  "River Rangeet",
                  "Sikkim",
                  "West Bengal",
                  "General Parking",
                  "Parking at Akaray",
                ].map((lbl) => (
                  <span
                    key={lbl}
                    className="px-3 py-2 rounded-xl bg-muted/45 border border-border/60 text-foreground font-medium"
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            </div>

            {/* Responsive Legend Cards (Mobile) + Table (sm+) */}
            <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold font-playfair text-foreground">
                  Mela Venue Legend — 2027 Layout (Zones 1–15)
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Plot numbers 1–15 correspond directly to the 2027 venue map above.
                </p>
              </div>

              {/* Mobile card list */}
              <div className="grid grid-cols-1 gap-2.5 sm:hidden">
                {ZONE_LEGEND.map((row) => (
                  <div
                    key={row.no}
                    className="rounded-xl border border-border/70 bg-muted/25 p-3 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-primary/15 text-primary text-xs font-bold shrink-0">
                        {row.no}
                      </span>
                      <span className="text-xs font-bold text-foreground">
                        {row.event}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground pl-8">
                      Venue: {row.venue}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop/Tablet table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="text-left py-2.5 font-semibold w-16">
                        Sl. No
                      </th>
                      <th className="text-left py-2.5 font-semibold">
                        Mela Venue / Zone
                      </th>
                      <th className="text-left py-2.5 font-semibold">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ZONE_LEGEND.map((row) => (
                      <tr
                        key={row.no}
                        className="border-b last:border-b-0 border-border/50"
                      >
                        <td className="py-2.5 font-semibold text-primary">
                          {row.no}
                        </td>
                        <td className="py-2.5 text-foreground">{row.event}</td>
                        <td className="py-2.5 text-muted-foreground">
                          {row.venue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Color-Coded Zones */}
            <div className="bg-card rounded-2xl border border-border p-5 sm:p-6">
              <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider text-muted-foreground mb-4">
                Color-Coded Zones
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-sm">
                {COLOR_ZONES.map((z) => (
                  <div key={z.label} className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-sm shrink-0 ${z.color}`}
                    />
                    <span className="text-foreground">{z.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 pt-3 border-t border-border/60 text-xs text-muted-foreground">
                Zones 11–15 mark New Hotels (Near Forest Check Post), Local
                Hotels, Welcome Gate, Organic Market (Food Godown), and
                Departmental Stall (Old Truck Stand).
              </p>
            </div>
          </div>
        </section>

        {/* 16 Featured Attractions Grid with Category Filter */}
        <section className="py-10 sm:py-16 px-4">
          <div className="container mx-auto max-w-6xl space-y-6">
            <div className="text-center space-y-3">
              <h2 className="text-2xl sm:text-4xl font-bold text-foreground font-playfair">
                16 Major Attractions &amp; Programs
              </h2>
              <div className="flex items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1">
                {filterGroups.map((group) => {
                  const active = selectedFilter === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setSelectedFilter(group)}
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 transition-colors touch-manipulation ${
                        active
                          ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                          : "bg-card text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredActivities.map((event) => (
                <div
                  key={event.title}
                  className="group relative overflow-hidden rounded-2xl bg-card border border-border/80 hover:border-amber-500/40 hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div
                    className={`h-1.5 w-full bg-gradient-to-r ${event.color}`}
                  />

                  <div className="relative aspect-[4/3] overflow-hidden bg-muted/40">
                    <Image
                      src={event.image}
                      alt={event.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <span
                      className={`w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r ${event.color} text-white`}
                    >
                      <event.icon className="h-3 w-3" />
                      {event.category}
                    </span>

                    <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground group-hover:text-primary transition-colors">
                      {event.title}
                    </h3>

                    <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed flex-1">
                      {event.description}
                    </p>

                    <div className="space-y-1.5 pt-3 border-t border-border/60 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{event.location}</span>
                      </div>
                      {(event as { href?: string }).href && (
                        <div className="pt-2">
                          <Link
                            href={(event as { href?: string }).href!}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 dark:text-amber-300"
                          >
                            <Trophy className="h-3.5 w-3.5" />
                            <span>View Fixtures &amp; Bracket →</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* New Features & CTA */}
        <section className="py-8 sm:py-12 px-4">
          <div className="container mx-auto max-w-4xl space-y-8">
            <div className="rounded-2xl bg-card border border-border p-5 sm:p-8 space-y-5">
              <h2 className="text-xl sm:text-3xl font-bold font-playfair text-center text-foreground">
                Key Enhancements &amp; Visitor Facilities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {newFeatures.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-muted/35 border border-border/60"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm text-foreground font-medium">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-amber-500/10 via-card to-emerald-500/10 border border-border text-center space-y-4">
              <h2 className="text-xl sm:text-3xl font-bold font-playfair text-foreground">
                Join the Celebration!
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Experience the grandest cultural confluence of Sikkim. Seven
                days of tradition, spirituality, music, and adventure await at
                Jorethang Nayabazar.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 text-xs sm:text-sm">
                <a
                  href="tel:+916296796429"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground font-semibold"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>+91 6296 796 429</span>
                </a>
                <a
                  href="mailto:contact@magheymela.in"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border font-medium"
                >
                  <Mail className="h-3.5 w-3.5 text-primary" />
                  <span>contact@magheymela.in</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <DesktopDock />
      <MobileNav />
    </>
  );
}
