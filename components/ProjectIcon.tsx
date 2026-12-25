// Line icons for project cards, one per kind of project (24px, stroke-based).

export type IconName = "forecast" | "stream" | "dashboard" | "species" | "chip" | "bird" | "game";

const paths: Record<IconName, React.ReactNode> = {
  // Warehouse cylinder with a rising forecast line
  forecast: (
    <>
      <ellipse cx="8" cy="6" rx="5" ry="2" />
      <path d="M3 6v10c0 1.1 2.2 2 5 2" />
      <path d="M13 6v4" />
      <path d="M3 11c0 1.1 2.2 2 5 2" />
      <path d="M11 20l3.5-4 2.5 2 4-5" />
      <path d="M18 13h3v3" />
    </>
  ),
  // Server log lines flowing into a shield
  stream: (
    <>
      <path d="M2 6h7M2 10h5M2 14h7M2 18h5" />
      <path d="M16 4l6 2.2v5c0 4-2.6 6.8-6 8.8-3.4-2-6-4.8-6-8.8v-5z" />
      <path d="M13.5 11.5l2 2 3.5-3.5" />
    </>
  ),
  // Dashboard: KPI tile, bars and donut
  dashboard: (
    <>
      <rect x="2" y="3" width="20" height="18" />
      <path d="M2 8h20" />
      <path d="M6 18v-4M9.5 18v-6M13 18v-3" />
      <circle cx="18" cy="14.5" r="2.5" />
    </>
  ),
  // Map pin with a leaf inside
  species: (
    <>
      <path d="M12 22s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z" />
      <path d="M9 12.5c0-3 2-4.5 6-4.5 0 4-1.5 6-4.5 6-.8 0-1.5-.5-1.5-1.5z" />
      <path d="M9 14l3-3" />
    </>
  ),
  // Processor chip
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" />
      <rect x="9.5" y="9.5" width="5" height="5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  // Hummingbird with its beak reaching a flower
  bird: (
    <>
      <circle cx="9" cy="8" r="2" />
      <path d="M11 8.8L17.5 12" />
      <path d="M8 10c-2 2-3 5-5 8 3-1 6-3 7-6.5" />
      <path d="M7.5 10.5L4 5l5.5 3" />
      <circle cx="19.5" cy="15" r="2" />
      <path d="M19.5 17v5" />
    </>
  ),
  // Board of captured cells
  game: (
    <>
      <rect x="3" y="3" width="18" height="18" />
      <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
      <rect x="3" y="15" width="6" height="6" fill="currentColor" />
      <rect x="15" y="3" width="6" height="6" fill="currentColor" />
    </>
  ),
};

export default function ProjectIcon({ name, size = 26 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
