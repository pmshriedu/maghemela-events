import {
  Calendar,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const quickLinks = [
  { href: "/about", label: "About Us" },
  { href: "/events", label: "Events" },
  { href: "/football", label: "Gold Cup '27" },
  { href: "/map", label: "Festival Map" },
  { href: "/homestays", label: "Homestays" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/blogs", label: "Blog" },
  { href: "/police", label: "Police Plan" },
  { href: "/duty-booths", label: "Duty Booths" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-[#3b1c0a] via-[#4a220c] to-[#230f05] text-amber-50 pb-24 md:pb-12">
      {/* Subtle Top Ceremonial Border */}
      <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500" />

      {/* Ambient Warm Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"
      />

      <div className="container relative mx-auto px-4 pt-10 sm:pt-14 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-8 sm:pb-10">
          {/* Brand & Heritage Overview */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="relative h-12 w-12 rounded-full bg-white/10 border border-amber-300/35 p-1.5 shadow-md shrink-0">
                <Image
                  src="/assets/logo.png"
                  alt="Maghey Sankranti Mela Logo"
                  width={48}
                  height={48}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-playfair text-white leading-tight">
                  Maghey Sankranti Mela
                </h3>
                <p className="text-xs font-medium text-amber-300/90">
                  72 Years of Cultural Heritage · Since 1955
                </p>
              </div>
            </div>

            <p className="text-sm text-amber-100/80 leading-relaxed max-w-md">
              Celebrating 72 Years of Heritage, Culture &amp; Community at the
              sacred confluence of Rangeet &amp; Rammam rivers.
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-xs font-semibold">
                <Calendar className="h-3.5 w-3.5 text-amber-300" />
                <span>15–22 January</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-100 text-xs font-medium">
                <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                <span>Jorethang Nayabazar, Sikkim</span>
              </span>
            </div>
          </div>

          {/* Balanced 2-Column Quick Links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-4">
              Explore Festival
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-amber-100/85">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-0.5 hover:text-amber-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Committee Contact Card & Socials */}
          <div className="md:col-span-4">
            <div className="rounded-2xl bg-white/6 border border-white/12 p-4 sm:p-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
                  Committee &amp; Helpline
                </h4>
                <ul className="space-y-2.5 text-sm text-amber-100/90">
                  <li>
                    <a
                      href="mailto:contact@magheymela.in"
                      className="flex items-center gap-2.5 hover:text-amber-300 transition-colors break-all"
                    >
                      <Mail className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>contact@magheymela.in</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="tel:+916296796429"
                      className="flex items-center gap-2.5 hover:text-amber-300 transition-colors"
                    >
                      <Phone className="h-4 w-4 text-emerald-300 shrink-0" />
                      <span>+91 6296 796 429</span>
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5 text-amber-100/80">
                    <MapPin className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>Nayabazar, Jorethang, Sikkim</span>
                  </li>
                </ul>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-amber-200/80">
                  Follow Us
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://www.facebook.com/MagheySankratiMelaJorethangNayabazar?rdid=awOiDDMrcgpiGrg1&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1C4v6dkhVo%2F"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 bg-white/10 border border-white/15 rounded-full flex items-center justify-center hover:bg-amber-400 hover:border-amber-300 hover:text-stone-950 transition-all"
                  >
                    <Facebook className="h-4 w-4" />
                  </a>
                  <a
                    href="https://www.instagram.com/maghey_mela_jorethangnayabazer/?igsh=YnM1MnoxbnZpdXhi"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 bg-white/10 border border-white/15 rounded-full flex items-center justify-center hover:bg-amber-400 hover:border-amber-300 hover:text-stone-950 transition-all"
                  >
                    <Instagram className="h-4 w-4" />
                  </a>
                  <a
                    href="https://www.youtube.com/@magheymelajorethang"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-9 h-9 bg-white/10 border border-white/15 rounded-full flex items-center justify-center hover:bg-amber-400 hover:border-amber-300 hover:text-stone-950 transition-all"
                  >
                    <Youtube className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Credit Bar */}
        <div className="border-t border-white/12 pt-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-amber-100/75 text-center sm:text-left">
          <p>© 2027 Maghey Sankranti Mela. All rights reserved.</p>
          <p className="font-medium">
            Photo Credit:{" "}
            <a
              href="mailto:stwangdi@gmail.com"
              className="text-amber-200 hover:text-amber-300 transition-colors underline decoration-1 underline-offset-2"
            >
              stwangdi@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
