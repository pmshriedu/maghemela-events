"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";

interface Event {
  id: string;
  title: string;
  image?: string;
  description: string;
  time: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export function UpcomingEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("all");
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    dragFree: true,
    breakpoints: {
      "(min-width: 768px)": { slidesToScroll: 2 },
      "(min-width: 1024px)": { slidesToScroll: 3 },
      "(min-width: 1280px)": { slidesToScroll: 4 },
    },
  });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUpcomingEvents = async () => {
      try {
        const response = await fetch("/api/events");
        if (response.ok) {
          const data = await response.json();
          // Get all events, not just upcoming ones, so we can show expired badge
          setEvents(data.slice(0, 12)); // Show max 12 events for carousel
        } else {
          console.error("Failed to fetch events:", response.status);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingEvents();
  }, []);

  useEffect(() => {
    if (emblaApi) {
      const onSelect = () => {
        setPrevBtnDisabled(!emblaApi.canScrollPrev());
        setNextBtnDisabled(!emblaApi.canScrollNext());
      };

      emblaApi.on("select", onSelect);
      onSelect(); // Initial state

      return () => {
        emblaApi.off("select", onSelect);
      };
    }
  }, [emblaApi]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const isEventExpired = (date: Date) => {
    const eventDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return eventDate < today;
  };

  const formatDate = (date: Date) => {
    const eventDate = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const day = eventDate.getDate();
    const month = eventDate.toLocaleDateString("en-US", { month: "short" });
    const fullDate = eventDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return { day, month, fullDate };
  };

  const filteredEvents = events.filter((event) => {
    const expired = isEventExpired(event.date);
    if (filter === "upcoming") return !expired;
    if (filter === "past") return expired;
    return true;
  });

  if (loading) {
    return (
      <section className="py-20 bg-linear-to-br from-slate-50 to-amber-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5"></div>
        <div className="container mx-auto px-4 relative">
          <div className="text-center mb-16">
            <div className="inline-block mb-6">
              <div className="flex items-center justify-center w-20 h-20 bg-linear-to-br from-amber-500 to-orange-600 rounded-full mx-auto mb-6 shadow-lg">
                <Calendar className="h-10 w-10 text-white animate-pulse" />
              </div>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Upcoming Events
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Loading exciting events...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-linear-to-br from-slate-50 to-amber-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5"></div>

      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <div className="flex items-center justify-center w-20 h-20 bg-linear-to-br from-amber-500 to-orange-600 rounded-full mx-auto mb-6 shadow-lg">
              <Calendar className="h-10 w-10 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Upcoming Events
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-6">
            Don't miss these exciting events during the Maghey Sankranti Mela
          </p>

          {/* Event Status Filter Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
              className={`rounded-full px-4 text-xs font-semibold transition-all ${
                filter === "all"
                  ? "bg-amber-600 hover:bg-amber-700 text-white shadow-md"
                  : "bg-white hover:bg-amber-50 text-gray-700 border-amber-200"
              }`}
            >
              All Events ({events.length})
            </Button>
            <Button
              variant={filter === "upcoming" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("upcoming")}
              className={`rounded-full px-4 text-xs font-semibold transition-all ${
                filter === "upcoming"
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                  : "bg-white hover:bg-emerald-50 text-gray-700 border-emerald-200"
              }`}
            >
              Upcoming Events ({events.filter((e) => !isEventExpired(e.date)).length})
            </Button>
            <Button
              variant={filter === "past" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("past")}
              className={`rounded-full px-4 text-xs font-semibold transition-all ${
                filter === "past"
                  ? "bg-slate-800 hover:bg-slate-900 text-white shadow-md"
                  : "bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
              }`}
            >
              Past Events ({events.filter((e) => isEventExpired(e.date)).length})
            </Button>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="bg-white/95 rounded-2xl shadow-md border border-amber-200/80 p-8 sm:p-10 max-w-lg mx-auto">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-300">
                <Calendar className="h-8 w-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {filter === "upcoming"
                  ? "No Upcoming Events Right Now"
                  : filter === "past"
                  ? "No Past Events Found"
                  : "No Events Found"}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                {filter === "upcoming"
                  ? "All scheduled festival performances for this period have concluded or are in preparation. You can view past headliner shows or explore the festival map!"
                  : "We are currently organizing upcoming cultural programs and artist performances. Check back soon!"}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {filter === "upcoming" && (
                  <Button
                    size="sm"
                    onClick={() => setFilter("past")}
                    className="bg-slate-800 hover:bg-slate-900 text-white font-medium text-xs rounded-lg px-4 py-2"
                  >
                    View Past Events ({events.filter((e) => isEventExpired(e.date)).length})
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={() => setFilter("all")}
                  variant="outline"
                  className="border-amber-300 text-amber-900 hover:bg-amber-50 font-medium text-xs rounded-lg px-4 py-2"
                >
                  View All ({events.length})
                </Button>
                <Link href="/map">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-medium text-xs rounded-lg px-4 py-2"
                  >
                    Festival Map
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Carousel Navigation */}
            {events.length > 4 && (
              <div className="flex justify-center gap-4 mb-8">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={scrollPrev}
                  disabled={prevBtnDisabled}
                  className="rounded-full shadow-lg hover:shadow-xl transition-shadow"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={scrollNext}
                  disabled={nextBtnDisabled}
                  className="rounded-full shadow-lg hover:shadow-xl transition-shadow"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Carousel Container */}
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex gap-6">
                {filteredEvents.map((event) => {
                  const dateInfo = formatDate(event.date);
                  const expired = isEventExpired(event.date);

                  return (
                    <div
                      key={event.id}
                      className="flex-none w-full sm:w-1/2 lg:w-1/3 xl:w-1/4"
                    >
                      <Card
                        onClick={() => router.push(`/events/${event.id}`)}
                        className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 cursor-pointer h-full p-0 ${
                          expired
                            ? "bg-slate-100/95 border-slate-300 shadow-sm grayscale contrast-125 opacity-75 hover:grayscale-0 hover:opacity-100 hover:shadow-lg"
                            : "bg-card border-border hover:shadow-xl"
                        }`}
                      >
                        {/* Image Section - No gap at top */}
                        <div className="relative overflow-hidden m-0 p-0">
                          {event.image ? (
                            <div className="relative h-48 overflow-hidden w-full">
                              <Image
                                src={event.image}
                                alt={event.title}
                                fill
                                className={`object-cover group-hover:scale-110 transition-transform duration-500 ${
                                  expired ? "grayscale group-hover:grayscale-0" : ""
                                }`}
                                style={{ objectPosition: "center top" }}
                              />
                              {/* Gradient overlay */}
                              <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent"></div>
                            </div>
                          ) : (
                            <div
                              className={`h-48 w-full ${
                                expired
                                  ? "bg-linear-to-br from-gray-400 to-gray-500"
                                  : "bg-linear-to-br from-amber-400 via-orange-400 to-red-400"
                              } flex items-center justify-center relative overflow-hidden`}
                            >
                              <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10"></div>
                              <Calendar className="h-16 w-16 text-white/80" />
                            </div>
                          )}

                          {/* Top colored border */}
                          <div
                            className={`absolute top-0 left-0 right-0 h-1.5 ${
                              expired
                                ? "bg-slate-600"
                                : "bg-linear-to-r from-amber-500 to-orange-500"
                            }`}
                          />

                          {/* Date Badge */}
                          <div
                            className={`absolute top-4 left-4 backdrop-blur-sm rounded-xl p-3 shadow-lg ${
                              expired
                                ? "bg-slate-900/90 text-white"
                                : "bg-white/95"
                            }`}
                          >
                            <div className="text-center">
                              <div
                                className={`text-xl font-bold ${
                                  expired ? "text-slate-100" : "text-amber-600"
                                }`}
                              >
                                {dateInfo.day}
                              </div>
                              <div
                                className={`text-xs font-semibold uppercase tracking-wide ${
                                  expired ? "text-slate-300" : "text-gray-600"
                                }`}
                              >
                                {dateInfo.month}
                              </div>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <div className="absolute top-4 right-4">
                            <Badge
                              className={`${
                                expired
                                  ? "bg-slate-900 text-white border border-slate-700"
                                  : "bg-green-500 hover:bg-green-600 text-white"
                              } shadow-lg px-3 py-1 font-semibold`}
                            >
                              {expired ? "Past Event" : "Upcoming"}
                            </Badge>
                          </div>
                        </div>

                        {/* Content Section */}
                        <CardContent className="p-6">
                          <div className="mb-4">
                            <span
                              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                                expired
                                  ? "bg-slate-200 text-slate-800"
                                  : "bg-linear-to-r from-amber-500 to-orange-500 text-white"
                              }`}
                            >
                              <Calendar className="h-3 w-3" />
                              {expired ? "Past Event" : "Event"}
                            </span>
                          </div>

                          <CardHeader className="p-0 mb-3">
                            <CardTitle className="text-lg font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                              {event.title}
                            </CardTitle>
                          </CardHeader>

                          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">
                            {event.description}
                          </p>

                          {/* Event Details */}
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span className="text-xs">
                                {dateInfo.fullDate}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              <span className="text-xs">{event.time}</span>
                            </div>
                          </div>

                          {/* Click indicator */}
                          <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                            <span className="text-xs text-muted-foreground">
                              Click to view details
                            </span>
                            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
