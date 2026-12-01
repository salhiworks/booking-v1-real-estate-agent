// Centralized image URLs so they're easy to swap later.
// Curated Unsplash photography — luxury real estate, interiors, and consultations.

export const IMAGES = {
  heroPrimary:
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  heroSecondary:
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80",
  heroTertiary:
    "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80",
  aboutAgent:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80",
  aboutInterior:
    "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80",
  bookingAccent:
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
  cta:
    "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1600&q=80",
} as const;

// Map service-name keywords to relevant images.
const SERVICE_IMAGE_MAP: Array<{ match: RegExp; url: string; alt: string }> = [
  {
    match: /buyer|buying|home buyer|first[- ]time/i,
    url: "https://images.unsplash.com/photo-1741156386380-0236c72eb6f9?auto=format&fit=crop&w=1200&q=80",
    alt: "A hand holding a set of house keys in front of an open doorway",
  },
  {
    match: /seller|selling|listing/i,
    url: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern home exterior at dusk, ready to list",
  },
  {
    match: /viewing|tour|showing|open house/i,
    url: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80",
    alt: "Agent showing a bright modern property",
  },
  {
    match: /valuation|appraisal|home value|market analysis/i,
    url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    alt: "Home valuation documents and floor plans",
  },
  {
    match: /investment|portfolio|investor|rental/i,
    url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    alt: "Investment property and skyline view",
  },
  {
    match: /virtual|online|video|remote/i,
    url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1200&q=80",
    alt: "Virtual real estate consultation workspace",
  },
  {
    match: /luxury|premium|estate/i,
    url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    alt: "Luxury home exterior at twilight",
  },
];

const DEFAULT_SERVICE_IMAGE = {
  url: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
  alt: "Modern premium home interior",
};

export function getServiceImage(name: string): { url: string; alt: string } {
  const found = SERVICE_IMAGE_MAP.find((s) => s.match.test(name || ""));
  return found ? { url: found.url, alt: found.alt } : DEFAULT_SERVICE_IMAGE;
}
