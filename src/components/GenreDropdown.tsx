"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getMovieGenres } from "@/lib/tmdb";
import { Genre } from "@/types";

export default function GenreDropdown() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [genres, setGenres] = useState<Genre[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getMovieGenres()
      .then((res) => setGenres(res.data.genres))
      .catch((err) => console.error("Failed to load genres:", err));
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelectGenre(genre: Genre) {
    setOpen(false);
    router.push(`/genre/${genre.id}?name=${encodeURIComponent(genre.name)}`);
  }

  return (
    <div
      ref={containerRef}
      style={{ position: "relative" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          background: "none",
          border: "none",
          padding: 0,
          font: "inherit",
          color: open ? "var(--accent)" : "var(--text)",
          fontSize: "14px",
          cursor: "pointer",
        }}
      >
        Genres
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{
            transition: "transform 0.15s",
            transform: open ? "rotate(180deg)" : "none",
          }}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            left: 0,
            width: "200px",
            maxHeight: "320px",
            overflowY: "auto",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            boxShadow: "0 16px 32px rgba(0,0,0,0.45)",
            padding: "8px",
            zIndex: 300,
          }}
        >
          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => handleSelectGenre(genre)}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(243,239,230,0.06)")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              onFocus={(e) =>
                (e.currentTarget.style.background = "rgba(243,239,230,0.06)")
              }
              onBlur={(e) => (e.currentTarget.style.background = "transparent")}
              style={{
                display: "block",
                width: "100%",
                padding: "8px 12px",
                background: "transparent",
                border: "none",
                borderRadius: "8px",
                color: "var(--text)",
                font: "inherit",
                fontSize: "14px",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              {genre.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}