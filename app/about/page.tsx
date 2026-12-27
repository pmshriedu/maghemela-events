import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  History,
  MapPin,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";

export const metadata: Metadata = {
  title: "About - History & Heritage of Maghey Sankranti Mela",
  description:
    "Discover the rich 72-year history of Maghey Sankranti Mela from its humble beginnings in 1955 to becoming Sikkim's grandest cultural festival at Jorethang Nayabazar.",
  keywords: [
    "about Maghey Sankranti Mela",
    "festival history",
    "72 years heritage",
    "Sikkim cultural tradition",
    "Jorethang history",
    "festival evolution",
    "community celebration",
    "cultural preservation",
  ],
  openGraph: {
    title: "About Maghey Sankranti Mela - 72 Years of Cultural Heritage",
    description:
      "Discover the remarkable journey of Sikkim's grandest cultural festival from 1955 to the present day, celebrating traditions and bringing communities together.",
    url: "/about",
    images: [
      {
        url: "/og-about.jpg",
        width: 1200,
        height: 630,
        alt: "About Maghey Sankranti Mela - Historical and Cultural Heritage",
      },
    ],
  },
};

const TIMELINE = [
  {
    era: "1955",
    detail: "First agricultural & harvest fair organized at Jorethang confluence",
  },
  {
    era: "1961",
    detail: "Formal committee organization with local volunteers and community stalls",
  },
  {
    era: "1970s–1980s",
    detail: "Expansion to include large-scale cultural programs and regional sports",
  },
  {
    era: "1990s–2000s",
    detail: "Integration of river rafting, adventure activities, and tourism showcases",
  },
  {
    era: "2010s–Present",
    detail: "Premier state festival attracting visitors and performers nationwide",
  },
];

const FESTIVAL_HIGHLIGHTS = [
  "Traditional and contemporary cultural performances",
  "Authentic Sikkimese and regional culinary stalls",
  "Heritage exhibitions and living craft demonstrations",
  "Artisan showcases, SARAS Mela, and local handlooms",
  "All India CM Gold Cup football & rural sports competitions",
  "Family-friendly carnival attractions & spiritual Sandhya Aarati",
];

export default function AboutPage() {
  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Hero Banner */}
        <section className="relative pt-8 pb-8 sm:pt-14 sm:pb-12 px-4 bg-gradient-to-br from-amber-500/12 via-orange-500/6 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-5xl">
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

            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary">
                <History className="h-3.5 w-3.5" />
                <span>Celebrating 72 Years · Since 1955</span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-foreground font-playfair tracking-tight">
                About Maghey Sankranti Mela
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                A Celebration of Culture, Heritage &amp; Unity at the sacred
                confluence of Rangeet and Rammam rivers.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-card border border-border">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  <span>15–22 January</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-card border border-border">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Jorethang Nayabazar, Namchi District, 737121</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-8 sm:py-12 px-4">
          <div className="container mx-auto max-w-4xl space-y-10 sm:space-y-12">
            {/* Hero Image */}
            <div className="relative aspect-video rounded-2xl sm:rounded-3xl overflow-hidden border border-border shadow-xl">
              <Image
                src="/assets/about/about.JPEG"
                alt="Maghey Sankranti Mela - Sacred confluence of Rangeet and Rammam rivers"
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                quality={78}
                className="object-cover"
                priority
              />
            </div>

            {/* Welcome Intro Card */}
            <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 via-card to-orange-500/8 border border-amber-500/25 p-5 sm:p-8 shadow-xs space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold font-playfair text-foreground">
                Welcome to Sikkim&apos;s Grandest Cultural Festival
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                The Maghey Sankranti Mela is one of Sikkim&apos;s most cherished
                cultural celebrations, held annually in the picturesque town of
                Jorethang Nayabazar. Every January, this vibrant festival brings
                together tradition, spirituality, and modern festivities in a
                showcase of Sikkimese heritage, attracting thousands of visitors
                from across India and beyond.
              </p>
            </div>

            {/* Historical Origins + Timeline */}
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Historical Origins
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-playfair text-foreground mt-1">
                  From Humble Beginnings to Grand Celebration
                </h2>
              </div>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                The Maghey Sankranti Mela traces its roots to{" "}
                <strong className="text-foreground">1955</strong>, when it began
                as a modest agricultural fair on the auspicious occasion of
                Makar Sankranti. Devotees gathered at the sacred confluence of
                the Rangeet and Rammam rivers to take holy dips in the pristine
                waters, while local farmers from neighboring hills including
                Kalimpong, Siliguri, and Darjeeling brought agricultural
                produce, handicrafts, and handloom textiles.
              </p>

              <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  Evolution Through the Decades
                </h3>
                <div className="space-y-3">
                  {TIMELINE.map((item) => (
                    <div
                      key={item.era}
                      className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 pb-3 last:pb-0 border-b last:border-b-0 border-border/60"
                    >
                      <span className="text-sm font-bold text-primary shrink-0 sm:w-36">
                        {item.era}
                      </span>
                      <span className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {item.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                What started as a local riverside gathering has grown into a
                landmark week-long festival celebrating agricultural heritage,
                ethnic art, sports, and community harmony while preserving its
                spiritual essence.
              </p>
            </div>

            {/* Astronomical & Spiritual Significance */}
            <div className="space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Festival Significance
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-playfair text-foreground mt-1">
                  A Festival of Light, Harvest &amp; New Beginnings
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
                  Maghey Sankranti, celebrated across India as Makar Sankranti
                  in mid-January each year, marks a sacred solar transition and
                  carries deep astronomical and spiritual significance.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="rounded-2xl bg-emerald-500/8 border border-emerald-500/25 p-5 sm:p-6 space-y-3">
                  <h3 className="text-base sm:text-lg font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                    <Sun className="h-5 w-5 shrink-0" />
                    <span>Astronomical Significance</span>
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    <li>
                      • Marks the Sun&apos;s transition from Sagittarius (Dhanu)
                      to Capricorn (Makara)
                    </li>
                    <li>
                      • Signals the beginning of Uttarayana — the Sun&apos;s
                      northward journey
                    </li>
                    <li>
                      • Represents the end of peak winter and longer, warmer
                      days ahead
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-amber-500/8 border border-amber-500/25 p-5 sm:p-6 space-y-3">
                  <h3 className="text-base sm:text-lg font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                    <Flame className="h-5 w-5 shrink-0" />
                    <span>Spiritual Importance</span>
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    <li>
                      • Dedicated to Surya (the Sun God), symbolizing light,
                      vitality, and renewal
                    </li>
                    <li>
                      • Auspicious occasion for holy river dips at Triveni
                      Sangam
                    </li>
                    <li>
                      • Symbolizes the triumph of warmth, harmony, and goodwill
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* What Awaits */}
            <div className="rounded-2xl bg-card border border-border p-5 sm:p-7 space-y-4">
              <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground">
                What Awaits Visitors
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FESTIVAL_HIGHLIGHTS.map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Join Us CTA Card */}
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-500/12 via-card to-emerald-500/10 border border-amber-500/25 p-6 sm:p-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h2 className="text-xl sm:text-2xl font-bold font-playfair text-foreground">
                  Join the Celebration (15–22 January)
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Be part of our 72-year continuing legacy at Jorethang
                  Nayabazar. Explore all programs, stage locations, and travel
                  routes.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                <Link href="/events">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto rounded-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold gap-2"
                  >
                    <span>Explore Events</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/map">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-full gap-2"
                  >
                    <Compass className="h-4 w-4 text-primary" />
                    <span>Festival Map</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <DesktopDock />
      <MobileNav />
    </>
  );
}
