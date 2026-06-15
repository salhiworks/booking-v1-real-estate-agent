import { Home, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import type { BusinessSettings } from "../../lib/types";

interface FooterProps {
  settings: BusinessSettings | null;
  brand: string;
}

export default function Footer({ settings, brand }: FooterProps) {
  return (
    <footer className="bg-ink-950 text-ink-100 pt-20 pb-10">
      <div className="container-x">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-navy-900">
                <Home className="h-4 w-4" />
              </span>
              <div className="leading-none">
                <span className="block font-display text-xl text-white tracking-tight">
                  {brand}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-ink-400">
                  Real Estate Advisory
                </span>
              </div>
            </div>
            <p className="mt-5 text-ink-300 max-w-md leading-relaxed">
              A boutique real estate practice for buyers, sellers, and investors who want clarity,
              honest counsel, and an elevated client experience.
            </p>

            <div className="mt-8 space-y-3 text-sm">
              {settings?.business_address && (
                <p className="flex items-start gap-3 text-ink-200">
                  <MapPin className="h-4 w-4 text-sand-300 mt-0.5 shrink-0" />
                  {settings.business_address}
                </p>
              )}
              {settings?.business_phone && (
                <a
                  href={`tel:${settings.business_phone}`}
                  className="flex items-center gap-3 text-ink-200 hover:text-white"
                >
                  <Phone className="h-4 w-4 text-sand-300 shrink-0" />
                  {settings.business_phone}
                </a>
              )}
              {settings?.business_email && (
                <a
                  href={`mailto:${settings.business_email}`}
                  className="flex items-center gap-3 text-ink-200 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-sand-300 shrink-0" />
                  {settings.business_email}
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-ink-400">Explore</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href="#services" className="text-ink-200 hover:text-white">
                  Services
                </a>
              </li>
              <li>
                <a href="#about" className="text-ink-200 hover:text-white">
                  About
                </a>
              </li>
              <li>
                <a href="#approach" className="text-ink-200 hover:text-white">
                  Approach
                </a>
              </li>
              <li>
                <a href="#booking" className="text-ink-200 hover:text-white">
                  Book
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-ink-400">For clients</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <span className="text-ink-200">Buyer Consultations</span>
              </li>
              <li>
                <span className="text-ink-200">Seller Strategy</span>
              </li>
              <li>
                <span className="text-ink-200">Investment Advice</span>
              </li>
              <li>
                <span className="text-ink-200">Virtual Consultations</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-ink-400">Get in touch</h4>
            <p className="mt-4 text-sm text-ink-300">
              Prefer email? Our team typically responds the same day. For appointments, use the
              booking calendar.
            </p>
            <a href="#booking" className="mt-5 inline-flex btn-primary bg-white text-ink-950 hover:bg-sand-100">
              Book a Consultation
            </a>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-ink-800 flex flex-col sm:flex-row gap-3 items-center justify-between text-xs text-ink-400">
          <p>© {new Date().getFullYear()} {brand}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Licensed real estate advisory</span>
            <Link to="/admin" className="hover:text-white">
              Agent Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
