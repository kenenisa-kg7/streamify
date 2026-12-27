"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Movie } from "@/types";
import { IMAGE_URL } from "@/lib/tmdb";

interface HeroBannerProps {
  movie: Movie | null;
}

const buttonStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  border: "none",
  borderRadius: "var(--radius)",
  fontWeight: 700,
  cursor: "pointer",
};

export default function HeroBanner({ movie }: HeroBannerProps) {
  const router = useRouter();

  if (!movie) {
    return (
      <div
        style={{
          height: "70vh",
          background: "var(--surface)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "var(--text-dim)" }}>Loading...</p>
      </div>
    );
  }

  const overview =
    movie.overview.length > 200 ? movie.overview.slice(0, 200) + "..." : movie.overview;

  return (
    <div
      className="hero-banner"
      style={{ position: "relative", width: "100%", color: "var(--text)" }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: movie.backdrop_path
            ? `url(${IMAGE_URL}/original${movie.backdrop_path})`
            : "none",
          backgroundColor: "var(--surface)",
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, var(--bg) 0%, transparent 50%)",
        }}
      />
      <div className="hero-side-gradient" style={{ position: "absolute", inset: 0 }} />

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ position: "absolute", zIndex: 10 }}
      >
        <h1
          className="hero-title"
          style={{
            fontWeight: 600,
            marginBottom: "16px",
            lineHeight: 1.1,
            textShadow: "2px 2px 8px rgba(0,0,0,0.6)",
          }}
        >
          {movie.title}
        </h1>

        <div style={{ display: "flex", gap: "12px", marginBottom: "16px", fontSize: "15px" }}>
          <span style={{ color: "var(--accent)", fontWeight: 700 }}>
            ★ {movie.vote_average?.toFixed(1)}
          </span>
          <span style={{ color: "var(--text)" }}>{movie.release_date?.slice(0, 4)}</span>
        </div>

        <p
          className="hero-overview"
          style={{
            lineHeight: 1.6,
            color: "var(--text)",
            marginBottom: "24px",
            textShadow: "1px 1px 4px rgba(0,0,0,0.8)",
          }}
        >
          {overview}
        </p>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            className="hero-btn"
            onClick={() => router.push(`/watch/${movie.id}?play=1`)}
            style={{
              ...buttonStyle,
              background: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
            </svg>
            Play trailer
          </button>
          <button
            className="hero-btn"
            onClick={() => router.push(`/watch/${movie.id}`)}
            style={{
              ...buttonStyle,
              background: "rgba(var(--bg-rgb), 0.65)",
              border: "1px solid rgba(243,239,230,0.35)",
              color: "var(--text)",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5.5" />
              <path d="M12 7.6v.1" />
            </svg>
            More info
          </button>
        </div>
      </motion.div>
    </div>
  );
}