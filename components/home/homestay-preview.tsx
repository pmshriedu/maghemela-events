"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Building2,
  Home,
  Images,
  MapPin,
  Phone,
  TreePine,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface HomestayCardProps {
  id: number;
  name: string;
  address: string;
  rooms: string;
  contact: string;
  contactName?: string;
  type: "homestay" | "hotel";
  remarks?: string;
  mainImage?: string | null;
  galleryImages?: string[];
}

const ACCOMMODATION_GALLERY = [
  {
    src: "/assets/accomodation/rooms.jpg",
    alt: "Comfortable Guest Rooms",
    caption: "Cozy Guest Rooms",
  },
  {
    src: "/assets/accomodation/rooms 1.jpg",
    alt: "Modern Hotel Suites",
    caption: "Town Hotel Suites",
  },
  {
    src: "/assets/accomodation/Pine-Valley-View-Homestay-20-1200x539.webp",
    alt: "Pine Valley View Homestay",
    caption: "Valley View Cottages",
  },
  {
    src: "/assets/accomodation/ddsa.jpeg",
    alt: "Traditional Sikkimese Homestay",
    caption: "Heritage Homestays",
  },
  {
    src: "/assets/accomodation/WhatsApp Image 2025-12-21 at 12.58.16 PM.jpeg",
    alt: "Clean Dining & Stay Space",
    caption: "Warm Hospitality",
  },
  {
    src: "/assets/accomodation/WhatsApp Image 2025-12-21 at 12.58.43 PM.jpeg",
    alt: "Modern Interior Room",
    caption: "Festival Convenience",
  },
];

export function HomestayCard({
  name,
  address,
  rooms,
  contact,
  contactName,
  type,
  remarks,
  mainImage,
  galleryImages,
}: HomestayCardProps) {
  const isHomestay = type === "homestay";
  const primaryDigits = contact.split(/[/,]/)[0]?.replace(/\D/g, "");
  const hasPhone = primaryDigits && primaryDigits.length >= 8;
  const totalPhotos = (mainImage ? 1 : 0) + (galleryImages?.length || 0);

  return (
    <Card className="group h-full rounded-2xl overflow-hidden bg-card border border-border/80 hover:border-primary/40 hover:shadow-xl transition-all duration-300 p-0 flex flex-col">
      {/* Main Cover Photo OR Gradient Icon Backdrop Fallback */}
      <div className="relative h-36 w-full overflow-hidden shrink-0">
        {mainImage ? (
          <>
            <img
              src={mainImage}
              alt={name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </>
        ) : (
          <div
            className={`relative h-full w-full flex items-center justify-center bg-gradient-to-br ${
              isHomestay
                ? "from-emerald-600/18 via-teal-500/12 to-amber-500/15"
                : "from-amber-500/20 via-orange-500/14 to-rose-500/12"
            }`}
          >
            <div className="h-14 w-14 rounded-2xl bg-white/90 dark:bg-stone-900/90 border border-white/80 shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
              {isHomestay ? (
                <Home className="h-7 w-7 text-emerald-600" />
              ) : (
                <Building2 className="h-7 w-7 text-amber-600" />
              )}
            </div>
          </div>
        )}

        <span
          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-md ${
            isHomestay
              ? "bg-emerald-700/90 text-white"
              : "bg-amber-600/90 text-white"
          }`}
        >
          {isHomestay ? (
            <Home className="h-3 w-3" />
          ) : (
            <Building2 className="h-3 w-3" />
          )}
          {isHomestay ? "Homestay" : "Hotel / Lodge"}
        </span>

        {totalPhotos > 1 && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/55 text-white backdrop-blur-md">
            <Images className="h-3 w-3" />
            {totalPhotos}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3">
        {remarks && (
          <div>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
              {remarks}
            </span>
          </div>
        )}

        <div>
          <h3 className="text-lg font-bold font-playfair text-foreground leading-snug">
            {name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground mt-1">
            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{address}</span>
          </p>
        </div>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground border-t border-border/60">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <BedDouble className="h-3.5 w-3.5 text-primary" />
            {rooms}
          </span>
          {contactName && (
            <span className="truncate text-right">{contactName}</span>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          {hasPhone && (
            <a
              href={`tel:+91${primaryDigits}`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shrink-0"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call</span>
            </a>
          )}
          <Button
            asChild
            variant="outline"
            className="flex-1 min-h-[40px] rounded-xl text-xs font-semibold"
          >
            <Link href="/homestays">View Details</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}

const DEFAULT_FEATURED_STAYS: HomestayCardProps[] = [
  {
    id: 1,
    name: "Kazi Heritage",
    address: "Chakhung",
    rooms: "3 Cottages",
    contact: "6297066016",
    type: "homestay",
  },
  {
    id: 9,
    name: "Anaya Regency (Above SBS)",
    address: "Above SBS, Jorethang",
    rooms: "13 Rooms",
    contactName: "Roshan Agarwal",
    contact: "9563910051/9242156294",
    type: "hotel",
  },
  {
    id: 32,
    name: "Simala Retreat",
    address: "Baiguney",
    rooms: "50 Rooms",
    contactName: "Mr. Faruque (Manager)",
    contact: "8016661272",
    type: "hotel",
  },
];

export function HomestayPreview() {
  const [featuredHomestays, setFeaturedHomestays] = useState<HomestayCardProps[]>(
    DEFAULT_FEATURED_STAYS
  );

  useEffect(() => {
    let active = true;
    fetch("/api/homestays")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !Array.isArray(json.data) || json.data.length === 0) {
          return;
        }
        const items: HomestayCardProps[] = json.data;
        const prioritized = [
          items.find((s) => s.type === "homestay"),
          items.find((s) => s.type === "hotel" && s.mainImage) ||
            items.find((s) => s.type === "hotel"),
          items.find((s) => s.type === "hotel" && s.name.includes("Simala")) ||
            items.filter((s) => s.type === "hotel")[1],
        ].filter(Boolean) as HomestayCardProps[];

        if (prioritized.length >= 3) {
          setFeaturedHomestays(prioritized);
        } else {
          setFeaturedHomestays(items.slice(0, 3));
        }
      })
      .catch(() => {
        // Keep defaults
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-14 sm:py-18 md:py-22 bg-gradient-to-b from-amber-50/75 via-orange-50/30 to-background dark:from-amber-950/20 dark:via-background dark:to-background">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-xs font-semibold tracking-wide mb-3">
            <TreePine className="h-3.5 w-3.5" />
            <span>35+ Verified Stays · 276 Rooms &amp; Cottages</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 font-playfair tracking-tight text-foreground">
            Comfortable Stays
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Experience warm Sikkimese hospitality across Jorethang hotels,
            lodges, and scenic West Sikkim homestays.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {featuredHomestays.map((stay) => (
            <HomestayCard key={stay.id} {...stay} />
          ))}
        </div>

        <div className="text-center mb-12 sm:mb-16">
          <Button
            asChild
            size="lg"
            className="rounded-full px-7 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold shadow-md hover:shadow-lg"
          >
            <Link href="/homestays">
              <span>Explore All 35+ Stays &amp; Hotels</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Balanced 6-Card Accommodation Gallery */}
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-center mb-6 font-playfair text-foreground">
            Inside Our Hospitality Spaces
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {ACCOMMODATION_GALLERY.map((photo) => (
              <div
                key={photo.src}
                className="group relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden bg-amber-100 border border-border/70 shadow-xs"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  quality={75}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2.5 sm:p-3">
                  <span className="text-[11px] sm:text-xs font-semibold text-white">
                    {photo.caption}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
