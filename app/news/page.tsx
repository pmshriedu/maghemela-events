import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { NewsBoard, type NewsBoardItem } from "@/components/news/news-board";
import { getAllNews } from "@/lib/news-queries";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  let rawNews: Awaited<ReturnType<typeof getAllNews>> = [];
  try {
    rawNews = await getAllNews();
  } catch (err) {
    console.error("Failed to load news:", err);
  }

  const items: NewsBoardItem[] = rawNews.map((item) => {
    const targetDate = item.eventDate
      ? new Date(item.eventDate)
      : new Date(item.createdAt);
    return {
      id: item.id,
      title: item.title,
      content: item.content,
      link: item.link ?? null,
      formattedDate: format(targetDate, "MMMM d, yyyy"),
      shortDate: format(targetDate, "MMM d, yyyy"),
    };
  });

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Compact Editorial Hero Header */}
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10 px-4 bg-gradient-to-br from-amber-500/12 via-orange-500/6 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <Link href="/" className="inline-block mb-4">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </Button>
            </Link>

            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary mb-3">
                <Newspaper className="h-3.5 w-3.5" />
                <span>Committee Announcements &amp; Bulletins</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold mb-2.5 font-playfair tracking-tight text-foreground">
                Latest News
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                Stay informed with official updates, press briefings, and event
                notices from the Maghey Sankranti Mela Celebration Committee.
              </p>
            </div>
          </div>
        </section>

        {/* News Showcase */}
        <section className="py-7 sm:py-10 px-4">
          <div className="container mx-auto max-w-6xl">
            <NewsBoard items={items} />
          </div>
        </section>
      </main>
      <DesktopDock />
      <MobileNav />
    </>
  );
}
