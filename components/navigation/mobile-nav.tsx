"use client";

import { useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  BookOpen,
  Calendar,
  Camera,
  ChevronRight,
  Compass,
  Home,
  Info,
  LayoutGrid,
  Newspaper,
  Phone,
  ShieldCheck,
  Trophy,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NavigationBlocker } from "@/components/ui/navigation-blocker";
import { VisitorContext } from "@/components/providers/visitor-provider";

const primaryTabs = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/events", icon: Calendar, label: "Events" },
  { href: "/map", icon: Compass, label: "Map" },
  { href: "/homestays", icon: BedDouble, label: "Stays" },
];

const moreItems = [
  {
    href: "/football",
    icon: Trophy,
    label: "Gold Cup '27",
    subtitle: "5–22 Jan · Football",
  },
  {
    href: "/about",
    icon: Info,
    label: "About Mela",
    subtitle: "72-Year Legacy",
  },
  {
    href: "/gallery",
    icon: Camera,
    label: "Gallery",
    subtitle: "Festival Photos",
  },
  {
    href: "/blogs",
    icon: BookOpen,
    label: "Blogs",
    subtitle: "Cultural Stories",
  },
  {
    href: "/news",
    icon: Newspaper,
    label: "News",
    subtitle: "Latest Updates",
  },
  {
    href: "/contact",
    icon: Phone,
    label: "Contact",
    subtitle: "Committee & Helpline",
  },
  {
    href: "/duty-booths",
    icon: ShieldCheck,
    label: "Mela Duty Booths",
    subtitle: "Police Sectors I–V & 24×7 Contacts",
  },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNav() {
  // Always call hooks first before any derived flags
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);
  const visitorContext = useContext(VisitorContext);
  const { isPopupVisible, hasCompletedForm } = visitorContext || {
    isPopupVisible: false,
    hasCompletedForm: true,
  };

  const shouldHide =
    pathname.startsWith("/admin") || (isPopupVisible && !hasCompletedForm);

  const isMoreRouteActive = moreItems.some((item) =>
    isRouteActive(pathname, item.href)
  );

  // Close sheet automatically on route navigation
  useEffect(() => {
    setShowMore(false);
  }, [pathname]);

  // Close sheet on Escape key
  useEffect(() => {
    if (!showMore) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMore(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showMore]);

  return (
    <>
      {/* Backdrop for More Sheet */}
      <AnimatePresence>
        {showMore && !shouldHide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-40 md:hidden"
            onClick={() => setShowMore(false)}
          />
        )}
      </AnimatePresence>

      {/* More Options Bottom Sheet */}
      <AnimatePresence>
        {showMore && !shouldHide && (
          <motion.div
            role="dialog"
            aria-label="More navigation pages"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-3 right-3 bg-white/95 dark:bg-stone-950/95 backdrop-blur-xl border border-amber-900/12 dark:border-white/12 rounded-3xl shadow-2xl z-60 md:hidden overflow-hidden"
          >
            <div className="p-4 space-y-3">
              {/* Sheet Handle & Title */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground tracking-tight">
                    Explore Festival
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    15–22 January · Jorethang Nayabazar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMore(false)}
                  aria-label="Close navigation menu"
                  className="h-9 w-9 rounded-full bg-muted/70 hover:bg-muted flex items-center justify-center text-foreground transition-colors touch-manipulation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Clean Grid + Full-Width Last Card */}
              <div className="grid grid-cols-2 gap-2.5">
                {moreItems.map((item, idx) => {
                  const Icon = item.icon;
                  const active = isRouteActive(pathname, item.href);
                  const isLastOdd =
                    idx === moreItems.length - 1 && moreItems.length % 2 === 1;

                  return (
                    <NavigationBlocker
                      key={item.href}
                      href={item.href}
                      onClick={() => setShowMore(false)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-2xl border transition-all active:scale-[0.98] touch-manipulation",
                        isLastOdd && "col-span-2",
                        active
                          ? "bg-gradient-to-r from-amber-500/15 to-orange-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200 shadow-2xs"
                          : "bg-muted/35 border-border/60 text-foreground hover:bg-muted/60"
                      )}
                    >
                      <div
                        className={cn(
                          "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                          active
                            ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xs"
                            : "bg-background border border-border/70 text-primary"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-tight truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {item.subtitle}
                        </div>
                      </div>
                      {isLastOdd && (
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                    </NavigationBlocker>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className={cn(
          "md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-stone-950/95 backdrop-blur-xl border-t border-amber-900/10 dark:border-white/10 shadow-[0_-8px_30px_-10px_rgba(0,0,0,0.12)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300",
          shouldHide ? "translate-y-full pointer-events-none" : "translate-y-0"
        )}
      >
        <div className="grid grid-cols-5 h-16 px-1">
          {primaryTabs.map((item) => {
            const Icon = item.icon;
            const isActive = isRouteActive(pathname, item.href);

            return (
              <NavigationBlocker
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 h-full rounded-xl transition-colors touch-manipulation select-none",
                  isActive
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-stone-500 dark:text-stone-400 active:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobileActiveIndicator"
                    transition={{ type: "spring", stiffness: 450, damping: 32 }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full bg-gradient-to-r from-amber-500 to-orange-600"
                  />
                )}

                <span
                  className={cn(
                    "flex items-center justify-center w-11 h-7 rounded-full transition-colors duration-200",
                    isActive
                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      : "bg-transparent"
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" />
                </span>
                <span
                  className={cn(
                    "text-[11px] leading-none tracking-tight",
                    isActive ? "font-bold" : "font-medium"
                  )}
                >
                  {item.label}
                </span>
              </NavigationBlocker>
            );
          })}

          {/* More Button */}
          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            aria-expanded={showMore}
            aria-label="More navigation options"
            className={cn(
              "relative flex flex-col items-center justify-center gap-0.5 h-full rounded-xl transition-colors touch-manipulation select-none",
              showMore || isMoreRouteActive
                ? "text-amber-700 dark:text-amber-400"
                : "text-stone-500 dark:text-stone-400 active:text-foreground"
            )}
          >
            {(showMore || isMoreRouteActive) && (
              <motion.span
                layoutId="mobileActiveIndicator"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full bg-gradient-to-r from-amber-500 to-orange-600"
              />
            )}

            <span
              className={cn(
                "relative flex items-center justify-center w-11 h-7 rounded-full transition-colors duration-200",
                showMore || isMoreRouteActive
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "bg-transparent"
              )}
            >
              <LayoutGrid className="h-[19px] w-[19px]" />
              {isMoreRouteActive && !showMore && (
                <span className="absolute top-1 right-2 h-1.5 w-1.5 rounded-full bg-orange-600" />
              )}
            </span>
            <span
              className={cn(
                "text-[11px] leading-none tracking-tight",
                showMore || isMoreRouteActive ? "font-bold" : "font-medium"
              )}
            >
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
