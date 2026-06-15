import { ArrowUpRight, Clock, Key } from "lucide-react";
import type { Service } from "../../lib/types";
import { formatCurrency, formatDuration } from "../../lib/availability";
import { getServiceImage } from "../../data/serviceImages";

interface ServicesProps {
  services: Service[];
  loading: boolean;
}

export default function Services({ services, loading }: ServicesProps) {
  const active = services.filter((s) => s.is_active);

  return (
    <section id="services" className="py-24 lg:py-32 relative">
      <div className="container-x">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="eyebrow">Real Estate Services</span>
            <h2 className="h-display mt-3 text-4xl sm:text-5xl">
              Consultations crafted for every chapter of your move.
            </h2>
          </div>
          <p className="text-ink-600 max-w-md lg:text-right">
            From first-time buyers to seasoned investors, each appointment is structured around your
            goals, timeline, and the realities of the local market.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-[420px] rounded-3xl bg-ink-100/60 animate-pulse"
              />
            ))}
          </div>
        ) : active.length === 0 ? (
          <EmptyServices />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {active.map((service, idx) => {
              const img = getServiceImage(service.name);
              return (
                <article
                  key={service.id}
                  className="group card overflow-hidden lift flex flex-col"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={img.url}
                      alt={img.alt}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/65 via-ink-950/10 to-transparent" />
                    <div className="absolute top-4 left-4 chip bg-white/95 backdrop-blur text-ink-800">
                      <Key className="h-3 w-3" />
                      {service.name.split(" ")[0]}
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/80">
                          Service
                        </p>
                        <h3 className="font-display text-2xl text-white leading-tight">
                          {service.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col gap-5 flex-1">
                    <p className="text-ink-600 leading-relaxed text-[15px] flex-1">
                      {service.description ||
                        "A focused consultation tailored to your real estate goals."}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-ink-100">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="inline-flex items-center gap-1.5 text-ink-700">
                          <Clock className="h-4 w-4 text-ink-400" />
                          {formatDuration(service.duration_minutes)}
                        </span>
                        <span className="font-display text-lg text-ink-950">
                          {formatCurrency(service.price)}
                        </span>
                      </div>
                      <a
                        href="#booking"
                        onClick={() => {
                          const ev = new CustomEvent("preselect-service", {
                            detail: service.id,
                          });
                          window.dispatchEvent(ev);
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-white shadow-soft group-hover:bg-navy-800 transition"
                        aria-label={`Book ${service.name}`}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function EmptyServices() {
  return (
    <div className="card p-12 text-center">
      <h3 className="font-display text-2xl">Services arriving soon</h3>
      <p className="text-ink-600 mt-2 max-w-md mx-auto">
        Our consultations are being prepared. Please check back shortly, or send a message and we'll
        be in touch.
      </p>
    </div>
  );
}
