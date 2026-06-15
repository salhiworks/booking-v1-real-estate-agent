import { ArrowRight, Sparkles, MapPin, Star } from "lucide-react";
import { IMAGES } from "../../data/serviceImages";

interface HeroProps {
  city?: string;
}

export default function Hero({ city = "Bayside & Hillcrest" }: HeroProps) {
  return (
    <section id="top" className="relative pt-28 lg:pt-36 pb-20 lg:pb-28 overflow-hidden">
      {/* Layered backdrop */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-sand-50 via-white to-sand-50" />
      <div className="absolute inset-0 -z-10 bg-hero-grain" />
      <div className="absolute -top-24 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-navy-100 blur-3xl opacity-60" />
      <div className="absolute -bottom-24 left-0 -z-10 h-[420px] w-[420px] rounded-full bg-sand-200 blur-3xl opacity-60" />

      <div className="container-x">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Copy */}
          <div className="lg:col-span-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white pl-1 pr-4 py-1 ring-1 ring-ink-100 shadow-soft">
              <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-3 py-1 text-[11px] font-medium text-white uppercase tracking-wider">
                <Sparkles className="h-3 w-3" /> Now booking
              </span>
              <span className="text-xs text-ink-600 flex items-center gap-1">
                <MapPin className="h-3 w-3 text-sand-500" />
                {city}
              </span>
            </div>

            <h1 className="h-display mt-6 text-[44px] sm:text-6xl lg:text-7xl leading-[1.02]">
              Find a home that <br />
              feels like the right{" "}
              <span className="relative inline-block">
                <span className="italic font-light text-navy-900">decision</span>
                <span className="absolute -bottom-1 left-0 right-0 h-2 bg-sand-200/80 -z-10 rounded-full" />
              </span>
              .
            </h1>

            <p className="mt-6 text-lg text-ink-600 max-w-xl leading-relaxed">
              A premium real estate advisory for buyers, sellers, and investors. Schedule a private
              consultation with a licensed agent and move forward with clarity, market context, and
              calm.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#booking" className="btn-primary group">
                Book a Consultation
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a href="#services" className="btn-secondary">
                Explore Services
              </a>
            </div>

            <div className="mt-10 flex items-center gap-6">
              <div className="flex -space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80"
                  alt=""
                  className="h-9 w-9 rounded-full ring-2 ring-white object-cover"
                />
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                  alt=""
                  className="h-9 w-9 rounded-full ring-2 ring-white object-cover"
                />
                <img
                  src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80"
                  alt=""
                  className="h-9 w-9 rounded-full ring-2 ring-white object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1 text-sand-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-ink-600 mt-0.5">
                  Trusted by 320+ clients across the region
                </p>
              </div>
            </div>
          </div>

          {/* Visual */}
          <div className="lg:col-span-6 relative">
            <div className="relative grid grid-cols-6 grid-rows-6 gap-3 h-[520px]">
              <div className="col-span-4 row-span-6 relative overflow-hidden rounded-3xl shadow-elevated ring-1 ring-ink-100">
                <img
                  src={IMAGES.heroPrimary}
                  alt="Bright modern home interior"
                  className="absolute inset-0 h-full w-full object-cover scale-105 hover:scale-110 transition-transform duration-[1500ms]"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-ink-950/40 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div className="rounded-2xl bg-white/95 backdrop-blur px-4 py-3 shadow-card">
                    <p className="text-[11px] uppercase tracking-wider text-ink-500">
                      Featured Listing
                    </p>
                    <p className="font-display text-lg text-ink-950 leading-tight">
                      The Linden Estate
                    </p>
                    <p className="text-xs text-ink-600">4 BR · 3.5 BA · Hillcrest</p>
                  </div>
                </div>
              </div>

              <div className="col-span-2 row-span-3 relative overflow-hidden rounded-3xl shadow-card ring-1 ring-ink-100">
                <img
                  src={IMAGES.heroSecondary}
                  alt="Elegant living room"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="eager"
                />
              </div>

              <div className="col-span-2 row-span-3 relative overflow-hidden rounded-3xl shadow-card ring-1 ring-ink-100">
                <img
                  src={IMAGES.heroTertiary}
                  alt="Property keys on a clean desk"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-ink-950/40" />
              </div>
            </div>

            {/* Floating stat card */}
            <div className="hidden md:block absolute -left-8 bottom-6 card p-4 w-56 animate-fade-up">
              <p className="text-[11px] uppercase tracking-wider text-ink-500">
                Average response
              </p>
              <p className="font-display text-2xl text-ink-950 mt-0.5">
                Under 2 hours
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald2-500" />
                <p className="text-xs text-ink-600">Accepting new clients</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
