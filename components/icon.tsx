// Drawn for this site on a 16-unit grid.
const ICONS = {
  about: (
    <>
      <path className="fill-paper stroke-ink" d="M1.5 2.5h13v11h-13z" />
      <path className="fill-accent" d="M3 5h4v4H3z" />
      <path className="stroke-ink" d="M9 6h4M9 8.5h4M3 11.5h10" />
    </>
  ),
  pulls: (
    <>
      <path className="fill-paper stroke-ink" d="M1.5 1.5h13v13h-13z" />
      <path className="fill-none stroke-ink" strokeWidth="1.5" d="M5 5v6M5 6c0 3 2.5 4.5 6 5" />
      <path className="fill-accent" d="M3.5 3h3v3h-3zM3.5 10h3v3h-3zM9.5 9.5h3v3h-3z" />
    </>
  ),
  projects: (
    <>
      <path className="fill-folder stroke-ink" d="M1.5 3.5h5l1.5 2h6.5v8h-13z" />
      <path className="stroke-light" d="M2.5 7h11" />
    </>
  ),
  experience: (
    <>
      <path className="fill-paper stroke-ink" d="M3 1.5h7l3.5 3.5v9.5H3z" />
      <path className="fill-none stroke-ink" d="M10 1.5V5h3.5M5 7.5h6M5 9.5h6M5 11.5h4" />
    </>
  ),
  skills: (
    <>
      <path className="fill-paper stroke-ink" d="M1.5 2.5h13v11h-13z" />
      <path className="stroke-ink" d="M3 5.5h10M3 8.5h10M3 11h10" />
      <path className="fill-accent" d="M9 3.5h2v4H9zM5 6.5h2v4H5zM10 9h2v4h-2z" />
    </>
  ),
  blog: (
    <>
      <path className="fill-note stroke-ink" d="M2.5 3.5h11v11h-11z" />
      <path className="stroke-ink" d="M5 1.5v4M8 1.5v4M11 1.5v4M4.5 8.5h7M4.5 11.5h5" />
    </>
  ),
  book: (
    <>
      <path className="fill-paper stroke-ink" d="M8 4.500C6 3 4 3 1.500 3.500v9C4 12 6 12 8 13.500c2-1.500 4-1.500 6.500-1v-9C12 3 10 3 8 4.500z" />
      <path className="stroke-ink" d="M8 4.500v9" />
    </>
  ),
  "closed-book": (
    <>
      <path className="fill-accent stroke-ink" d="M2.500 2.500h11v11h-11z" />
      <path className="stroke-light" d="M5 3v10" />
    </>
  ),
  topic: (
    <>
      <path className="fill-paper stroke-ink" d="M3 1.500h7l3.500 3.500v9.500H3z" />
      <path className="fill-none stroke-ink" d="M6.500 7c0-2 3.500-2 3.500 0 0 1.200-1.750 1.200-1.750 3" />
      <path className="fill-ink" d="M7.750 11h1v1h-1z" />
    </>
  ),
  contact: (
    <>
      <path className="fill-paper stroke-ink" d="M1.5 3.5h13v9h-13z" />
      <path className="fill-none stroke-ink" d="M1.5 3.5 8 9l6.5-5.5" />
    </>
  ),
  prompt: (
    <>
      <path className="fill-face stroke-ink" d="M.5 1.5h15v13H.5z" />
      <path className="fill-ink" d="M2 4h12v9H2z" />
      <path className="fill-none stroke-light" d="m3.500 6 2.500 2-2.500 2M8 10.500h4" />
    </>
  ),
  notepad: (
    <>
      <path className="fill-paper stroke-ink" d="M2.5 2.5h9v12h-9z" />
      <path className="stroke-ink" d="M4 1v3M6 1v3M8 1v3M10 1v3M4 7.5h6M4 9.5h6M4 11.500h3" />
      <path className="fill-note stroke-ink" d="m9 12 5-7 1.500 1-5 7L9 13.500z" />
    </>
  ),
  mines: (
    <>
      <path className="fill-paper stroke-ink" d="M1.5 1.5h13v13h-13z" />
      <path className="stroke-ink" d="M8 3v10M3 8h10M4.500 4.500l7 7M11.500 4.500l-7 7" />
      <circle cx="8" cy="8" r="3" className="fill-ink" />
      <path className="fill-light" d="M6.500 6.500H8V8H6.500z" />
    </>
  ),
  paint: (
    <>
      <path className="fill-paper stroke-ink" d="M1.5 3.5h10v11h-10z" />
      <path fill="#c00000" d="M3 5h3v3H3z" />
      <path className="fill-accent" d="M7 9h3v4H7z" />
      <path className="fill-note stroke-ink" d="m8 7 5-6 2 1.500-5 6z" />
    </>
  ),
  start: (
    <>
      <path className="fill-accent" d="M1 3h6v5H1z" />
      <path className="fill-folder stroke-ink" strokeWidth=".6" d="M9 3h6v5H9z" />
      <path className="fill-desk" d="M1 10h6v4H1z" />
      <path className="fill-ink" d="M9 10h6v4H9z" />
    </>
  ),
  alert: (
    <>
      <path className="fill-note stroke-ink" d="M8 1.5 15 14H1z" />
      <path className="fill-ink" d="M7 6h2v4H7zM7 11h2v2H7z" />
    </>
  ),
}

export type IconName = keyof typeof ICONS

export default function Icon({ name, className = "size-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`flex-none ${className}`}>
      {ICONS[name]}
    </svg>
  )
}
