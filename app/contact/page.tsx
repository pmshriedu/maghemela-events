"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  Compass,
  Facebook,
  Globe,
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";

export default function ContactPage() {
  const contactInfo = [
    {
      icon: Users,
      title: "Organising Committee",
      details: ["Maghey Sankranti Mela Committee · Jorethang Nayabazar"],
      accent: "text-amber-600 dark:text-amber-400 bg-amber-500/12",
    },
    {
      icon: MapPin,
      title: "Festival Venue",
      details: [
        "Jorethang Nayabazar, Namchi District, Sikkim - 737121",
        "Sacred Confluence: River Rangeet & Rammam",
      ],
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/12",
    },
    {
      icon: Calendar,
      title: "Festival Dates & Hours",
      details: [
        "15th January – 22nd January (8 Days)",
        "Daily Events: 6:00 AM – 10:00 PM",
      ],
      accent: "text-orange-600 dark:text-orange-400 bg-orange-500/12",
    },
    {
      icon: Mail,
      title: "Email Inquiries",
      details: ["General, Media & Sponsorship:"],
      link: {
        href: "mailto:contact@magheymela.in",
        label: "contact@magheymela.in",
      },
      accent: "text-amber-600 dark:text-amber-400 bg-amber-500/12",
    },
    {
      icon: Phone,
      title: "Helpline & Assistance",
      details: ["Festival & Visitor Support Desk:"],
      link: {
        href: "tel:+916296796429",
        label: "+91 6296 796 429",
      },
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/12",
    },
    {
      icon: Globe,
      title: "Official Channels",
      details: ["www.magheymela.com"],
      socialLinks: [
        {
          icon: Facebook,
          url: "https://www.facebook.com/MagheySankratiMelaJorethangNayabazar?rdid=awOiDDMrcgpiGrg1&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1C4v6dkhVo%2F",
          label: "Facebook",
        },
        {
          icon: Instagram,
          url: "https://www.instagram.com/maghey_mela_jorethangnayabazer/?igsh=YnM1MnoxbnZpdXhi",
          label: "Instagram",
        },
        {
          icon: Youtube,
          url: "https://www.youtube.com/@magheymelajorethang",
          label: "YouTube",
        },
      ],
      accent: "text-orange-600 dark:text-orange-400 bg-orange-500/12",
    },
  ];

  const accommodationTypes = [
    { type: "Hotels & Lodges", description: "Town stays across Jorethang" },
    {
      type: "Heritage Homestays",
      description: "Experience authentic Sikkimese hospitality",
    },
    { type: "Cottages & Retreats", description: "Scenic hill & valley properties" },
    { type: "Group & Family Rooms", description: "Accommodations for touring parties" },
    { type: "Riverside Zones", description: "Convenient access to Triveni ghats" },
    { type: "Advance Booking Desk", description: "Helpline support for festival week" },
  ];

  const leadership = [
    {
      title: "Patron",
      name: "Hon'ble Chief Minister of Sikkim",
      designation: "Shri Prem Singh Tamang (Golay)",
      department: "Government of Sikkim",
    },
  ];

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16">
        {/* Hero Header */}
        <section className="relative pt-10 pb-8 sm:py-16 px-4 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-emerald-500/10 border-b border-border/60">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="text-center max-w-3xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-card/90 border border-border text-xs font-semibold text-primary mb-4">
                <Phone className="h-3.5 w-3.5" />
                <span>Helpline &amp; Committee Support</span>
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4 font-playfair tracking-tight">
                Contact &amp; Information
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                Reach out to the Maghey Sankranti Mela Celebration Committee for
                visitor inquiries, press accreditation, stay assistance, or
                festival partnerships.
              </p>

              <div className="flex flex-wrap justify-center gap-2.5">
                <a
                  href="tel:+916296796429"
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call +91 6296 796 429</span>
                </a>
                <a
                  href="mailto:contact@magheymela.in"
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-card border border-border text-foreground text-xs sm:text-sm font-semibold hover:bg-muted transition-colors"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  <span>contact@magheymela.in</span>
                </a>
                <Link
                  href="/duty-booths"
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Mela Duty Booths &amp; Police Help</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Contact Information Cards */}
        <section className="py-10 sm:py-14 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.06 * index }}
                  className="p-5 sm:p-6 rounded-2xl bg-card border border-border/80 hover:border-amber-500/35 hover:shadow-lg transition-all duration-300 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-3.5">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${info.accent}`}
                      >
                        <info.icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-lg font-bold font-playfair text-foreground">
                        {info.title}
                      </h2>
                    </div>

                    <div className="space-y-1.5">
                      {info.details.map((detail, detailIndex) => (
                        <p
                          key={detailIndex}
                          className="text-muted-foreground text-xs sm:text-sm leading-relaxed"
                        >
                          {detail}
                        </p>
                      ))}

                      {info.link && (
                        <a
                          href={info.link.href}
                          className="inline-block pt-1 text-sm sm:text-base font-bold text-primary hover:underline break-all"
                        >
                          {info.link.label}
                        </a>
                      )}
                    </div>
                  </div>

                  {info.socialLinks && (
                    <div className="flex gap-2.5 pt-3 border-t border-border/60">
                      {info.socialLinks.map((social) => (
                        <a
                          key={social.label}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.label}
                          className="w-10 h-10 bg-muted/60 rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all"
                        >
                          <social.icon className="h-4 w-4" />
                        </a>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Location & Map Section */}
        <section className="py-6 sm:py-10 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold mb-3">
                <MapPin className="h-3.5 w-3.5" />
                <span>Getting Here</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold font-playfair text-foreground">
                Location &amp; Directions
              </h2>
            </div>

            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-md">
              <div className="p-5 sm:p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground">
                    Nayabazar Jorethang Nagar Panchayat (NJNP)
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Namchi District, Sikkim - PIN 737121 · Sacred Confluence:
                    Rangeet &amp; Rammam Rivers
                  </p>
                </div>
                <Link href="/map">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full gap-1.5 min-h-[40px]"
                  >
                    <Compass className="h-4 w-4 text-primary" />
                    <span>Interactive Grounds Map</span>
                  </Button>
                </Link>
              </div>

              <div className="aspect-video w-full bg-muted">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.123!2d88.359!3d27.1668!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39e69d003dd02547%3A0xa128e39d612cef01!2zSm9yZXRoYW5nIHJvYWQ!5e0!3m2!1sen!2sin!4v1703123456789!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Nayabazar Jorethang Location Map"
                />
              </div>

              <div className="p-4 sm:p-6 bg-muted/25 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <span>Open turn-by-turn directions in Google Maps</span>
                </div>
                <a
                  href="https://www.google.com/maps/search/Nayabazar+Jorethang+Nagar+Panchayat+NJNP+Namchi+Sikkim+737121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-primary text-primary-foreground rounded-full hover:opacity-95 transition-opacity text-xs sm:text-sm font-semibold min-h-[42px]"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Patronage & Leadership */}
        <section className="py-8 sm:py-12 px-4">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold mb-3">
                <Building2 className="h-3.5 w-3.5" />
                <span>State Patronage</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold font-playfair text-foreground">
                Patronage &amp; Leadership
              </h2>
            </div>

            {leadership.map((leader) => (
              <div
                key={leader.name}
                className="text-center p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-amber-500/8 via-card to-orange-500/8 border border-amber-500/25 shadow-xs"
              >
                <span className="inline-block px-3.5 py-1 rounded-full bg-primary/12 text-primary font-semibold text-xs mb-3">
                  {leader.title}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-playfair text-foreground mb-1">
                  {leader.name}
                </h3>
                <p className="text-base sm:text-lg text-muted-foreground mb-1">
                  {leader.designation}
                </p>
                <p className="text-sm font-semibold text-primary">
                  {leader.department}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Accommodation Overview */}
        <section className="py-8 sm:py-12 px-4">
          <div className="container mx-auto max-w-6xl space-y-8">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3">
                <BedDouble className="h-3.5 w-3.5" />
                <span>Stays Around Jorethang</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold font-playfair text-foreground">
                Accommodation &amp; Hospitality
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {accommodationTypes.map((accommodation) => (
                <div
                  key={accommodation.type}
                  className="p-5 rounded-2xl bg-card border border-border/80 hover:border-primary/35 hover:shadow-md transition-all"
                >
                  <h3 className="text-base font-bold text-foreground mb-1">
                    {accommodation.type}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {accommodation.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="text-center space-y-4">
              <Link href="/homestays">
                <Button
                  size="lg"
                  className="rounded-full px-7 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold gap-2"
                >
                  <span>Browse All Hotels &amp; Homestays</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* General & Media Inquiries */}
        <section className="py-6 sm:py-10 px-4">
          <div className="container mx-auto max-w-4xl">
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-amber-500/8 via-card to-emerald-500/8 border border-border shadow-xs space-y-6">
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h2 className="text-xl sm:text-3xl font-bold font-playfair text-foreground">
                  Quick Inquiry Desk
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div className="space-y-2">
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    General Inquiries
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground">
                    <li>• Festival schedules &amp; stage timings</li>
                    <li>• Vendor &amp; artisan stall registration</li>
                    <li>• Volunteer opportunities</li>
                    <li>• Local transport &amp; parking guidance</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    Media &amp; Partnerships
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground">
                    <li>• Press accreditation &amp; stage passes</li>
                    <li>• Event sponsorship opportunities</li>
                    <li>• Cultural troupe &amp; showcase participation</li>
                    <li>• Tourism collaborations</li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-border/70 text-center space-y-1.5">
                <p className="text-sm sm:text-base font-bold text-primary">
                  Jorethang Maghey Sankranti Mela
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground italic max-w-2xl mx-auto">
                  &ldquo;Like the confluence of the Rangeet and Rammam rivers,
                  Maghey Mela unites spirituality, culture, commerce, and people
                  into one vibrant stream.&rdquo;
                </p>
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
