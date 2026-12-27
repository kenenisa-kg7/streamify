"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import DemoNotice from "@/components/DemoNotice";
import PosterShowcase from "@/components/PosterShowcase";

/* ---------- Hand-drawn style icons: one stroke weight, round caps ---------- */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const features = [
  {
    title: "Browse by what's popular",
    description:
      "Trending, popular and top-rated movies and TV shows, plus genre pages and live search.",
    icon: (
      <Icon>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="3" y="15" width="7" height="6" rx="1.5" />
        <rect x="14" y="11" width="7" height="10" rx="1.5" />
      </Icon>
    ),
  },
  {
    title: "Trailers and details",
    description:
      "Open any title to see its trailer, cast, rating and a row of similar titles.",
    icon: (
      <Icon>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M10.5 9.5 15 12l-4.5 2.5z" />
      </Icon>
    ),
  },
  {
    title: "My List and Favorites",
    description:
      "Save what you want to watch and mark what you loved. Both are kept per profile.",
    icon: (
      <Icon>
        <path d="M6 3h12v18l-6-4.5L6 21z" />
        <path d="m9.5 9.5 2 2 3.5-4" />
      </Icon>
    ),
  },
  {
    title: "Profiles for everyone",
    description:
      "Up to five profiles per account, each with its own lists and watch history.",
    icon: (
      <Icon>
        <circle cx="9" cy="9" r="3.5" />
        <path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5" />
        <circle cx="17" cy="8" r="2.5" />
        <path d="M16.5 14.2c2.7.1 4.4 1.8 5 4.3" />
      </Icon>
    ),
  },
    {
    title: "AI picks and movie chat",
    description:
      "After signing in, get AI movie suggestions from your watch history, or ask the assistant for ideas.",
    icon: (
      <Icon>
        <path d="M4 5h16v11H9l-5 4z" />
        <path d="m12 7.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
      </Icon>
    ),
  },
];

const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Express",
  "Prisma",
  "PostgreSQL",
  "TMDB API",
  "Gemini API",
];

/* ---------- The one signature element: a cinema ticket ---------- */
function Ticket() {
  return (
    <svg
      viewBox="0 0 360 200"
      role="img"
      aria-label="A cinema ticket reading Streamify, admit one, student portfolio project"
      style={{
        width: "100%",
        maxWidth: "380px",
        transform: "rotate(-4deg)",
        filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.45))",
      }}
    >
      <path
        d="M14 0H346a14 14 0 0 1 14 14V86a14 14 0 0 0 0 28V186a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14V114a14 14 0 0 0 0-28V14A14 14 0 0 1 14 0Z"
        fill="var(--surface)"
        stroke="var(--accent)"
        strokeWidth="1.5"
      />
      <line
        x1="262"
        y1="14"
        x2="262"
        y2="186"
        stroke="var(--border)"
        strokeWidth="2"
        strokeDasharray="4 6"
      />
      <text
        x="28"
        y="92"
        fill="var(--text)"
        fontSize="44"
        fontWeight="600"
        style={{ fontFamily: "var(--font-display), Georgia, serif" }}
      >
        Stream
        <tspan fill="var(--accent)" fontStyle="italic">
          ify
        </tspan>
      </text>
      <text
        x="30"
        y="124"
        fill="var(--text-dim)"
        fontSize="12"
        letterSpacing="3"
        style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        STUDENT PORTFOLIO PROJECT
      </text>
      <text
        x="30"
        y="158"
        fill="var(--text-dim)"
        fontSize="11"
        style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        Movie data by TMDB
      </text>
      <text
        x="312"
        y="100"
        fill="var(--accent)"
        fontSize="13"
        fontWeight="700"
        letterSpacing="4"
        textAnchor="middle"
        transform="rotate(-90 312 100)"
        style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        ADMIT ONE
      </text>
    </svg>
  );
}

const primaryBtn: React.CSSProperties = {
  padding: "14px 28px",
  background: "var(--accent)",
  color: "var(--accent-ink)",
  textDecoration: "none",
  borderRadius: "var(--radius)",
  fontSize: "16px",
  fontWeight: 700,
};

const secondaryBtn: React.CSSProperties = {
  padding: "14px 28px",
  background: "transparent",
  color: "var(--text)",
  textDecoration: "none",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  fontSize: "16px",
  fontWeight: 600,
};

