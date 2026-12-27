import { getAllNews } from "@/lib/news-queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, ExternalLink, Newspaper } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { getNewsLinkLabel, normalizeNewsLink } from "@/lib/news-utils";

export async function NewsPreview() {
  let news: Awaited<ReturnType<typeof getAllNews>> = [];
  try {
    news = await getAllNews(3);
  } catch (error) {
    console.error("Failed to fetch news:", error);
  }

  if (news.length === 0) {
    return null;
  }

  return (
    <section className="py-14 sm:py-18 md:py-22 bg-muted/30 border-t border-border/50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide mb-3">
              <Newspaper className="h-3.5 w-3.5" />
              <span>Committee Advisories &amp; Updates</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-playfair tracking-tight text-foreground">
              Latest News
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground mt-2">
              Stay updated with official announcements and schedules
            </p>
          </div>
          <Link href="/news" className="hidden md:inline-flex">
            <Button
              variant="outline"
              className="rounded-full px-6 bg-card hover:bg-muted font-semibold"
            >
              View All News
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {news.map((item) => {
            const safeLink = normalizeNewsLink(item.link);
            return (
              <Card
                key={item.id}
                className="group h-full rounded-2xl bg-card border border-border/80 hover:border-amber-500/45 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                <CardHeader className="pb-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full w-fit mb-2">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.eventDate
                      ? format(new Date(item.eventDate), "MMM d, yyyy")
                      : format(new Date(item.createdAt), "MMM d, yyyy")}
                  </div>
                  <Link href="/news" className="block">
                    <CardTitle className="text-lg sm:text-xl font-playfair leading-snug group-hover:text-primary transition-colors">
                      {item.title}
                    </CardTitle>
                  </Link>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {item.content}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50">
                    <Link
                      href="/news"
                      className="inline-flex items-center text-xs font-semibold text-primary hover:underline"
                    >
                      <span>Read Notice</span>
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>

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

        <div className="mt-8 text-center md:hidden">
          <Link href="/news">
            <Button variant="outline" className="rounded-full px-6 min-h-[42px]">
              View All News
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
