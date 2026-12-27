"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  BedDouble,
  Building2,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  Home,
  Images,
  Mail,
  MapPin,
  MessageCircle,
  Mountain,
  Phone,
  Search,
  ShieldCheck,
  TreePine,
  UserCheck,
  Users,
  Utensils,
  Wifi,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { ALL_ACCOMMODATIONS, Homestay } from "@/lib/homestays-data";

type StayTab = "all" | "homestays" | "hotels";
type AreaFilter =
  | "all"
  | "Jorethang"
  | "Chakhung"
  | "Baiguney & Sisney"
  | "Zoom & Samatar";

function parsePhoneNumbers(contact: string): string[] {
  return contact
    .split(/[/,]/)
    .map((part) => part.replace(/\D/g, ""))
    .filter((digits) => digits.length >= 8 && digits.length <= 15);
}

function formatIndianPhone(digits: string): string {
  const clean = digits.replace(/\D/g, "");
  if (clean.length === 10) {
    return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
  }
  return digits;
}

function getGoogleMapsUrl(stay: Homestay): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${stay.name}, ${stay.address}, Sikkim`
  )}`;
}

function getAmenityIcon(amenity: string) {
  const lower = amenity.toLowerCase();
  if (lower.includes("wifi")) return Wifi;
  if (lower.includes("parking")) return Car;
  if (
    lower.includes("meal") ||
    lower.includes("cuisine") ||
    lower.includes("restaurant")
  )
    return Utensils;
  if (
    lower.includes("mountain") ||
    lower.includes("hill") ||
    lower.includes("valley")
  )
    return Mountain;
  if (
    lower.includes("forest") ||
    lower.includes("garden") ||
    lower.includes("nature") ||
    lower.includes("eco")
  )
    return TreePine;
  if (lower.includes("group") || lower.includes("family")) return Users;
  return CheckCircle2;
}

