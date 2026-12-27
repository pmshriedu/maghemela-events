"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { signOut } from "next-auth/react";
import {
  BedDouble,
  BookOpen,
  Home,
  Newspaper,
  LogOut,
  Users,
  Menu,
  X,
  Smartphone,
  Trophy,
  UserCheck,
} from "lucide-react";

const navItems: Array<{
  title: string;
  href: string;
  icon: typeof Home;
  disabled?: boolean;
}> = [
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: Home,
  },
  // Hidden / Commented: Sarvam Voice & AI Admin
  // {
  //   title: "Voice & AI Admin",
  //   href: "/admin/app-admin",
  //   icon: Smartphone,
  // },
  {
    title: "Blogs",
    href: "/admin/blogs",
    icon: BookOpen,
  },
  {
    title: "Stays & Hotels",
    href: "/admin/stays",
    icon: BedDouble,
  },
  {
    title: "Gold Cup '27",
    href: "/admin/football",
    icon: Trophy,
  },
  {
    title: "News",
    href: "/admin/news",
    icon: Newspaper,
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: Users,
  },
];

function SidebarContent({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="mb-8 p-4">
        <h2 className="text-2xl font-bold">Heritage CMS</h2>
        <p className="text-sm text-muted-foreground">Admin Portal</p>
      </div>

      <nav className="flex-1 space-y-2 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = !item.disabled && pathname === item.href;

          if (item.disabled) {
            return (
              <Button
                key={item.href}
                variant="ghost"
                disabled
                aria-disabled="true"
                className="w-full justify-between text-gray-400 opacity-60 cursor-not-allowed"
              >
                <span className="flex items-center">
                  <Icon className="mr-2 h-4 w-4 text-gray-400" />
                  {item.title}
                </span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-gray-200 text-gray-600">
                  Disabled
                </span>
              </Button>
            );
          }

          return (
            <Link key={item.href} href={item.href} onClick={onLinkClick}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start transition-colors font-medium",
                  isActive
                    ? "bg-amber-600 text-white hover:bg-amber-700 hover:text-white shadow-sm"
                    : "text-gray-700 hover:bg-amber-100 hover:text-amber-950"
                )}
              >
                <Icon className={cn("mr-2 h-4 w-4", isActive ? "text-white" : "text-amber-700")} />
                {item.title}
              </Button>
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <Button
          variant="outline"
          className="w-full justify-start bg-transparent"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export function AdminNav() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="bg-background/95 backdrop-blur"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <SidebarContent onLinkClick={() => setSidebarOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <div className="fixed left-0 top-0 h-screen w-64 border-r hidden md:flex">
        <SidebarContent />
      </div>
    </>
  );
}
