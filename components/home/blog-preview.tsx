import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, Calendar } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";

export async function BlogPreview() {
  let blogs: any[] = [];
  try {
    blogs = await prisma.blog.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch blogs:", error);
  }

  if (blogs.length === 0) {
    return null;
  }

  return (
    <section className="py-14 sm:py-18 md:py-22 bg-background border-t border-border/50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide mb-3">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Culture &amp; Heritage Stories</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-playfair tracking-tight text-foreground">
              From Our Blog
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground mt-2">
              Stories, insights, and reflections from Sikkim&apos;s winter fair
            </p>
          </div>
          <Link href="/blogs" className="hidden md:inline-flex">
            <Button
              variant="outline"
              className="rounded-full px-6 bg-card hover:bg-muted font-semibold"
            >
              View All Posts
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {blogs.map((blog) => (
            <Link
              key={blog.id}
              href={`/blogs/${blog.slug}`}
              className="group block h-full"
            >
              <Card className="overflow-hidden rounded-2xl bg-card border border-border/80 hover:border-amber-500/45 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full p-0 flex flex-col">
                {blog.coverImage && (
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    <Image
                      src={blog.coverImage || "/placeholder.svg"}
                      alt={blog.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={75}
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <CardContent className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      {format(new Date(blog.createdAt), "MMM d, yyyy")}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold font-playfair mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {blog.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {blog.content.substring(0, 150)}...
                    </p>
                  </div>
                  <div className="flex items-center text-xs font-semibold text-primary">
                    <span>Read Article</span>
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Link href="/blogs">
            <Button variant="outline" className="rounded-full px-6 min-h-[42px]">
              View All Posts
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
