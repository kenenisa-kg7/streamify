"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Movie } from "@/types";
import { IMAGE_URL } from "@/lib/tmdb";

interface HeroBannerProps {
  movie: Movie | null;
}

const buttonStyle = {
  display: "flex", alignItems: "center", gap: "8px",
  border: "none", borderRadius: "4px", fontWeight: 700, cursor: "pointer",
};

export default function HeroBanner({ movie }: HeroBannerProps) {
  const router = useRouter();

  if (!movie) {
    return (
      <div style={{
        height: "70vh", background: "#1f1f1f",
        display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        <p style={{ color: "#9ca3af" }}>Loading...</p>
      </div>
    );
  }

  const overview = movie.overview.length > 200
    ? movie.overview.slice(0, 200) + "..."
    : movie.overview;

  return (
    <div className="hero-banner" style={{ position: "relative", width: "100%", color: "#ffffff" }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${IMAGE_URL}/original${movie.backdrop_path})`,
        backgroundSize: "cover", backgroundPosition: "center top",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to top, #141414 0%, transparent 50%)"
      }} />
      <div className="hero-side-gradient" style={{ position: "absolute", inset: 0 }} />

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ position: "absolute", zIndex: 10 }}
      >
        <h1 className="hero-title" style={{
          fontWeight: 900, marginBottom: "16px", lineHeight: 1.1,
          textShadow: "2px 2px 8px rgba(0,0,0,0.6)"
        }}>
          {movie.title}
        </h1>

        <div style={{ display: "flex", gap: "12px", marginBottom: "16px", fontSize: "15px" }}>
          <span style={{ color: "#46d369", fontWeight: 700 }}>★ {movie.vote_average?.toFixed(1)}</span>
          <span style={{ color: "#e5e5e5" }}>{movie.release_date?.slice(0, 4)}</span>
        </div>

        <p className="hero-overview" style={{
          lineHeight: 1.6, color: "#e5e5e5", marginBottom: "24px",
          textShadow: "1px 1px 4px rgba(0,0,0,0.8)"
        }}>
          {overview}
        </p>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            className="hero-btn"
            onClick={() => router.push(`/watch/${movie.id}?play=1`)}
            style={{ ...buttonStyle, background: "#ffffff", color: "#000000" }}
          >
            ▶ Play
          </button>
          <button
            className="hero-btn"
            onClick={() => router.push(`/watch/${movie.id}`)}
            style={{ ...buttonStyle, background: "rgba(109,109,110,0.7)", color: "#ffffff" }}
          >
            ⓘ More Info
          </button>
        </div>
      </motion.div>
    </div>
  );
}