"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Movie } from "@/types";
import { IMAGE_URL } from "@/lib/tmdb";

interface MovieCardProps {
  movie: Movie;
  isInWatchlist?: boolean;
  onToggleWatchlist?: (movieId: number) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (movieId: number) => void;
  progress?: number;
}

export default function MovieCard({
  movie,
  isInWatchlist = false,
  onToggleWatchlist,
  isFavorite = false,
  onToggleFavorite,
  progress,
}: MovieCardProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [imgError, setImgError] = useState(false);

  const posterUrl =
    movie.poster_path && !imgError
      ? `${IMAGE_URL}/w300${movie.poster_path}`
      : "/placeholder.png";

  const rating = movie.vote_average?.toFixed(1);
  const year = movie.release_date?.slice(0, 4);
  const active = hovered || focused;

  function openMovie() {
    router.push(`/watch/${movie.id}`);
  }

  return (
    <div
      role="link"
      tabIndex={0}
      aria-label={movie.title}
      onClick={openMovie}
      onKeyDown={(e) => {
        // Ignore Enter pressed on the inner buttons; only react to the card itself
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter") openMovie();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        position: "relative",
        width: "160px",
        flexShrink: 0,
        background: "var(--surface)",
        border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
        borderRadius: "var(--radius)",
        overflow: "hidden",
        cursor: "pointer",
        outline: "none",
        transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s",
        transform: active ? "translateY(-4px)" : "none",
        boxShadow: active ? "0 10px 24px rgba(0,0,0,0.45)" : "none",
      }}
    >
      {/* Poster */}
      <div style={{ position: "relative", width: "100%", aspectRatio: "2 / 3" }}>
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          style={{ objectFit: "cover" }}
          onError={() => setImgError(true)}
          sizes="160px"
        />

        {progress !== undefined && progress > 0 && (
          <div
            style={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              height: "4px", background: "rgba(243,239,230,0.25)",
            }}
          >
            <div
              style={{
                height: "100%", width: `${progress}%`,
                background: "var(--accent)",
              }}
            />
          </div>
        )}
      </div>

      {/* Info — always visible, so it also works on touch screens */}
      <div style={{ padding: "10px 10px 12px" }}>
        <p
          style={{
            color: "var(--text)", fontSize: "13px", fontWeight: 600,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}
        >
          {movie.title}
        </p>
        <div
          style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginTop: "4px",
          }}
        >
          <span style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 700 }}>
            ★ {rating}
          </span>
          <span style={{ color: "var(--text-dim)", fontSize: "12px" }}>{year}</span>
        </div>
      </div>

      {/* Watchlist toggle — top right */}
      {onToggleWatchlist && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(movie.id);
          }}
          aria-label={isInWatchlist ? "Remove from My List" : "Add to My List"}
          title={isInWatchlist ? "Remove from My List" : "Add to My List"}
          style={{
            position: "absolute", top: "8px", right: "8px",
            width: "28px", height: "28px", borderRadius: "50%",
            background: isInWatchlist ? "var(--accent)" : "rgba(var(--bg-rgb), 0.75)",
            border: `1px solid ${isInWatchlist ? "var(--accent)" : "rgba(243,239,230,0.35)"}`,
            color: isInWatchlist ? "var(--accent-ink)" : "var(--text)",
            fontSize: "16px", fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", zIndex: 2,
          }}
        >
          {isInWatchlist ? "✓" : "+"}
        </button>
      )}

      {/* Favorite toggle — top left */}
      {onToggleFavorite && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(movie.id);
          }}
          aria-label={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          style={{
            position: "absolute", top: "8px", left: "8px",
            width: "28px", height: "28px", borderRadius: "50%",
            background: "rgba(var(--bg-rgb), 0.75)",
            border: "1px solid rgba(243,239,230,0.35)",
            color: isFavorite ? "var(--accent)" : "var(--text)",
            fontSize: "15px",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", zIndex: 2,
          }}
        >
          {isFavorite ? "♥" : "♡"}
        </button>
      )}
    </div>
  );
}