import type { Metadata } from "next";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { Footer } from "@/components/home/footer";
import { PoliceBriefingPortal } from "@/components/police/police-briefing-portal";

export const metadata: Metadata = {
  title: "Police Preparedness, Deployment & Action Plan 2027",
  description:
    "Sikkim Police Preparedness, Deployment & Action Plan for Jorethang Maghey Sankranti Mela 2027: 329 personnel across 5 sectors, 12 assistance booths, 16 traffic points, deployment map, and emergency coordination.",
  openGraph: {
    title: "Police Preparedness & Action Plan 2027 | Maghey Sankranti Mela",
    description:
      "Searchable 9-subject police briefing, interactive deployment map, and 24x7 duty booth directory for Maghey Sankranti Mela 2027.",
    url: "/police",
    images: ["/deploymentmap.webp"],
  },
};

export default function PolicePage() {
  return (
    <>
      <PoliceBriefingPortal />
      <Footer />
      <DesktopDock />
      <MobileNav />
    </>
  );
}
