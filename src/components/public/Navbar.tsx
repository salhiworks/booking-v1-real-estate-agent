import { useEffect, useState } from "react";
import { Menu, X, Home } from "lucide-react";
import { Link } from "react-router-dom";

interface NavbarProps {
  brand: string;
}

const links = [
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#approach", label: "Approach" },
  { href: "#booking", label: "Book" },
];

export default function Navbar({ brand }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/85 backdrop-blur-xl border-b border-ink-100 shadow-soft"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 group">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white shadow-elevated">
            <Home className="h-4 w-4" />
            <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-sand-300 ring-2 ring-white" />
          </span>
          <div className="leading-none">
            <span className="block font-display text-lg text-ink-950 tracking-tight">
              {brand}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-ink-500">
              Real Estate Advisory
            </span>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="px-4 py-2 text-sm font-medium text-ink-700 rounded-full hover:bg-ink-100 transition"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/admin" className="btn-ghost text-ink-600">
            Agent Login
          </Link>
          <a href="#booking" className="btn-primary">
            Book Consultation
          </a>
        </div>

        <button
          aria-label="Toggle menu"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-soft ring-1 ring-ink-100"
          onClick={() => setOpen((s) => !s)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-ink-100 bg-white/95 backdrop-blur-xl">
          <div className="container-x py-4 flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="px-3 py-3 rounded-xl text-ink-800 hover:bg-ink-50"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2">
              <Link to="/admin" className="btn-secondary flex-1">
                Agent Login
              </Link>
              <a
                href="#booking"
                onClick={() => setOpen(false)}
                className="btn-primary flex-1"
              >
                Book
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
