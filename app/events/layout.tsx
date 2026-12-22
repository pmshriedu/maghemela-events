import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Events & Activities - Maghey Sankranti Mela",
  description:
    "Explore all events and activities at Maghey Sankranti Mela. From cultural performances to adventure sports, spiritual ceremonies, and food festivals at Jorethang Nayabazar, Sikkim from January 15-21.",
  keywords: [
    "Maghey Sankranti events",
    "festival activities",
    "cultural performances",
    "adventure sports",
    "food festival",
    "spiritual ceremonies",
    "traditional arts",
    "river rafting",
    "paragliding",
    "Sikkim events",
  ],
  openGraph: {
    title: "Events & Activities - Maghey Sankranti Mela",
    description:
      "Discover exciting events and activities at Sikkim's grandest cultural festival. Cultural performances, adventure sports, spiritual ceremonies and more.",
    url: "/events",
    images: ["/og-events.jpg"],
  },
};

export default function EventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
