"use client";

import { useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BedDouble,
  BookOpen,
  Calendar,
  Camera,
  Compass,
  Home,
  Info,
  Newspaper,
  Phone,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NavigationBlocker } from "@/components/ui/navigation-blocker";
import { VisitorContext } from "@/components/providers/visitor-provider";

interface NavItem {
  href: string;
  icon: typeof Home;
  label: string;
  group: "primary" | "explore";
}

const navItems: NavItem[] = [
  { href: "/", icon: Home, label: "Home", group: "primary" },
  { href: "/events", icon: Calendar, label: "Events", group: "primary" },
  { href: "/football", icon: Trophy, label: "Gold Cup", group: "explore" },
  { href: "/map", icon: Compass, label: "Map", group: "primary" },
  { href: "/homestays", icon: BedDouble, label: "Stays", group: "primary" },
  { href: "/about", icon: Info, label: "About", group: "explore" },
  { href: "/gallery", icon: Camera, label: "Gallery", group: "explore" },
  { href: "/blogs", icon: BookOpen, label: "Blog", group: "explore" },
  { href: "/news", icon: Newspaper, label: "News", group: "explore" },
  { href: "/police", icon: ShieldCheck, label: "Police & Booths", group: "explore" },
  { href: "/contact", icon: Phone, label: "Contact", group: "explore" },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopDock() {
  // Always call hooks first before any derived flags
  const pathname = usePathname();
  const [isNearBottom, setIsNearBottom] = useState(false);
  const visitorContext = useContext(VisitorContext);
  const { isPopupVisible, hasCompletedForm } = visitorContext || {
    isPopupVisible: false,
    hasCompletedForm: true,
  };

  const shouldHide =
    pathname.startsWith("/admin") || (isPopupVisible && !hasCompletedForm);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;
      const bottomThreshold = 200;
      const isScrollable = scrollHeight > clientHeight + 120;
      setIsNearBottom(
        isScrollable && scrollHeight - scrollTop - clientHeight < bottomThreshold
      );
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const primaryItems = navItems.filter((item) => item.group === "primary");
  const exploreItems = navItems.filter((item) => item.group === "explore");

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = isRouteActive(pathname, item.href);

    return (
      <NavigationBlocker
        key={item.href}
        href={item.href}
        aria-label={item.label}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "relative group flex items-center gap-1.5 xl:gap-2 px-3 py-2 lg:px-2.5 xl:px-3.5 rounded-full text-xs font-semibold transition-colors duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
          isActive
            ? "text-white"
            : "text-stone-600 dark:text-stone-300 hover:text-amber-900 dark:hover:text-amber-200"
        )}
      >
        {isActive && (
          <motion.span
            layoutId="desktopDockActivePill"
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 shadow-md shadow-orange-600/25"
          />
        )}

        {!isActive && (
          <span className="absolute inset-0 rounded-full bg-amber-500/0 group-hover:bg-amber-500/10 transition-colors duration-200" />
        )}

        <Icon
          className={cn(
            "relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
            isActive ? "text-white" : "text-stone-600 dark:text-stone-300 group-hover:text-amber-700 dark:group-hover:text-amber-300"
          )}
        />

        {/* Labels shown cleanly on lg+ screens, and compact tooltip on md tablets */}
        <span className="relative z-10 hidden lg:inline whitespace-nowrap">
          {item.label}
        </span>

        {/* Tooltip for md viewports where labels are collapsed */}
        <span className="lg:hidden pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-150 absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-stone-900 text-white text-[11px] font-medium whitespace-nowrap shadow-lg border border-white/10">
          {item.label}
        </span>
      </NavigationBlocker>
    );
  };

  return (
    <motion.nav
      aria-label="Primary desktop navigation"
      initial={{ y: 80, opacity: 0 }}
      animate={{
        y: isNearBottom || shouldHide ? 96 : 0,
        opacity: isNearBottom || shouldHide ? 0 : 1,
      }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        "hidden md:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
        (isNearBottom || shouldHide) && "pointer-events-none"
      )}
    >
      <div className="max-w-[calc(100vw-1.5rem)] flex items-center gap-1 p-1.5 rounded-full bg-white/90 dark:bg-stone-950/90 backdrop-blur-xl border border-amber-900/12 dark:border-white/12 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.22)] ring-1 ring-black/5 dark:ring-white/5">
        <div className="flex items-center gap-0.5">
          {primaryItems.map(renderNavItem)}
        </div>

        <div
          aria-hidden="true"
          className="h-5 w-px bg-stone-200 dark:bg-stone-800 mx-1 shrink-0"
        />

        <div className="flex items-center gap-0.5">
          {exploreItems.map(renderNavItem)}
        </div>
      </div>
    </motion.nav>
  );
}
