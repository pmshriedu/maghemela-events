import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Newspaper } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  let news: Awaited<ReturnType<typeof prisma.news.findMany>> = [];
  try {
    news = await prisma.news.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    console.error("Failed to load news:", err);
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Hero Header */}
        <section className="pt-8 pb-8 sm:pt-14 sm:pb-12 px-4 bg-gradient-to-br from-amber-500/12 via-orange-500/6 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <Link href="/" className="inline-block mb-5">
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
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary mb-4">
                <Newspaper className="h-3.5 w-3.5" />
                <span>Committee Announcements &amp; Bulletins</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold mb-3 font-playfair tracking-tight text-foreground">
                Latest News
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                Stay informed with official updates, advisories, and event
                notices from the Maghey Sankranti Mela Celebration Committee.
              </p>
            </div>
          </div>
        </section>

        {/* News Grid */}
        <section className="py-8 sm:py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            {news.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {news.map((item) => (
                  <Card
                    key={item.id}
                    className="rounded-2xl bg-card border border-border/80 hover:border-amber-500/40 hover:shadow-lg transition-all duration-300 flex flex-col"
                  >
                    <CardHeader className="pb-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-500/12 border border-amber-500/20 px-2.5 py-1 rounded-full w-fit mb-2">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {item.eventDate
                            ? format(new Date(item.eventDate), "MMMM d, yyyy")
                            : format(new Date(item.createdAt), "MMMM d, yyyy")}
                        </span>
                      </div>
                      <CardTitle className="text-xl sm:text-2xl font-playfair leading-snug">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-xs sm:text-sm md:text-base text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {item.content}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card">
                <Newspaper className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <h2 className="text-lg font-bold text-foreground mb-1">
                  No announcements posted yet
                </h2>
                <p className="text-sm text-muted-foreground">
                  Check back soon for official bulletins and festival notices.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      <DesktopDock />
      <MobileNav />
    </>
  );
}
