import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await prisma.blog.findUnique({
    where: { slug },
  });

  if (!blog) {
    notFound();
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        <div className="container mx-auto px-4 pt-8 pb-12 sm:py-12 max-w-4xl">
          <Link href="/blogs" className="inline-block mb-6">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Blog</span>
            </Button>
          </Link>

          <article className="space-y-6 sm:space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                <Calendar className="h-3.5 w-3.5" />
                <span>{format(new Date(blog.createdAt), "MMMM d, yyyy")}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold font-playfair tracking-tight text-foreground leading-tight">
                {blog.title}
              </h1>
            </div>

            {blog.coverImage && (
              <div className="relative aspect-video rounded-2xl sm:rounded-3xl overflow-hidden border border-border shadow-lg">
                <Image
                  src={blog.coverImage || "/placeholder.svg"}
                  alt={blog.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}

            <div className="rounded-2xl bg-card border border-border/80 p-5 sm:p-8 shadow-xs">
              <p className="whitespace-pre-wrap text-sm sm:text-base md:text-lg leading-relaxed text-foreground/90">
                {blog.content}
              </p>
            </div>
          </article>
        </div>
      </main>
      <DesktopDock />
      <MobileNav />
    </>
  );
}
