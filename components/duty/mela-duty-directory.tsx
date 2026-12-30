"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Compass,
  MapPin,
  Phone,
  Radio,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DUTY_BOOTH_SECTORS,
  FEMALE_QRT,
  IRBN_THANA_STRIKING,
  PATROLLING_UNITS,
  SHIFT_META,
  STATION_DUTY_GROUPS,
  type DutyOfficerContact,
  type ShiftKey,
} from "@/lib/duty-booths-data";

type CategoryTab = "all" | "sectors" | "qrt-patrol" | "station";
type ShiftFilter = "all" | ShiftKey;

function getCurrentIstShift(): ShiftKey {
  // Convert current time to IST (UTC+5:30) cleanly
  const now = new Date();
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const istHour = Math.floor(((utcMinutes + 330) % 1440) / 60);
  if (istHour >= 9 && istHour < 17) return "1st";
  if (istHour >= 17 || istHour < 1) return "2nd";
  return "3rd";
}

function formatCallHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `tel:+91${digits}` : `tel:${digits}`;
}

function OfficerContactRow({
  person,
  highlightActive,
}: {
  person: DutyOfficerContact;
  highlightActive?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 border transition-colors ${
        highlightActive
          ? "bg-emerald-500/8 border-emerald-500/25"
          : "bg-muted/35 border-border/60"
      }`}
    >
      <div className="min-w-0 flex-1">
        {person.role && (
          <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            {person.role}
          </span>
        )}
        <span className="block text-xs sm:text-sm font-semibold text-foreground leading-snug break-words">
          {person.name}
        </span>
        {person.note && (
          <span className="block text-[11px] font-medium text-amber-700 dark:text-amber-400 mt-0.5">
            {person.note}
          </span>
        )}
      </div>

      {person.phone ? (
        <a
          href={formatCallHref(person.phone)}
          aria-label={`Call ${person.name} at ${person.phone}`}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-colors shrink-0 touch-manipulation"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" />
          <span className="tabular-nums">{person.phone}</span>
        </a>
      ) : (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-500/12 border border-amber-500/25 text-[11px] font-semibold text-amber-800 dark:text-amber-300 shrink-0">
          See note
        </span>
      )}
    </div>
  );
}

export function MelaDutyDirectory({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>("all");
  const [selectedSectorId, setSelectedSectorId] = useState<string>("all");
  const [liveShift, setLiveShift] = useState<ShiftKey>("1st");

  useEffect(() => {
    setLiveShift(getCurrentIstShift());
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesContact = (c: DutyOfficerContact) => {
    if (!normalizedQuery) return true;
    return (
      c.name.toLowerCase().includes(normalizedQuery) ||
      (c.role && c.role.toLowerCase().includes(normalizedQuery)) ||
      (c.phone && c.phone.includes(normalizedQuery)) ||
      (c.note && c.note.toLowerCase().includes(normalizedQuery))
    );
  };

  const filteredSectors = useMemo(() => {
    if (activeTab !== "all" && activeTab !== "sectors") return [];

    return DUTY_BOOTH_SECTORS.filter(
      (sector) => selectedSectorId === "all" || sector.id === selectedSectorId
    )
      .map((sector) => {
        const sectorHeaderMatch =
          !normalizedQuery ||
          sector.title.toLowerCase().includes(normalizedQuery) ||
          sector.sectorCode.toLowerCase().includes(normalizedQuery) ||
          sector.area.toLowerCase().includes(normalizedQuery) ||
          (sector.additionalDeployment &&
            sector.additionalDeployment.toLowerCase().includes(normalizedQuery)) ||
          sector.officers.some(matchesContact);

        const matchingBooths = sector.booths
          .map((booth) => {
            const boothMetaMatch =
              !normalizedQuery ||
              booth.title.toLowerCase().includes(normalizedQuery) ||
              booth.location.toLowerCase().includes(normalizedQuery) ||
              (booth.footerNote &&
                booth.footerNote.toLowerCase().includes(normalizedQuery));

            const filteredShifts = booth.shifts.filter((shift) => {
              if (shiftFilter !== "all" && shift.shiftKey !== shiftFilter) {
                return false;
              }
              if (sectorHeaderMatch || boothMetaMatch) return true;
              return (
                shift.shiftLabel.toLowerCase().includes(normalizedQuery) ||
                shift.timing.toLowerCase().includes(normalizedQuery) ||
                (shift.irbnNote &&
                  shift.irbnNote.toLowerCase().includes(normalizedQuery)) ||
                shift.personnel.some(matchesContact)
              );
            });

            if (filteredShifts.length === 0) return null;
            return { ...booth, shifts: filteredShifts };
          })
          .filter((b): b is NonNullable<typeof b> => b !== null);

        if (matchingBooths.length === 0) return null;
        return { ...sector, booths: matchingBooths };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [activeTab, selectedSectorId, normalizedQuery, shiftFilter]);

  const showFemaleQrt = useMemo(() => {
    if (activeTab !== "all" && activeTab !== "qrt-patrol") return false;
    if (!normalizedQuery) return true;
    return (
      FEMALE_QRT.title.toLowerCase().includes(normalizedQuery) ||
      (FEMALE_QRT.subtitle &&
        FEMALE_QRT.subtitle.toLowerCase().includes(normalizedQuery)) ||
      FEMALE_QRT.personnel.some(matchesContact)
    );
  }, [activeTab, normalizedQuery]);

  const filteredPatrols = useMemo(() => {
    if (activeTab !== "all" && activeTab !== "qrt-patrol") return [];
    if (!normalizedQuery) return PATROLLING_UNITS;
    return PATROLLING_UNITS.filter(
      (p) =>
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.inChargeName.toLowerCase().includes(normalizedQuery) ||
        p.inChargePhone.includes(normalizedQuery) ||
        p.deployment.toLowerCase().includes(normalizedQuery) ||
        (p.teamNote && p.teamNote.toLowerCase().includes(normalizedQuery))
    );
  }, [activeTab, normalizedQuery]);

  const filteredStationGroups = useMemo(() => {
    if (activeTab !== "all" && activeTab !== "station") return [];
    if (!normalizedQuery) return STATION_DUTY_GROUPS;
    return STATION_DUTY_GROUPS.map((group) => {
      const groupMatch =
        group.title.toLowerCase().includes(normalizedQuery) ||
        (group.subtitle &&
          group.subtitle.toLowerCase().includes(normalizedQuery));
      if (groupMatch) return group;
      const matchingPersonnel = group.personnel.filter(matchesContact);
      if (matchingPersonnel.length === 0) return null;
      return { ...group, personnel: matchingPersonnel };
    }).filter((g): g is NonNullable<typeof g> => g !== null);
  }, [activeTab, normalizedQuery]);

  const showIrBnThana = useMemo(() => {
    if (activeTab !== "all" && activeTab !== "station") return false;
    if (!normalizedQuery) return true;
    return (
      IRBN_THANA_STRIKING.title.toLowerCase().includes(normalizedQuery) ||
      IRBN_THANA_STRIKING.shifts.some(
        (s) =>
          s.label.toLowerCase().includes(normalizedQuery) ||
          s.timing.toLowerCase().includes(normalizedQuery) ||
          s.strength.toLowerCase().includes(normalizedQuery)
      )
    );
  }, [activeTab, normalizedQuery]);

  const totalVisibleBooths = filteredSectors.reduce(
    (sum, sec) => sum + sec.booths.length,
    0
  );
  const hasAnyResults =
    filteredSectors.length > 0 ||
    showFemaleQrt ||
    filteredPatrols.length > 0 ||
    filteredStationGroups.length > 0 ||
    showIrBnThana;

  const WrapperTag = embedded ? "div" : "main";

  return (
    <WrapperTag
      className={
        embedded
          ? "w-full"
          : "min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16"
      }
    >
      {/* Hero Header */}
      {!embedded && (
        <section className="relative pt-8 pb-8 sm:pt-12 sm:pb-12 px-4 bg-gradient-to-br from-amber-500/12 via-orange-500/6 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link href="/contact">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full gap-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Contact</span>
                  </Button>
                </Link>
                <Link href="/police">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full gap-1.5 border-amber-500/35 bg-card/80 text-amber-800 dark:text-amber-300"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Police Action Plan &amp; Map</span>
                  </Button>
                </Link>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  Active IST Window: {SHIFT_META[liveShift].label} (
                  {SHIFT_META[liveShift].timing})
                </span>
              </div>
            </div>

            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Public Safety, Traffic &amp; 24×7 Police Assistance</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold font-playfair tracking-tight text-foreground">
                Mela Duty Booths &amp; Sectors
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                Verified sector officers, 12 police assistance booths, Female QRT,
                highway patrolling teams, and Thana control contacts across
                Jorethang Nayabazar. Tap any number to call directly.
              </p>
            </div>

            {/* Quick Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 mt-6">
              {[
                { label: "Police Sectors", value: "5 Sectors", sub: "I through V" },
                { label: "Assistance Booths", value: "12 Booths", sub: "Plus Main Venue" },
                { label: "24×7 Duty Shifts", value: "3 Shifts", sub: "09:00 · 17:00 · 01:00" },
                { label: "Special Units", value: "QRT & Patrols", sub: "Female QRT + IRBn" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-card/90 backdrop-blur-xs border border-border/80 px-3.5 py-3 shadow-2xs"
                >
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {stat.label}
                  </div>
                  <div className="text-base sm:text-lg font-bold text-foreground font-playfair mt-0.5">
                    {stat.value}
                  </div>
                  <div className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                    {stat.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Filter & Search Control Bar */}
      <section className="sticky top-0 z-30 bg-background/90 backdrop-blur-xl border-b border-border/70 py-3.5 px-4 shadow-2xs">
        <div className="container mx-auto max-w-6xl space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search booth, landmark (Kohinoor, SNT, Taxi Stand), officer, or phone..."
                aria-label="Search duty booths and officers"
                className="w-full h-11 pl-10 pr-9 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Shift Filter Selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
              {(
                [
                  { id: "all", label: "All Shifts" },
                  { id: "1st", label: "1st (09:00–17:00)" },
                  { id: "2nd", label: "2nd (17:00–01:00)" },
                  { id: "3rd", label: "3rd (01:00–09:00)" },
                ] as const
              ).map((s) => {
                const active = shiftFilter === s.id;
                const isLive = s.id === liveShift;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShiftFilter(s.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-all touch-manipulation ${
                      active
                        ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-600 shadow-xs"
                        : "bg-card text-foreground border-border hover:border-amber-500/40"
                    }`}
                  >
                    {isLive && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active ? "bg-white" : "bg-emerald-500"
                        }`}
                      />
                    )}
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category + Sector Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-0.5">
              {(
                [
                  { id: "all", label: "All Deployments" },
                  { id: "sectors", label: "Sectors I–V & Booths" },
                  { id: "qrt-patrol", label: "Female QRT & Patrolling" },
                  { id: "station", label: "Thana & Special Units" },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors touch-manipulation ${
                      active
                        ? "bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-500/45"
                        : "bg-transparent text-muted-foreground border-border/70 hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {(activeTab === "all" || activeTab === "sectors") && (
                <div className="hidden lg:flex items-center gap-1 pl-2 ml-1 border-l border-border">
                  <button
                    type="button"
                    onClick={() => setSelectedSectorId("all")}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      selectedSectorId === "all"
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All Sectors
                  </button>
                  {DUTY_BOOTH_SECTORS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSelectedSectorId(sec.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                        selectedSectorId === sec.id
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {sec.sectorCode}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(activeTab === "all" || activeTab === "sectors") && (
              <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar w-full pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedSectorId("all")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${
                    selectedSectorId === "all"
                      ? "bg-foreground text-background border-foreground"
                      : "bg-card text-muted-foreground border-border"
                  }`}
                >
                  All Sectors
                </button>
                {DUTY_BOOTH_SECTORS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSelectedSectorId(sec.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${
                      selectedSectorId === sec.id
                        ? "bg-foreground text-background border-foreground"
                        : "bg-card text-muted-foreground border-border"
                    }`}
                  >
                    {sec.sectorCode}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 sm:py-10 px-4">
        <div className="container mx-auto max-w-6xl space-y-10">
          {!hasAnyResults && (
            <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card">
              <Shield className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <h2 className="text-lg font-bold text-foreground mb-1">
                No matching duty booths or personnel
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Try clearing your search or switching back to All Shifts / All Sectors.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setShiftFilter("all");
                  setActiveTab("all");
                  setSelectedSectorId("all");
                }}
              >
                Reset All Filters
              </Button>
            </div>
          )}

          {/* SECTORS I–V & DUTY BOOTHS */}
          {filteredSectors.length > 0 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold font-playfair text-foreground">
                    Sector-Wise Duty Booths
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Showing {filteredSectors.length} sector
                    {filteredSectors.length === 1 ? "" : "s"} · {totalVisibleBooths}{" "}
                    duty location{totalVisibleBooths === 1 ? "" : "s"}
                  </p>
                </div>
                <Link href="/map">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl gap-1.5 min-h-[38px]"
                  >
                    <Compass className="h-4 w-4 text-primary" />
                    <span>Open Mela Map</span>
                  </Button>
                </Link>
              </div>

              <div className="space-y-7">
                {filteredSectors.map((sector) => (
                  <Card
                    key={sector.id}
                    className="overflow-hidden rounded-2xl sm:rounded-3xl bg-card border border-amber-500/25 shadow-sm p-0"
                  >
                    {/* Ceremonial Sector Accent Bar */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500" />

                    {/* Sector Header */}
                    <div className="p-4 sm:p-6 bg-gradient-to-br from-amber-500/8 via-card to-emerald-500/6 border-b border-border/70">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-600 text-white">
                              {sector.sectorCode}
                            </span>
                            {sector.additionalDeployment && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/12 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                                <Shield className="h-3 w-3 shrink-0" />
                                <span>{sector.additionalDeployment}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-xl sm:text-2xl font-bold font-playfair text-foreground">
                            {sector.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-muted-foreground flex items-start gap-1.5">
                            <MapPin className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{sector.area}</span>
                          </p>
                        </div>

                        {/* Sector & Sub-Sector Officers */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5 shrink-0 lg:min-w-[340px]">
                          {sector.officers.map((officer) => (
                            <OfficerContactRow
                              key={`${sector.id}-${officer.name}`}
                              person={officer}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Booth Cards inside Sector */}
                    <div className="p-4 sm:p-6">
                      <div
                        className={`grid grid-cols-1 ${
                          sector.booths.length === 1
                            ? "lg:grid-cols-1"
                            : "md:grid-cols-2 xl:grid-cols-3"
                        } gap-4`}
                      >
                        {sector.booths.map((booth) => (
                          <div
                            key={booth.id}
                            className="rounded-2xl border border-border/80 bg-background/70 flex flex-col justify-between overflow-hidden"
                          >
                            <div>
                              {/* Booth Header */}
                              <div className="px-4 py-3 bg-muted/45 border-b border-border/70 flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="text-base font-bold text-foreground font-playfair leading-snug">
                                    {booth.title}
                                  </h4>
                                  <p className="text-xs text-muted-foreground flex items-start gap-1 mt-0.5">
                                    <MapPin className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                                    <span>{booth.location}</span>
                                  </p>
                                </div>
                                {booth.boothNumber && (
                                  <span className="h-7 min-w-7 px-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-extrabold flex items-center justify-center shrink-0">
                                    #{booth.boothNumber}
                                  </span>
                                )}
                              </div>

                              {/* Shifts List */}
                              <div
                                className={`p-3.5 sm:p-4 ${
                                  sector.booths.length === 1
                                    ? "grid grid-cols-1 md:grid-cols-3 gap-3.5"
                                    : "space-y-3"
                                }`}
                              >
                                {booth.shifts.map((shift) => {
                                  const isLive = shift.shiftKey === liveShift;
                                  return (
                                    <div
                                      key={`${booth.id}-${shift.shiftKey}`}
                                      className={`rounded-xl p-3 border ${
                                        isLive
                                          ? "bg-emerald-500/5 border-emerald-500/30"
                                          : "bg-card border-border/60"
                                      } space-y-2`}
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-foreground">
                                          <Clock className="h-3 w-3 text-primary shrink-0" />
                                          <span>{shift.shiftLabel}</span>
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          {isLive && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5">
                                              Active
                                            </span>
                                          )}
                                          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                                            {shift.timing}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="space-y-2">
                                        {shift.personnel.map((person) => (
                                          <OfficerContactRow
                                            key={`${booth.id}-${shift.shiftKey}-${person.name}`}
                                            person={person}
                                            highlightActive={isLive}
                                          />
                                        ))}
                                      </div>

                                      {shift.irbnNote && (
                                        <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 pt-1">
                                          {shift.irbnNote}
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {booth.footerNote && (
                              <div className="px-4 py-2.5 bg-amber-500/8 border-t border-amber-500/20 text-[11px] font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                                <span>{booth.footerNote}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* FEMALE QRT & HIGHWAY PATROLLING */}
          {(showFemaleQrt || filteredPatrols.length > 0) && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold font-playfair text-foreground">
                  Quick Response &amp; Patrolling Units
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Female QRT and approach-road mobile patrols covering Melli &amp; Namchi highways
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {showFemaleQrt && (
                  <Card className="lg:col-span-6 rounded-2xl bg-card border border-rose-500/25 shadow-sm overflow-hidden p-0">
                    <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500" />
                    <div className="p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/12 border border-rose-500/25 text-rose-700 dark:text-rose-300 mb-2">
                            <ShieldAlert className="h-3 w-3" />
                            <span>{FEMALE_QRT.badge}</span>
                          </span>
                          <h3 className="text-xl font-bold font-playfair text-foreground">
                            {FEMALE_QRT.title}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {FEMALE_QRT.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {FEMALE_QRT.personnel.map((person) => (
                          <OfficerContactRow key={person.name} person={person} />
                        ))}
                      </div>
                    </div>
                  </Card>
                )}

                {filteredPatrols.length > 0 && (
                  <div
                    className={`${
                      showFemaleQrt ? "lg:col-span-6" : "lg:col-span-12"
                    } space-y-4`}
                  >
                    {filteredPatrols.map((patrol) => (
                      <Card
                        key={patrol.id}
                        className="rounded-2xl bg-card border border-emerald-500/25 shadow-sm overflow-hidden p-0"
                      >
                        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                        <div className="p-5 space-y-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/12 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300">
                              <Radio className="h-3 w-3" />
                              <span>Patrol Sector {patrol.number}</span>
                            </span>
                            <span className="text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-500/12 border border-amber-500/25 px-2.5 py-0.5 rounded-full">
                              {patrol.deployment}
                            </span>
                          </div>

                          <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground leading-snug">
                            {patrol.title}
                          </h3>

                          <OfficerContactRow
                            person={{
                              role: patrol.teamNote
                                ? `Patrolling In-Charge · ${patrol.teamNote}`
                                : "Patrolling In-Charge",
                              name: patrol.inChargeName,
                              phone: patrol.inChargePhone,
                            }}
                          />
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* POLICE STATION & SPECIAL DEPLOYMENTS (8–12) */}
          {(filteredStationGroups.length > 0 || showIrBnThana) && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold font-playfair text-foreground">
                  Police Station &amp; Special Duty Units
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Striking reserves, 24×7 Thana duty officers, IRBn striking sections, CCTNS, and plain-cloth units
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredStationGroups.map((group) => (
                  <Card
                    key={group.id}
                    className="rounded-2xl bg-card border border-border/80 shadow-sm overflow-hidden p-0 flex flex-col"
                  >
                    <div className="h-1 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
                    <div className="p-5 sm:p-6 space-y-4 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            {group.number && (
                              <span className="inline-flex items-center justify-center h-6 px-2 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                                #{group.number}
                              </span>
                            )}
                            {group.badge && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-muted text-muted-foreground">
                                {group.badge}
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground">
                            {group.title}
                          </h3>
                          {group.subtitle && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {group.subtitle}
                            </p>
                          )}
                        </div>
                        <Users className="h-5 w-5 text-primary shrink-0" />
                      </div>

                      <div className="space-y-2">
                        {group.personnel.map((person) => (
                          <OfficerContactRow
                            key={`${group.id}-${person.name}`}
                            person={person}
                          />
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}

                {/* 10. IRBn Thana Striking Duty (3 Shifts) */}
                {showIrBnThana && (
                  <Card className="md:col-span-2 rounded-2xl bg-card border border-amber-500/25 shadow-sm overflow-hidden p-0">
                    <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500" />
                    <div className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold mb-1.5">
                            #{IRBN_THANA_STRIKING.number}
                          </span>
                          <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground">
                            {IRBN_THANA_STRIKING.title}
                          </h3>
                        </div>
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full">
                          24×7 Thana Striking Reserve
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {IRBN_THANA_STRIKING.shifts.map((s) => {
                          const isLive = s.shiftKey === liveShift;
                          return (
                            <div
                              key={s.shiftKey}
                              className={`rounded-xl p-4 border ${
                                isLive
                                  ? "bg-emerald-500/8 border-emerald-500/35"
                                  : "bg-muted/35 border-border/70"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                                  {s.label}
                                </span>
                                {isLive && (
                                  <span className="rounded-full bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5">
                                    Active
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mb-2">
                                {s.timing}
                              </p>
                              <p className="text-sm font-bold text-primary">
                                {s.strength}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* Note on Housing Colony Booth 08 */}
          <div className="rounded-2xl bg-amber-500/8 border border-amber-500/25 p-4 sm:p-5 text-xs sm:text-sm text-muted-foreground flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-foreground">Deployment Note: </span>
              For Sector IV, Booth No. 08 (Housing Colony Existing Booth — 1st
              PARA, CP: WCT Sarala Tamang), contact through Sector IV Officer{" "}
              <a
                href="tel:+919647782922"
                className="font-semibold text-primary underline"
              >
                SI Harka Bdr Rai (9647782922)
              </a>{" "}
              or Sub Sector Officer{" "}
              <a
                href="tel:+919641761823"
                className="font-semibold text-primary underline"
              >
                ASI Krishna Maya Ramudamu (9641761823)
              </a>
              .
            </div>
          </div>
        </div>
      </section>
    </WrapperTag>
  );
}
