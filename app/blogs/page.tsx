import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BookOpen, Calendar } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  let blogs: Awaited<ReturnType<typeof prisma.blog.findMany>> = [];
  try {
    blogs = await prisma.blog.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    console.error("Failed to load blogs:", err);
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
                <BookOpen className="h-3.5 w-3.5" />
                <span>Cultural Stories &amp; Sikkim Heritage</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold mb-3 font-playfair tracking-tight text-foreground">
                Festival Blog
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                Stories, traditions, artisan spotlights, and reflections from
                Maghey Sankranti Mela.
              </p>
            </div>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <section className="py-8 sm:py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            {blogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {blogs.map((blog) => (
                  <Link
                    key={blog.id}
                    href={`/blogs/${blog.slug}`}
                    className="group block h-full"
                  >
                    <Card className="overflow-hidden rounded-2xl bg-card border border-border/80 hover:border-amber-500/45 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full p-0 flex flex-col">
                      {blog.coverImage ? (
                        <div className="relative aspect-video overflow-hidden bg-muted">
                          <Image
                            src={blog.coverImage || "/placeholder.svg"}
                            alt={blog.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        <div className="aspect-video bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-emerald-500/10 flex items-center justify-center border-b border-border/60">
                          <BookOpen className="h-10 w-10 text-amber-600/60" />
                        </div>
                      )}
                      <CardContent className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
                            <Calendar className="h-3.5 w-3.5 text-primary" />
                            <span>
                              {format(new Date(blog.createdAt), "MMMM d, yyyy")}
                            </span>
                          </div>
                          <h2 className="text-lg sm:text-xl font-bold font-playfair mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {blog.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                            {blog.content.substring(0, 180)}...
                          </p>
                        </div>

                        <div className="flex items-center text-xs font-semibold text-primary pt-2 border-t border-border/50">
                          <span>Read Full Story</span>
                          <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card">
                <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <h2 className="text-lg font-bold text-foreground mb-1">
                  No blog posts published yet
                </h2>
                <p className="text-sm text-muted-foreground">
                  Check back soon for new stories on Sikkim heritage and
                  traditions.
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