function AccommodationCard({
  accommodation,
  onSelect,
}: {
  accommodation: Homestay;
  onSelect: (stay: Homestay) => void;
}) {
  const isHomestay = accommodation.type === "homestay";
  const phoneList = parsePhoneNumbers(accommodation.contact);
  const primaryDigits = phoneList[0];

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => onSelect(accommodation)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(accommodation);
        }
      }}
      className="group relative overflow-hidden rounded-2xl bg-card border border-border/80 hover:border-primary/40 hover:shadow-xl transition-all duration-300 p-0 h-full flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Top Visual Media Header (Main Image OR Gradient Icon Backdrop Fallback) */}
      <div className="relative h-40 w-full overflow-hidden shrink-0">
        {accommodation.mainImage ? (
          <>
            <img
              src={accommodation.mainImage}
              alt={accommodation.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          </>
        ) : (
          <div
            className={`relative h-full w-full flex items-center justify-center overflow-hidden bg-gradient-to-br ${
              isHomestay
                ? "from-emerald-600/20 via-teal-500/15 to-amber-500/18"
                : "from-amber-500/22 via-orange-500/16 to-rose-500/15"
            }`}
          >
            {/* Decorative soft ambient halo + faint pattern */}
            <div
              aria-hidden="true"
              className={`absolute h-36 w-36 rounded-full blur-2xl ${
                isHomestay ? "bg-emerald-400/25" : "bg-amber-400/30"
              }`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                backgroundSize: "16px 16px",
              }}
            />
            <div className="relative h-16 w-16 rounded-2xl bg-white/90 dark:bg-stone-900/90 border border-white/80 dark:border-white/15 shadow-md flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              {isHomestay ? (
                <Home className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Building2 className="h-8 w-8 text-amber-600 dark:text-amber-400" />
              )}
            </div>
          </div>
        )}

        {/* Top-left Property Type Pill */}
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide backdrop-blur-md shadow-xs ${
            isHomestay
              ? "bg-emerald-700/90 text-white border border-emerald-400/40"
              : "bg-amber-600/90 text-white border border-amber-300/40"
          }`}
        >
          {isHomestay ? (
            <Home className="h-3 w-3" />
          ) : (
            <Building2 className="h-3 w-3" />
          )}
          {isHomestay ? "Homestay" : "Hotel / Lodge"}
        </span>

        {/* Top-right Gallery Count or Remarks */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {accommodation.galleryImages && accommodation.galleryImages.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/55 text-white backdrop-blur-md">
              <Images className="h-3 w-3" />
              {accommodation.galleryImages.length + (accommodation.mainImage ? 1 : 0)}
            </span>
          )}
          {accommodation.remarks ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-600/90 text-white shadow-xs">
              <AlertCircle className="h-3 w-3 shrink-0" />
              {accommodation.remarks}
            </span>
          ) : accommodation.area ? (
            <span className="text-[11px] font-semibold text-gray-900 bg-white/90 backdrop-blur-md px-2.5 py-0.5 rounded-full shadow-2xs">
              {accommodation.area}
            </span>
          ) : null}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3">
        {/* Title & Address */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-foreground group-hover:text-primary transition-colors font-playfair leading-snug">
            {accommodation.name}
          </h3>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground mt-1">
            <MapPin className="h-3.5 w-3.5 text-primary/80 shrink-0" />
            <span className="truncate">{accommodation.address}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {accommodation.description}
        </p>

        {/* Key Metadata Strip */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/45 border border-border/60 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-foreground">
            <BedDouble className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>{accommodation.rooms}</span>
          </div>
          <div className="flex items-center gap-1 font-medium text-muted-foreground min-w-0">
            {accommodation.contactName ? (
              <>
                <UserCheck className="h-3 w-3 text-primary/80 shrink-0" />
                <span className="truncate max-w-[140px]">
                  {accommodation.contactName}
                </span>
              </>
            ) : (
              <>
                <Phone className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{primaryDigits ? "Direct Call" : "Booking Desk"}</span>
              </>
            )}
          </div>
        </div>

        {/* Amenities preview */}
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {accommodation.amenities.slice(0, 3).map((amenity, idx) => (
            <Badge
              key={idx}
              variant="outline"
              className="text-[11px] font-normal px-2 py-0.5 bg-background/60"
            >
              {amenity}
            </Badge>
          ))}
          {accommodation.amenities.length > 3 && (
            <Badge
              variant="secondary"
              className="text-[11px] font-medium px-2 py-0.5"
            >
              +{accommodation.amenities.length - 3} more
            </Badge>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 sm:px-5 bg-muted/30 border-t border-border/70 flex items-center gap-2">
        {primaryDigits && (
          <a
            href={`tel:+91${primaryDigits}`}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Call ${accommodation.name}`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shrink-0 touch-manipulation"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Call</span>
          </a>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(accommodation);
          }}
          className="flex-1 min-h-[40px] rounded-xl font-semibold text-xs justify-between group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors"
        >
          <span>View Full Details</span>
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </Card>
  );
}

