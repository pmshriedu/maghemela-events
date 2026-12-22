"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  VENUES,
  VenueData,
  calculateDistanceKm,
  findVenueById,
} from "@/lib/venues-data";
import { DynamicFestivalMap } from "@/components/map/dynamic-festival-map";
import { FestivalLoader } from "@/components/ui/festival-loader";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  MapPin,
  Navigation,
  Compass,
  ArrowLeft,
  ChevronRight,
  Calendar,
  Layers,
  Info,
  Clock,
  Car,
  Filter,
  Map as MapIcon,
  LayoutList as ListIcon,
  CheckCircle2,
  History,
} from "lucide-react";

interface FestivalEvent {
  id: string;
  title: string;
  image?: string;
  description: string;
  time: string;
  date: string;
  venueName?: string;
  venueId?: string;
}

const VENUE_CATEGORIES = [
  "All",
  "Main Stage",
  "Spiritual",
  "Sports",
  "Heritage",
  "Agriculture",
  "Commerce",
  "Marketplace",
  "Adventure",
  "Culinary",
];

function isEventExpired(dateString: string): boolean {
  const eventDate = new Date(dateString);
  const now = new Date();
  return eventDate < now;
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return {
    day: date.getDate(),
    month: date.toLocaleDateString("en-US", { month: "short" }),
    fullDate: date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

function MapPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const venueParam = searchParams.get("venue");

  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    venueParam || "venue-main-stage"
  );
  const [selectedVenue, setSelectedVenue] = useState<VenueData>(
    () => findVenueById(venueParam || "venue-main-stage") || VENUES[0]
  );
  const [routeTargetVenueId, setRouteTargetVenueId] = useState<string | null>(null);

  // Tabs: "venues" | "events"
  const [sidebarTab, setSidebarTab] = useState<"venues" | "events">("venues");

  // Mobile View Switcher: "map" | "list"
  const [mobileView, setMobileView] = useState<"map" | "list">("map");

  // Venue filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Event list & filters
  const [events, setEvents] = useState<FestivalEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventStatusFilter, setEventStatusFilter] = useState<"all" | "upcoming" | "past">("all");

  // Focused event for map plotting
  const [focusedEvent, setFocusedEvent] = useState<{
    id: string;
    title: string;
    date: string;
    venueId?: string;
    isPast?: boolean;
  } | null>(null);

  // Fetch events from /api/events
  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          setEvents(data);
        }
      } catch (err) {
        console.error("Failed to fetch events for map:", err);
      } finally {
        setLoadingEvents(false);
      }
    }
    loadEvents();
  }, []);

  // Update selected venue when query param changes
  useEffect(() => {
    if (venueParam) {
      setSelectedVenueId(venueParam);
      const v = findVenueById(venueParam);
      if (v) {
        setSelectedVenue(v);
        setMobileView("map");
      }
    }
  }, [venueParam]);

  // Filtered venues
  const filteredVenues = useMemo(() => {
    return VENUES.filter((v) => {
      const matchCat =
        selectedCategory === "All" || v.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.amenities.some((a) => a.toLowerCase().includes(q)) ||
        v.address.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const expired = isEventExpired(e.date);
      if (eventStatusFilter === "upcoming") return !expired;
      if (eventStatusFilter === "past") return expired;
      return true;
    });
  }, [events, eventStatusFilter]);

  const upcomingCount = useMemo(
    () => events.filter((e) => !isEventExpired(e.date)).length,
    [events]
  );
  const pastCount = useMemo(
    () => events.filter((e) => isEventExpired(e.date)).length,
    [events]
  );

  function handleVenueClick(venue: VenueData) {
    setSelectedVenueId(venue.id);
    setSelectedVenue(venue);
    setFocusedEvent(null);
    router.replace(`/map?venue=${venue.id}`, { scroll: false });
    // On mobile, switch to map view to immediately see venue
    setMobileView("map");
  }

  function handleEventPlotClick(event: FestivalEvent) {
    const expired = isEventExpired(event.date);
    const dateFormatted = formatDate(event.date).fullDate;
    const targetVenueId = event.venueId || "venue-main-stage";

    setSelectedVenueId(targetVenueId);
    const v = findVenueById(targetVenueId) || VENUES[0];
    setSelectedVenue(v);

    setFocusedEvent({
      id: event.id,
      title: event.title,
      date: dateFormatted,
      venueId: targetVenueId,
      isPast: expired,
    });

    router.replace(`/map?venue=${targetVenueId}`, { scroll: false });
    // On mobile, switch to map view to plot
    setMobileView("map");
  }

  return (
    <div
      suppressHydrationWarning
      className="h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-amber-50/60 via-background to-background flex flex-col"
    >
      {/* Top Header */}
      <header className="shrink-0 border-b border-amber-200/80 bg-white/95 backdrop-blur-md z-30 shadow-xs w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2">
          <div className="flex items-center justify-between w-full md:w-auto gap-2">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <Link href="/events" className="shrink-0" title="Back to Events">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-700 hover:text-amber-900 hover:bg-amber-100 h-8 px-2 sm:px-2.5 shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline ml-1 font-semibold text-xs">Events</span>
                </Button>
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h1 className="text-sm sm:text-lg md:text-xl font-bold text-gray-900 tracking-tight truncate">
                    Festival Map
                  </h1>
                  <span className="hidden sm:inline text-gray-400 text-xs font-normal">&amp; Navigation</span>
                  <Badge className="bg-amber-600 text-white text-[10px] font-semibold hidden md:inline-flex py-0 px-1.5">
                    Mela 2027
                  </Badge>
                </div>
                <p className="text-[10px] sm:text-[11px] text-amber-800 truncate">
                  Jorethang, Sikkim • Live GPS Navigation
                </p>
              </div>
            </div>

            {/* Mobile View Toggle Switcher (Map vs List) */}
            <div className="flex lg:hidden bg-amber-100/90 p-0.5 rounded-lg border border-amber-200 shrink-0">
              <button
                type="button"
                onClick={() => setMobileView("map")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                  mobileView === "map"
                    ? "bg-white text-amber-900 shadow-xs"
                    : "text-amber-800 hover:text-amber-950"
                }`}
              >
                <MapIcon className="h-3 w-3" />
                <span className="text-[11px]">Map</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileView("list")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                  mobileView === "list"
                    ? "bg-white text-amber-900 shadow-xs"
                    : "text-amber-800 hover:text-amber-950"
                }`}
              >
                <ListIcon className="h-3 w-3" />
                <span className="text-[11px]">List</span>
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <Input
              type="text"
              placeholder={
                sidebarTab === "venues"
                  ? "Search stages, ghats, food court..."
                  : "Search festival events..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8.5 bg-white border-amber-200 text-xs h-8.5 focus-visible:ring-amber-500"
            />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        suppressHydrationWarning
        className="w-full max-w-7xl mx-auto px-2.5 sm:px-4 pt-2 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-24 flex-1 min-h-0 flex flex-col lg:flex-row gap-2.5 sm:gap-3 overflow-hidden"
      >
        {/* SIDEBAR: Responsive drawer / column */}
        <div
          suppressHydrationWarning
          className={`w-full lg:w-[380px] shrink-0 flex-1 min-h-0 lg:flex-initial flex flex-col bg-white/95 rounded-2xl border border-amber-200/90 shadow-sm overflow-hidden ${
            mobileView === "list" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Sidebar Top Nav Tabs: [🏛️ Venues] vs [📅 Events] */}
          <div className="p-2.5 border-b border-amber-100 bg-amber-50/60">
            <div className="grid grid-cols-2 gap-1 bg-amber-100/70 p-1 rounded-xl border border-amber-200/80">
              <button
                type="button"
                onClick={() => setSidebarTab("venues")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  sidebarTab === "venues"
                    ? "bg-white text-amber-950 shadow-sm"
                    : "text-amber-800 hover:bg-amber-200/50"
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-amber-700" />
                <span>Venues ({VENUES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setSidebarTab("events")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  sidebarTab === "events"
                    ? "bg-white text-amber-950 shadow-sm"
                    : "text-amber-800 hover:bg-amber-200/50"
                }`}
              >
                <Calendar className="h-3.5 w-3.5 text-amber-700" />
                <span>Events ({events.length})</span>
              </button>
            </div>
          </div>

          {/* TAB 1: VENUES LIST */}
          {sidebarTab === "venues" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Category Filter Chips */}
              <div className="p-2 border-b border-amber-100 overflow-x-auto scrollbar-none flex items-center gap-1 bg-white">
                <Filter className="h-3 w-3 text-amber-700 shrink-0 ml-1 mr-0.5" />
                {VENUE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? "bg-amber-600 text-white shadow-xs"
                        : "bg-amber-50 text-gray-700 hover:bg-amber-100 border border-amber-200/60"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Venues Scroll Area */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                {filteredVenues.map((v) => {
                  const isSelected = v.id === selectedVenueId;
                  return (
                    <div
                      key={v.id}
                      onClick={() => handleVenueClick(v)}
                      className={`group p-2.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                        isSelected
                          ? "bg-amber-50/90 border-amber-500 shadow-sm ring-1 ring-amber-500"
                          : "bg-white border-amber-200/70 hover:border-amber-400 hover:bg-amber-50/30"
                      }`}
                    >
                      <div className="flex gap-2.5">
                        <div className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 border border-amber-100 bg-amber-100">
                          <Image
                            src={v.imageUrl}
                            alt={v.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                            sizes="56px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-full">
                              {v.category}
                            </span>
                            {v.capacity && (
                              <span className="text-[10px] text-gray-500">
                                Cap: {v.capacity.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold text-xs sm:text-sm text-gray-900 group-hover:text-amber-800 transition-colors line-clamp-1">
                            {v.name}
                          </h3>
                          <p className="text-[11px] text-gray-500 line-clamp-1">
                            {v.address}
                          </p>
                        </div>
                      </div>

                      <div
                        suppressHydrationWarning
                        className="mt-2 pt-1.5 border-t border-amber-100 flex items-center justify-between gap-2 text-[11px] text-gray-600"
                      >
                        <span className="text-amber-900/80 truncate min-w-0 flex-1">
                          🅿️ {v.parkingInfo}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVenueClick(v);
                              setRouteTargetVenueId(v.id);
                              setMobileView("map");
                            }}
                            className="inline-flex items-center gap-1 font-bold text-amber-700 hover:text-amber-900 px-2 py-0.5 rounded bg-amber-100/70 hover:bg-amber-100 transition-colors"
                            title="Calculate road route to this venue"
                          >
                            <Navigation className="h-3 w-3" />
                            <span>Route</span>
                          </button>
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-700 group-hover:text-amber-900 shrink-0">
                            View <ChevronRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredVenues.length === 0 && (
                  <div className="p-8 text-center text-gray-500 text-xs bg-amber-50/50 rounded-xl border border-dashed border-amber-200">
                    No venues matching "{searchQuery}"
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EVENTS LIST (Upcoming vs Past Events with Black & White Styling) */}
          {sidebarTab === "events" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Event Sub-Filter Pills */}
              <div className="p-2 border-b border-amber-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none bg-white">
                <button
                  type="button"
                  onClick={() => setEventStatusFilter("all")}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                    eventStatusFilter === "all"
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-amber-50 text-gray-700 hover:bg-amber-100 border border-amber-200/60"
                  }`}
                >
                  All ({events.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEventStatusFilter("upcoming")}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                    eventStatusFilter === "upcoming"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60"
                  }`}
                >
                  Upcoming ({upcomingCount})
                </button>
                <button
                  type="button"
                  onClick={() => setEventStatusFilter("past")}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                    eventStatusFilter === "past"
                      ? "bg-slate-800 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300"
                  }`}
                >
                  Past ({pastCount})
                </button>
              </div>

              {/* Events Scroll Area */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                {loadingEvents ? (
                  <div className="p-8 text-center text-xs text-amber-800 animate-pulse">
                    Loading festival events...
                  </div>
                ) : filteredEvents.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-xs bg-amber-50/50 rounded-xl border border-dashed border-amber-200">
                    No events found for this filter.
                  </div>
                ) : (
                  filteredEvents.map((evt) => {
                    const expired = isEventExpired(evt.date);
                    const dateInfo = formatDate(evt.date);
                    const isFocused = focusedEvent?.id === evt.id;

                    return (
                      <div
                        key={evt.id}
                        suppressHydrationWarning
                        className={`p-3 rounded-xl border transition-all duration-300 relative overflow-hidden ${
                          expired
                            ? "bg-slate-100/95 border-slate-300 grayscale contrast-125 opacity-80 hover:grayscale-0 hover:opacity-100 hover:border-slate-400"
                            : isFocused
                            ? "bg-amber-50 border-amber-500 shadow-sm ring-1 ring-amber-500"
                            : "bg-white border-amber-200/80 hover:border-amber-400 hover:shadow-xs"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            {expired ? (
                              <Badge className="bg-slate-800 text-white text-[10px] px-2 py-0.5 border border-slate-700">
                                <History className="h-3 w-3 mr-1" />
                                Past Event
                              </Badge>
                            ) : (
                              <Badge className="bg-emerald-600 text-white text-[10px] px-2 py-0.5">
                                Upcoming
                              </Badge>
                            )}
                            <span className="text-[11px] font-bold text-gray-600 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {dateInfo.fullDate}
                            </span>
                          </div>
                          {evt.time && (
                            <span className="text-[10px] text-gray-500 flex items-center gap-0.5 shrink-0">
                              <Clock className="h-2.5 w-2.5" />
                              {evt.time}
                            </span>
                          )}
                        </div>

                        <h4 className="font-bold text-xs sm:text-sm text-gray-900 leading-snug mb-1">
                          {evt.title}
                        </h4>
                        <p className="text-[11px] text-gray-600 line-clamp-1 mb-2">
                          {evt.description}
                        </p>

                        <div className="pt-2 border-t border-amber-100/80 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-amber-900/80 truncate min-w-0 flex-1 flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-amber-700 shrink-0" />
                            <span className="truncate">{evt.venueName || "Main Cultural Stage"}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => handleEventPlotClick(evt)}
                            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold shadow-xs transition-colors ${
                              expired
                                ? "bg-slate-800 hover:bg-slate-900 text-white"
                                : "bg-amber-600 hover:bg-amber-700 text-white"
                            }`}
                            title="See where this event happened on the map"
                          >
                            <MapPin className="h-3 w-3" />
                            <span>
                              {expired ? "See where this happened" : "Plot on Map"}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* MAP CANVAS: Responsive map container */}
        <div
          className={`flex-1 min-h-0 min-w-0 flex flex-col gap-2 w-full ${
            mobileView === "map" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Map Wrapper */}
          <div className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-amber-300 shadow-md relative w-full">
            <DynamicFestivalMap
              key={mobileView}
              height="100%"
              selectedVenueId={selectedVenueId}
              routeTargetVenueId={routeTargetVenueId || undefined}
              focusedEvent={focusedEvent}
              showControls={true}
              onVenueSelect={(venue) => {
                setSelectedVenueId(venue.id);
                setSelectedVenue(venue);
              }}
              className="h-full w-full"
            />

            {/* Mobile floating button to open list (top-left, opposite map controls) */}
            <div className="lg:hidden absolute top-3 left-3 z-20">
              <button
                type="button"
                onClick={() => setMobileView("list")}
                className="bg-white/95 backdrop-blur-md text-amber-950 font-bold text-xs px-3 py-2 rounded-xl shadow-md border border-amber-300 flex items-center gap-1.5 hover:bg-amber-50"
              >
                <ListIcon className="h-3.5 w-3.5 text-amber-700" />
                <span>Venues &amp; Events</span>
              </button>
            </div>
          </div>

          {/* Selected Venue Bottom Card Bar */}
          {selectedVenue && (
            <div className="shrink-0 bg-white border border-amber-200 rounded-xl p-2.5 sm:p-3 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-2.5">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="font-bold text-gray-900 text-xs sm:text-base truncate min-w-0">
                    {selectedVenue.name}
                  </h3>
                  <Badge
                    variant="outline"
                    className="border-amber-400 text-amber-800 bg-amber-50 text-[10px] shrink-0"
                  >
                    {selectedVenue.category}
                  </Badge>
                </div>
                <p className="hidden sm:block text-xs text-gray-600 line-clamp-1 mt-0.5">
                  {selectedVenue.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <Button
                  size="sm"
                  onClick={() => {
                    setRouteTargetVenueId(selectedVenue.id);
                    setMobileView("map");
                  }}
                  className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] sm:text-xs h-8 px-2.5 shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Road Route</span>
                </Button>
                <Link href="/events" className="w-full sm:w-auto min-w-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto border-amber-300 text-amber-800 hover:bg-amber-50 text-[11px] sm:text-xs h-8 px-2.5 flex items-center justify-center gap-1"
                  >
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Lineup</span>
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <DesktopDock />
      <MobileNav />
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <FestivalLoader
          label="Festival Grounds Map"
          sublabel="Locating venues · Jorethang"
        />
      }
    >
      <MapPageContent />
    </Suspense>
  );
}
