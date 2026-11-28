import { CheckCircle2, Award, MapPinned, HandshakeIcon } from "lucide-react";
import { IMAGES } from "../../data/serviceImages";

const trust = [
  {
    title: "Licensed local agents",
    body: "A small, senior team who works directly with you — no junior hand-offs.",
  },
  {
    title: "Buyer & seller strategy",
    body: "Clear plans for offers, pricing, listing prep, negotiations, and timing.",
  },
  {
    title: "Real market context",
    body: "Comparable sales, neighborhood data, and a sober read on what's realistic.",
  },
  {
    title: "Calm, transparent process",
    body: "Honest communication from the first consultation through closing.",
  },
];

const stats = [
  { label: "Years in market", value: "18" },
  { label: "Closed transactions", value: "640+" },
  { label: "Client referrals", value: "72%" },
  { label: "Neighborhoods covered", value: "26" },
];

export default function About() {
  return (
    <section id="about" className="py-24 lg:py-32 bg-stone-grad relative">
      <div className="container-x">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          {/* Image cluster */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="relative">
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-elevated ring-1 ring-ink-100">
                <img
                  src={IMAGES.aboutAgent}
                  alt="Real estate agent in a bright, modern office"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-ink-950/30 via-transparent to-transparent" />
              </div>

              <div className="absolute -right-4 -bottom-6 w-2/3 aspect-[4/3] rounded-3xl overflow-hidden shadow-elevated ring-1 ring-ink-100 hidden md:block">
                <img
                  src={IMAGES.aboutInterior}
                  alt="Elegant home interior with natural light"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="hidden md:flex items-center gap-3 absolute -left-6 top-10 card px-4 py-3 w-56">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sand-100">
                  <Award className="h-4 w-4 text-sand-700" />
                </span>
                <div>
                  <p className="text-xs text-ink-500">Top 1% in region</p>
                  <p className="text-sm font-medium text-ink-900">2023 & 2024</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <span className="eyebrow">About the Practice</span>
            <h2 className="h-display mt-3 text-4xl sm:text-5xl">
              A boutique real estate advisory — built around clarity, not pressure.
            </h2>
            <p className="mt-5 text-lg text-ink-600 leading-relaxed">
              We work with a limited number of clients each season so every consultation gets full
              attention. Whether you're touring your first home or strategizing a sale, you'll get
              honest market context and a clear path forward.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {trust.map((t) => (
                <div
                  key={t.title}
                  className="rounded-2xl bg-white p-5 ring-1 ring-ink-100 shadow-soft"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-navy-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-ink-900">{t.title}</p>
                      <p className="text-sm text-ink-600 mt-1">{t.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-ink-200 pt-8">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-display text-2xl sm:text-3xl text-ink-950">
                    {s.value}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-ink-500 mt-1">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Approach band */}
        <div id="approach" className="mt-24 lg:mt-32 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <HandshakeIcon className="h-5 w-5" />,
              step: "01",
              title: "Discovery consultation",
              body: "We listen first — your timeline, budget, goals, and constraints shape everything else.",
            },
            {
              icon: <MapPinned className="h-5 w-5" />,
              step: "02",
              title: "Market strategy",
              body: "A tailored plan: neighborhoods, listing strategy, comparable sales, and timing.",
            },
            {
              icon: <Award className="h-5 w-5" />,
              step: "03",
              title: "Guided through closing",
              body: "Negotiation, inspections, financing partners, and a calm hand to the keys.",
            },
          ].map((b) => (
            <div
              key={b.step}
              className="card p-7 lift"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white">
                  {b.icon}
                </span>
                <span className="text-sm font-display text-sand-500">{b.step}</span>
              </div>
              <h3 className="font-display text-xl mt-5">{b.title}</h3>
              <p className="text-ink-600 mt-2 text-[15px] leading-relaxed">{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