function StayDetailsModal({
  stay,
  open,
  onOpenChange,
}: {
  stay: Homestay | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [stay?.slug]);

  if (!stay) return null;

  const isHomestay = stay.type === "homestay";
  const allPhotos = Array.from(
    new Set(
      [stay.mainImage, ...(stay.galleryImages || [])].filter(
        (u): u is string => Boolean(u && u.trim())
      )
    )
  );
  const activePhoto = allPhotos[activePhotoIndex] || allPhotos[0] || null;

  const phoneList = parsePhoneNumbers(stay.contact);
  const formattedPhones = phoneList.map(formatIndianPhone);
  const primaryDigits = phoneList[0];
  const helplineDigits = "916296796429";

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[calc(100%-1rem)] sm:max-w-xl max-h-[90dvh] p-0 gap-0 rounded-2xl overflow-hidden flex flex-col border border-border shadow-2xl"
      >
        {/* Top Modal Photo / Icon Backdrop Header */}
        <div
          className={`relative px-4 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 text-white shrink-0 overflow-hidden bg-gradient-to-br ${
            isHomestay
              ? "from-emerald-700 via-teal-700 to-emerald-900"
              : "from-amber-600 via-orange-600 to-amber-800"
          } ${activePhoto ? "min-h-[190px] sm:min-h-[220px] flex flex-col justify-end" : ""}`}
        >
          {activePhoto ? (
            <>
              <img
                src={activePhoto}
                alt={stay.name}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
            </>
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 opacity-15"
            >
              {isHomestay ? (
                <Home className="h-28 w-28 text-white" />
              ) : (
                <Building2 className="h-28 w-28 text-white" />
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close stay details"
            className="absolute top-3.5 right-3.5 z-20 h-9 w-9 rounded-full bg-black/35 hover:bg-black/55 border border-white/25 flex items-center justify-center text-white transition-colors touch-manipulation"
          >
            <X className="h-4 w-4" />
          </button>

          <DialogHeader className="relative z-10 text-left pr-10 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 backdrop-blur-xs border border-white/25 text-white">
                {isHomestay ? (
                  <Home className="h-3 w-3" />
                ) : (
                  <Building2 className="h-3 w-3" />
                )}
                {isHomestay ? "Heritage Homestay" : "Hotel / Lodge"}
              </span>

              {stay.remarks && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/90 text-white shadow-xs">
                  <AlertCircle className="h-3 w-3" />
                  {stay.remarks}
                </span>
              )}
            </div>

            <DialogTitle className="text-xl sm:text-2xl font-bold font-playfair text-white leading-tight">
              {stay.name}
            </DialogTitle>

            <DialogDescription className="text-xs sm:text-sm text-white/90 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0 text-amber-200" />
              <span>{stay.address}</span>
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Scrollable Details Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5 bg-background">
          {/* Quick Facts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Capacity
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-foreground">
                <BedDouble className="h-4 w-4 text-primary shrink-0" />
                <span>{stay.rooms}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Locality
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-foreground">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <span className="truncate">{stay.area || stay.address}</span>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-xl border border-border bg-muted/40 p-3">
              <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Festival Window
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-foreground">
                <Calendar className="h-4 w-4 text-primary shrink-0" />
                <span>15–22 Jan</span>
              </div>
            </div>
          </div>

          {/* Photo Gallery Strip (when property has photos) */}
          {allPhotos.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Photos ({allPhotos.length})
                </h4>
                <span className="text-[11px] text-muted-foreground">
                  Tap thumbnail to preview
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {allPhotos.map((photoUrl, idx) => (
                  <button
                    key={`${photoUrl}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                      activePhotoIndex === idx
                        ? "border-amber-600 ring-2 ring-amber-400/40"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={photoUrl}
                      alt={`${stay.name} photo ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Overview */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              About This Stay
            </h4>
            <p className="text-sm text-foreground/90 leading-relaxed">
              {stay.description}
            </p>
          </div>

          {/* Highlights */}
          {stay.highlights && stay.highlights.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Stay Highlights
              </h4>
              <ul className="space-y-2">
                {stay.highlights.map((highlight, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-foreground/85"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Amenities */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Amenities &amp; Facilities
            </h4>
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2">
              {stay.amenities.map((amenity, idx) => {
                const Icon = getAmenityIcon(amenity);
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border/80 bg-card text-xs sm:text-sm font-medium text-foreground"
                  >
                    <Icon className="h-4 w-4 text-primary shrink-0" />
                    <span>{amenity}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Booking Guidance & Contact Card */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-foreground">
                  Booking &amp; Contact Information
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {stay.stayGuidance ||
                    "Confirm room availability early ahead of Maghey Sankranti Mela week (Jan 15–22)."}
                </p>
              </div>
            </div>

            {phoneList.length > 0 ? (
              <div className="space-y-2.5 pt-2 border-t border-amber-500/20">
                {stay.contactName && (
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-muted-foreground font-medium">
                      Host / Manager:
                    </span>
                    <span className="font-bold text-foreground">
                      {stay.contactName}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      {phoneList.length > 1
                        ? "Direct Contact Numbers"
                        : "Direct Contact Number"}
                    </div>
                    <div className="text-sm sm:text-base font-bold text-foreground tracking-wide">
                      {formattedPhones.join(" / ")}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(formattedPhones.join(" / "))}
                    className="min-h-[38px] gap-1.5 rounded-xl text-xs"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>

                {phoneList.length > 1 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {phoneList.map((digits, idx) => (
                      <a
                        key={digits}
                        href={`tel:+91${digits}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border text-xs font-semibold hover:bg-muted transition-colors"
                      >
                        <Phone className="h-3 w-3 text-emerald-600" />
                        <span>
                          Line {idx + 1}: {formatIndianPhone(digits)}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="pt-2 border-t border-amber-500/20 space-y-2 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground font-medium">
                    Festival Helpline:
                  </span>
                  <a
                    href={`tel:+${helplineDigits}`}
                    className="font-bold text-primary hover:underline"
                  >
                    +91 6296 796 429
                  </a>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground font-medium">
                    Committee Email:
                  </span>
                  <a
                    href="mailto:contact@magheymela.in"
                    className="font-semibold text-primary hover:underline"
                  >
                    contact@magheymela.in
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Map & Directions Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={getGoogleMapsUrl(stay)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted/60 transition-colors text-xs sm:text-sm font-medium text-foreground min-h-[44px]"
            >
              <span className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-primary" />
                Open in Google Maps
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </a>

            <Link
              href="/map"
              onClick={() => onOpenChange(false)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted/60 transition-colors text-xs sm:text-sm font-medium text-foreground min-h-[44px]"
            >
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Mela Grounds Map
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </div>
        </div>

        {/* Sticky Mobile-First Action Footer */}
        <div className="p-3.5 sm:px-6 sm:py-4 border-t border-border bg-muted/35 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          {primaryDigits ? (
            <>
              <a
                href={`tel:+91${primaryDigits}`}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors touch-manipulation"
              >
                <Phone className="h-4 w-4" />
                <span>Call {formatIndianPhone(primaryDigits)}</span>
              </a>
              <a
                href={`https://wa.me/91${primaryDigits}?text=${encodeURIComponent(
                  `Namaste! I found ${stay.name} on the Maghey Sankranti Mela portal and would like to inquire about booking during Jan 15–22.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-card border border-emerald-500/40 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm font-semibold transition-colors touch-manipulation"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </>
          ) : (
            <>
              <a
                href={`tel:+${helplineDigits}`}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-sm font-semibold shadow-sm transition-colors touch-manipulation"
              >
                <Phone className="h-4 w-4" />
                <span>Call Booking Desk (+91 6296 796 429)</span>
              </a>
              <a
                href={`mailto:contact@magheymela.in?subject=${encodeURIComponent(
                  `Booking Inquiry: ${stay.name} (Maghey Sankranti Mela)`
                )}`}
                className="sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-card border border-border hover:bg-muted text-foreground text-sm font-semibold transition-colors touch-manipulation"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </a>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function HomestaysPage() {
  const [accommodations, setAccommodations] =
    useState<Homestay[]>(ALL_ACCOMMODATIONS);
  const [activeTab, setActiveTab] = useState<StayTab>("all");
  const [areaFilter, setAreaFilter] = useState<AreaFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStay, setSelectedStay] = useState<Homestay | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/homestays")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setAccommodations(json.data);
        }
      })
      .catch(() => {
        // Keep static initial data if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const homestaysList = useMemo(
    () => accommodations.filter((item) => item.type === "homestay"),
    [accommodations]
  );

  const hotelsList = useMemo(
    () => accommodations.filter((item) => item.type === "hotel"),
    [accommodations]
  );

  const totalHotelRooms = useMemo(
    () => hotelsList.reduce((sum, item) => sum + (item.roomCount || 0), 0),
    [hotelsList]
  );

  const totalAllRooms = useMemo(
    () => accommodations.reduce((sum, item) => sum + (item.roomCount || 0), 0),
    [accommodations]
  );

  const filteredAccommodations = useMemo(() => {
    const base =
      activeTab === "homestays"
        ? homestaysList
        : activeTab === "hotels"
        ? hotelsList
        : accommodations;

    const q = searchQuery.trim().toLowerCase();

    return base.filter((item) => {
      if (areaFilter === "Jorethang" && item.area !== "Jorethang") return false;
      if (areaFilter === "Chakhung" && item.area !== "Chakhung") return false;
      if (
        areaFilter === "Baiguney & Sisney" &&
        item.area !== "Baiguney" &&
        item.area !== "Sisney"
      ) {
        return false;
      }
      if (
        areaFilter === "Zoom & Samatar" &&
        item.area !== "Zoom" &&
        item.area !== "Samatar"
      ) {
        return false;
      }

      if (!q) return true;
      const searchable = [
        item.name,
        item.address,
        item.area || "",
        item.contactName || "",
        item.contact,
        item.description,
        item.rooms,
        item.remarks || "",
        ...item.amenities,
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(q);
    });
  }, [accommodations, homestaysList, hotelsList, activeTab, areaFilter, searchQuery]);

  const resetFilters = () => {
    setActiveTab("all");
    setAreaFilter("all");
    setSearchQuery("");
  };

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Compact Mobile-First Hero Section */}
        <section className="relative pt-8 pb-8 sm:pt-14 sm:pb-12 px-4 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-3xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/90 border border-border shadow-2xs text-xs font-semibold text-primary mb-4">
                <Calendar className="h-3.5 w-3.5" />
                <span>15–22 January · Jorethang &amp; West Sikkim</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold text-foreground font-playfair tracking-tight mb-3">
                Homestays &amp; Hotels
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                Browse verified hotels &amp; lodges across Jorethang, Baiguney, Sisney &amp;
                Samatar alongside heritage homestays in Chakhung &amp; Zoom. Tap any
                card for full details and direct contact.
              </p>

              {/* Compact 3-Column Stats Strip */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-xl mx-auto">
                <div className="rounded-2xl bg-card/90 border border-border/80 px-2.5 py-3 sm:p-4 shadow-2xs">
                  <div className="text-lg sm:text-2xl font-bold text-foreground">
                    {accommodations.length}
                  </div>
                  <div className="text-[11px] sm:text-xs text-muted-foreground font-medium">
                    Verified Stays ({totalAllRooms} Rooms)
                  </div>
                </div>
                <div className="rounded-2xl bg-card/90 border border-border/80 px-2.5 py-3 sm:p-4 shadow-2xs">
                  <div className="text-lg sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {homestaysList.length}
                  </div>
                  <div className="text-[11px] sm:text-xs text-muted-foreground font-medium">
                    Homestays
                  </div>
                </div>
                <div className="rounded-2xl bg-card/90 border border-border/80 px-2.5 py-3 sm:p-4 shadow-2xs">
                  <div className="text-lg sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {hotelsList.length}
                  </div>
                  <div className="text-[11px] sm:text-xs text-muted-foreground font-medium">
                    Hotels ({totalHotelRooms} Rooms)
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Search, Filter Bar & Listings */}
        <section className="py-6 sm:py-10 px-4">
          <div className="container mx-auto max-w-6xl space-y-5 sm:space-y-6">
            {/* Search + Tabs + Area Filters */}
            <div className="rounded-2xl bg-card border border-border/80 p-3.5 sm:p-4 shadow-xs space-y-3.5">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search hotel, landmark, contact person, Baiguney, 3rd Lane..."
                    className="pl-10 pr-9 min-h-[44px] rounded-xl text-sm bg-muted/35"
                    aria-label="Search homestays and hotels"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Type Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Accommodation category"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted/60 border border-border/60 shrink-0"
                >
                  {(
                    [
                      {
                        id: "all",
                        label: `All (${accommodations.length})`,
                      },
                      {
                        id: "homestays",
                        label: `Homestays (${homestaysList.length})`,
                      },
                      {
                        id: "hotels",
                        label: `Hotels (${hotelsList.length})`,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all touch-manipulation whitespace-nowrap ${
                          active
                            ? "bg-background text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Area Pills + Results Count */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1 border-t border-border/50">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {(
                    [
                      { id: "all", label: "All Areas" },
                      { id: "Jorethang", label: "Jorethang Town" },
                      { id: "Chakhung", label: "Chakhung" },
                      { id: "Baiguney & Sisney", label: "Baiguney & Sisney" },
                      { id: "Zoom & Samatar", label: "Zoom & Samatar" },
                    ] as const
                  ).map((area) => {
                    const active = areaFilter === area.id;
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => setAreaFilter(area.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors touch-manipulation shrink-0 border ${
                          active
                            ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                            : "bg-muted/40 text-muted-foreground border-border/60 hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        {area.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-muted-foreground shrink-0">
                  <span>
                    Showing{" "}
                    <strong className="text-foreground">
                      {filteredAccommodations.length}
                    </strong>{" "}
                    of {accommodations.length} stays
                  </span>
                  {(activeTab !== "all" ||
                    areaFilter !== "all" ||
                    searchQuery.trim().length > 0) && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="font-semibold text-primary hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Cards Grid or Empty State */}
            {filteredAccommodations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {filteredAccommodations.map((accommodation) => (
                  <AccommodationCard
                    key={accommodation.slug}
                    accommodation={accommodation}
                    onSelect={(stay) => setSelectedStay(stay)}
                  />
                ))}
              </div>
            ) : (
              <Card className="rounded-2xl border-dashed border-border p-8 sm:p-12 text-center">
                <CardContent className="p-0 space-y-3 max-w-md mx-auto">
                  <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Search className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">
                    No matching stays found
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Try clearing your search or switching between Homestays, Hotels,
                    and All Areas.
                  </p>
                  <Button
                    type="button"
                    onClick={resetFilters}
                    variant="outline"
                    className="rounded-xl min-h-[42px]"
                  >
                    Show All Accommodations
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        {/* Booking Guidelines & Helpline Section */}
        <section className="py-6 sm:py-10 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="p-5 sm:p-8 rounded-2xl bg-gradient-to-br from-amber-500/8 via-card to-emerald-500/8 border border-border shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground font-playfair flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                    <span>Visitor Stay Guidelines (15–22 January)</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Tips for smooth booking and authentic Sikkimese hospitality during
                    Maghey Sankranti Mela.
                  </p>
                </div>
                <Link href="/map">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl gap-1.5 min-h-[40px]"
                  >
                    <Compass className="h-4 w-4 text-primary" />
                    <span>Festival Grounds Map</span>
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
                <div className="space-y-2.5">
                  <h3 className="font-semibold text-foreground text-sm sm:text-base flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Booking Recommendations</span>
                  </h3>
                  <ul className="text-xs sm:text-sm space-y-2 text-muted-foreground">
                    <li>• Book early — festival demand peaks between 15–22 January</li>
                    <li>• Call hosts/managers directly for live room availability</li>
                    <li>• Check properties in Baiguney, Sisney &amp; Chakhung for group stays</li>
                    <li>• Tap any card above for full amenities &amp; directions</li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-semibold text-foreground text-sm sm:text-base flex items-center gap-2">
                    <Home className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>What to Expect</span>
                  </h3>
                  <ul className="text-xs sm:text-sm space-y-2 text-muted-foreground">
                    <li>• Warm Sikkimese hospitality and family-hosted stays</li>
                    <li>• Fresh home-cooked local dishes at Chakhung &amp; Zoom</li>
                    <li>• Walking-distance town hotels near 3rd Lane, Green Park &amp; Stadium</li>
                    <li>• Scenic valley and mountain mornings in West Sikkim</li>
                  </ul>
                </div>
              </div>

              {/* Helpline CTA Strip */}
              <div className="pt-4 border-t border-border/70 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-muted-foreground">
                  Need help coordinating hotel bookings or group stays?
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <a
                    href="tel:+916296796429"
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity"
                  >
                    <Phone className="h-4 w-4" />
                    <span>+91 6296 796 429</span>
                  </a>
                  <a
                    href="mailto:contact@magheymela.in"
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-card border border-border text-foreground text-xs sm:text-sm font-semibold hover:bg-muted transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    <span>contact@magheymela.in</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <StayDetailsModal
        stay={selectedStay}
        open={Boolean(selectedStay)}
        onOpenChange={(open) => {
          if (!open) setSelectedStay(null);
        }}
      />

      <DesktopDock />
      <MobileNav />
    </>
  );
}
