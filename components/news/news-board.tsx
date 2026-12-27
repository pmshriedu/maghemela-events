"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ExternalLink,
  Newspaper,
  Search,
  Share2,
  X,
} from "lucide-react";
import { getNewsLinkLabel, normalizeNewsLink } from "@/lib/news-utils";

export interface NewsBoardItem {
  id: string;
  title: string;
  content: string;
  link: string | null;
  formattedDate: string;
  shortDate: string;
}

export function NewsBoard({ items }: { items: NewsBoardItem[] }) {
  const [selectedItem, setSelectedItem] = useState<NewsBoardItem | null>(null);
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.formattedDate.toLowerCase().includes(q)
    );
  }, [items, query]);

  const featured = filteredItems[0] ?? null;
  const archive = filteredItems.slice(1);

  const handleShare = async (item: NewsBoardItem) => {
    const shareUrl = item.link || (typeof window !== "undefined" ? window.location.href : "");
    const shareText = `${item.title} — Maghey Sankranti Mela 2027`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: item.title,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or native share unsupported; fall back to copy
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard && shareUrl) {
      await navigator.clipboard.writeText(shareUrl).catch(() => {});
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card">
        <Newspaper className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <h2 className="text-lg font-bold text-foreground mb-1">
          No announcements posted yet
        </h2>
        <p className="text-sm text-muted-foreground">
          Check back soon for official bulletins and festival notices.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Compact Search Bar */}
      {items.length > 2 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notices, press conferences..."
              aria-label="Search news bulletins"
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <p className="text-xs font-medium text-muted-foreground">
            Showing {filteredItems.length} of {items.length} official bulletin
            {items.length === 1 ? "" : "s"}
          </p>
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-border bg-card">
          <p className="text-sm font-medium text-foreground">
            No matching news found for &ldquo;{query}&rdquo;
          </p>
          <Button
            variant="link"
            size="sm"
            onClick={() => setQuery("")}
            className="mt-1 text-primary"
          >
            Reset filter
          </Button>
        </div>
      ) : (
        <>
          {/* Featured Latest Bulletin */}
          {featured && (() => {
            const safeLink = normalizeNewsLink(featured.link);
            return (
              <Card className="overflow-hidden rounded-2xl sm:rounded-3xl bg-card border border-amber-500/30 shadow-md hover:shadow-lg transition-shadow">
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
                <div className="p-5 sm:p-7 md:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-500/12 border border-amber-500/25 px-3 py-1 rounded-full">
                      Latest Dispatch
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 text-amber-600" />
                      <span>{featured.formattedDate}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(featured)}
                    className="text-left group block w-full focus:outline-none"
                  >
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold font-playfair leading-snug text-foreground group-hover:text-primary transition-colors">
                      {featured.title}
                    </h2>
                  </button>

                  <p className="text-sm sm:text-base text-muted-foreground line-clamp-3 leading-relaxed max-w-4xl">
                    {featured.content}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedItem(featured)}
                      className="rounded-xl min-h-[42px] gap-2 font-semibold border-border hover:border-amber-500/50 touch-manipulation"
                    >
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span>Read Full Bulletin</span>
                    </Button>

                    {safeLink && (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors touch-manipulation"
                      >
                        <span>{getNewsLinkLabel(safeLink)}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            );
          })()}

          {/* Uniform Grid — Short & Long Notices Stay Cleanly Proportioned */}
          {archive.length > 0 && (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                archive.length >= 3 ? "lg:grid-cols-3" : ""
              } gap-4 sm:gap-5 items-stretch`}
            >
              {archive.map((item) => {
                const safeLink = normalizeNewsLink(item.link);
                return (
                  <Card
                    key={item.id}
                    className="group rounded-2xl bg-card border border-border/80 hover:border-amber-500/45 hover:shadow-lg transition-all duration-200 flex flex-col h-full"
                  >
                    <CardHeader className="pb-2.5 space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full w-fit">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>{item.shortDate}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="text-left block w-full focus:outline-none"
                      >
                        <CardTitle className="text-lg sm:text-xl font-playfair leading-snug line-clamp-2 min-h-[3.25rem] group-hover:text-primary transition-colors">
                          {item.title}
                        </CardTitle>
                      </button>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col justify-between gap-4 pt-0">
                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {item.content}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/60">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline min-h-[36px] touch-manipulation"
                        >
                          <span>Read Full Notice</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>

                        {safeLink && (
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 transition-colors"
                          >
                            <span>{getNewsLinkLabel(safeLink)}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Full Bulletin Reader Modal */}
      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        {selectedItem && (() => {
          const modalLink = normalizeNewsLink(selectedItem.link);
          return (
            <DialogContent className="w-[calc(100vw-1.5rem)] max-w-2xl max-h-[85dvh] overflow-y-auto p-5 sm:p-7 rounded-2xl">
              <DialogHeader className="text-left space-y-2.5 pr-6">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/12 border border-amber-500/25 px-3 py-1 rounded-full w-fit">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>{selectedItem.formattedDate}</span>
                </div>
                <DialogTitle className="text-xl sm:text-2xl font-playfair font-bold leading-snug text-foreground">
                  {selectedItem.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Official Bulletin · Maghey Sankranti Mela Celebration Committee
                </DialogDescription>
              </DialogHeader>

              <div className="mt-2 pt-4 border-t border-border/70">
                <p className="text-sm sm:text-base text-foreground/90 whitespace-pre-wrap leading-relaxed">
                  {selectedItem.content}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {modalLink && (
                    <a
                      href={modalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors touch-manipulation"
                    >
                      <span>{getNewsLinkLabel(modalLink)}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleShare(selectedItem)}
                    className="rounded-xl min-h-[42px] gap-1.5 text-xs sm:text-sm touch-manipulation"
                  >
                    {copiedId === selectedItem.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setSelectedItem(null)}
                  className="rounded-xl min-h-[42px] text-xs sm:text-sm"
                >
                  Close
                </Button>
              </div>
            </DialogContent>
          );
        })()}
      </Dialog>
    </div>
  );
}