export default function LandingPage() {
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)", overflowX: "hidden" }}>
      <DemoNotice />

      {/* Header */}
      <header
        className="page-x"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "20px",
          paddingBottom: "20px",
        }}
      >
        <span className="wordmark" style={{ fontSize: "28px", color: "var(--text)" }}>
          Stream<em>ify</em>
        </span>
        <nav style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <Link
            href="/login"
            style={{ color: "var(--text)", textDecoration: "none", fontSize: "15px" }}
          >
            Sign in
          </Link>
          <Link
            href="/register"
            style={{ ...primaryBtn, padding: "9px 18px", fontSize: "14px" }}
          >
            Create account
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section
        className="page-x"
        style={{ paddingTop: "56px", paddingBottom: "80px" }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "56px",
            maxWidth: "1100px",
            margin: "0 auto",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ flex: "1 1 360px", maxWidth: "560px" }}
          >
            <h1
              style={{
                color: "var(--text)",
                fontSize: "clamp(34px, 6vw, 54px)",
                fontWeight: 600,
                lineHeight: 1.08,
                marginBottom: "20px",
              }}
            >
              A tidy place to keep track of what you watch.
            </h1>
            <p
              style={{
                color: "var(--text-dim)",
                fontSize: "18px",
                lineHeight: 1.6,
                marginBottom: "32px",
              }}
            >
              Streamify is a student portfolio project. Browse movies and TV shows
              from TMDB, save the ones you want to see, and keep a separate list for
              each person at home. It shows trailers, not full films.
            </p>
            <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
              <Link href="/register" style={primaryBtn}>
                Create an account
              </Link>
              <Link href="/login" style={secondaryBtn}>
                Sign in
              </Link>
            </div>
          </motion.div>

          <div
            style={{
              flex: "1 1 300px",
              display: "flex",
              justifyContent: "center",
              padding: "12px",
            }}
          >
            <Ticket />
          </div>
        </div>
      </section>

<PosterShowcase />
      {/* What you can do */}
      <section
        className="page-x"
        style={{
          paddingTop: "72px",
          paddingBottom: "72px",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <h2
            style={{
              color: "var(--text)",
              fontSize: "32px",
              fontWeight: 600,
              marginBottom: "36px",
            }}
          >
            What you can do here
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "20px",
            }}
          >
            {features.map((feature) => (
              <div
                key={feature.title}
                style={{
                  padding: "28px 24px",
                  borderRadius: "14px",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <span
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "12px",
                    background: "rgba(244, 195, 99, 0.12)",
                    color: "var(--accent)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {feature.icon}
                </span>
                <h3 style={{ color: "var(--text)", fontSize: "19px", fontWeight: 600 }}>
                  {feature.title}
                </h3>
                <p style={{ color: "var(--text-dim)", fontSize: "15px", lineHeight: 1.65 }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
  

      {/* How it's built */}
      <section
        className="page-x"
        style={{
          paddingTop: "56px",
          paddingBottom: "72px",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <h2
            style={{
              color: "var(--text)",
              fontSize: "24px",
              fontWeight: 600,
              marginBottom: "10px",
            }}
          >
            How it&apos;s built
          </h2>
          <p
            style={{
              color: "var(--text-dim)",
              fontSize: "15px",
              lineHeight: 1.6,
              marginBottom: "22px",
              maxWidth: "620px",
            }}
          >
            A full-stack project with its own sign-in (JWT), a PostgreSQL database,
            and per-profile data. Movie data comes from the TMDB API.
          </p>
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            {stack.map((item) => (
              <li
                key={item}
                style={{
                  padding: "7px 14px",
                  borderRadius: "999px",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                  fontSize: "13px",
                }}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="page-x"
        style={{
          paddingTop: "32px",
          paddingBottom: "40px",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            maxWidth: "1100px",
            margin: "0 auto",
          }}
        >
          <span className="wordmark" style={{ fontSize: "20px", color: "var(--text)" }}>
            Stream<em>ify</em>
          </span>
          <p style={{ color: "var(--text-dim)", fontSize: "13px", lineHeight: 1.6 }}>
            © {new Date().getFullYear()} Built by Kenenisa Gemechu as a student
            portfolio project. Not affiliated with Netflix. Movie data and images
            are provided by TMDB; this product uses the TMDB API but is not endorsed
            or certified by TMDB.
          </p>
        </div>
      </footer>
    </main>
  );
}