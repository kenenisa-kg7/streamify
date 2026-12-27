import type { ReactElement } from "react";

const INK = "#0F1C24";
const CREAM = "#F3EFE6";
const AMBER = "#F4C363";
const CORAL = "#E5604D";
const SAGE = "#7FB5A8";

const s = {
  stroke: INK,
  strokeWidth: 2.5,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

type Art = { label: string; bg: string; art: ReactElement };

export const AVATARS: Record<string, Art> = {
  reel: {
    label: "Film reel",
    bg: AMBER,
    art: (
      <g {...s}>
        <circle cx="32" cy="32" r="18" fill={CREAM} />
        <circle cx="32" cy="32" r="3" fill={INK} />
        <circle cx="32" cy="21" r="4" fill={INK} />
        <circle cx="43" cy="32" r="4" fill={INK} />
        <circle cx="32" cy="43" r="4" fill={INK} />
        <circle cx="21" cy="32" r="4" fill={INK} />
      </g>
    ),
  },
  popcorn: {
    label: "Popcorn",
    bg: "#D98E73",
    art: (
      <g {...s}>
        <circle cx="22" cy="26" r="6.5" fill={AMBER} />
        <circle cx="42" cy="26" r="6.5" fill={AMBER} />
        <circle cx="32" cy="21" r="7.5" fill={AMBER} />
        <path d="M19 30 L45 30 L41 54 L23 54 Z" fill={CREAM} />
        <path d="M27 31 L28 53 M32 31 L32 53 M37 31 L36 53" stroke={CORAL} strokeWidth="3" fill="none" />
      </g>
    ),
  },
  clapper: {
    label: "Clapperboard",
    bg: SAGE,
    art: (
      <g {...s}>
        <rect x="14" y="30" width="36" height="22" rx="3" fill={CREAM} />
        <g transform="rotate(-8 14 29)">
          <rect x="14" y="19" width="36" height="9" rx="2" fill={INK} />
          <path d="M22 28 L26 19 M32 28 L36 19 M42 28 L46 19" stroke={CREAM} strokeWidth="3" />
        </g>
      </g>
    ),
  },
  rocket: {
    label: "Rocket",
    bg: "#2F5663",
    art: (
      <g {...s}>
        <path d="M26 38 L17 49 L27 46 Z M38 38 L47 49 L37 46 Z" fill={CORAL} />
        <path d="M32 9 C43 18 43 34 38 45 L26 45 C21 34 21 18 32 9 Z" fill={CREAM} />
        <circle cx="32" cy="26" r="4.5" fill={SAGE} />
        <path d="M29 47 L32 57 L35 47 Z" fill={AMBER} />
        <circle cx="13" cy="16" r="1.5" fill={AMBER} stroke="none" />
        <circle cx="51" cy="14" r="1.5" fill={AMBER} stroke="none" />
        <circle cx="52" cy="36" r="1.2" fill={AMBER} stroke="none" />
      </g>
    ),
  },
  cat: {
    label: "Cat",
    bg: "#9DB4C0",
    art: (
      <g {...s}>
        <path d="M17 30 L18 11 L31 21 Z M47 30 L46 11 L33 21 Z" fill={CREAM} />
        <circle cx="32" cy="37" r="17" fill={CREAM} />
        <circle cx="25.5" cy="35" r="2.2" fill={INK} stroke="none" />
        <circle cx="38.5" cy="35" r="2.2" fill={INK} stroke="none" />
        <path d="M30 40 L34 40 L32 43 Z" fill={CORAL} />
        <path d="M32 43 Q29 47 26.5 45 M32 43 Q35 47 37.5 45" fill="none" strokeWidth="2" />
        <path d="M13 38 L22 40 M13 44 L22 43 M51 38 L42 40 M51 44 L42 43" fill="none" strokeWidth="1.8" />
      </g>
    ),
  },
  fox: {
    label: "Fox",
    bg: "#E9D8A6",
    art: (
      <g {...s}>
        <path d="M13 15 L27 25 L37 25 L51 15 L50 39 Q32 58 14 39 Z" fill="#E07A3F" />
        <path d="M19 38 Q32 33 45 38 Q41 51 32 54 Q23 51 19 38 Z" fill={CREAM} />
        <circle cx="25" cy="32" r="2.2" fill={INK} stroke="none" />
        <circle cx="39" cy="32" r="2.2" fill={INK} stroke="none" />
        <circle cx="32" cy="50" r="2.8" fill={INK} stroke="none" />
      </g>
    ),
  },
  owl: {
    label: "Owl",
    bg: "#4C7A86",
    art: (
      <g {...s}>
        <path d="M17 24 L19 9 L29 17 M47 24 L45 9 L35 17" fill="#B98B5E" />
        <ellipse cx="32" cy="36" rx="17" ry="19" fill="#B98B5E" />
        <circle cx="25" cy="30" r="7.5" fill={CREAM} />
        <circle cx="39" cy="30" r="7.5" fill={CREAM} />
        <circle cx="25" cy="30" r="3" fill={INK} stroke="none" />
        <circle cx="39" cy="30" r="3" fill={INK} stroke="none" />
        <path d="M32 33 L28.5 40 L35.5 40 Z" fill={AMBER} />
        <path d="M24 48 Q28 52 32 48 Q36 52 40 48" fill="none" strokeWidth="2" />
      </g>
    ),
  },
  moon: {
    label: "Crescent moon",
    bg: "#1B2F3A",
    art: (
      <g {...s}>
        <path d="M40 12 A21 21 0 1 0 52 40 A17 17 0 1 1 40 12 Z" fill={AMBER} />
        <circle cx="49" cy="20" r="1.6" fill={CREAM} stroke="none" />
        <circle cx="53" cy="29" r="1.2" fill={CREAM} stroke="none" />
        <circle cx="44" cy="12" r="1" fill={CREAM} stroke="none" />
      </g>
    ),
  },
};

export const AVATAR_IDS = Object.keys(AVATARS);

/** Renders a drawn avatar by id. Old profiles stored an emoji, so any
 *  unknown value falls back to showing that text as before. */
export default function Avatar({ value, size = 100 }: { value: string; size?: number }) {
  const item = AVATARS[value];
  if (!item) {
    return (
      <span
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.44,
          background: "var(--surface)",
        }}
      >
        {value}
      </span>
    );
  }
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={item.label}
      style={{ display: "block" }}
    >
      <rect width="64" height="64" fill={item.bg} />
      {item.art}
    </svg>
  );
}