import type { Metadata } from "next";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { Footer } from "@/components/home/footer";
import { MelaDutyDirectory } from "@/components/duty/mela-duty-directory";

export const metadata: Metadata = {
  title: "Mela Duty Booths & Police Deployment",
  description:
    "24x7 sector officers, 12 police duty booths, Female QRT, highway patrolling teams, and Thana control contacts for Maghey Sankranti Mela at Jorethang Nayabazar.",
  openGraph: {
    title: "Mela Duty Booths & Police Deployment | Maghey Sankranti Mela",
    description:
      "Find sector officers, duty booths 01–12, shift schedules, and direct contact numbers across Jorethang Nayabazar during Maghey Sankranti Mela.",
    url: "/duty-booths",
  },
};

export default function DutyBoothsPage() {
  return (
    <>
      <MelaDutyDirectory />
      <Footer />
      <DesktopDock />
      <MobileNav />
    </>
  );
}
