"use client";

import { useEffect, useState } from "react";
import { getTrendingMovies, IMAGE_URL } from "@/lib/tmdb";
import { Movie } from "@/types";

export default function PosterShowcase() {
  const [movies, setMovies] = useState<Movie[]>([]);

  useEffect(() => {
    getTrendingMovies()
      .then((res) => {
        const results: Movie[] = res.data.results;
        setMovies(results.filter((m) => m.poster_path).slice(0, 12));
      })
      .catch((err) => console.error("Failed to load posters:", err));
  }, []);

  // If TMDB fails, the landing page simply shows without this section
  if (movies.length === 0) return null;

  return (
    <section style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 24px" }}>
      <h2 style={{ color: "var(--text)", fontSize: 28, marginBottom: 4 }}>
        Trending movies this week
      </h2>
      <p style={{ color: "var(--text-dim)", marginBottom: 24 }}>
        Discover movies, watch their trailers and save them to your list.
      </p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
        gap: 16,
      }}>
        {movies.map((movie) => (
          <figure key={movie.id} style={{ margin: 0 }}>
            <img
              src={`${IMAGE_URL}/w300${movie.poster_path}`}
              alt={`${movie.title} poster`}
              loading="lazy"
              style={{
                width: "100%", aspectRatio: "2 / 3", objectFit: "cover",
                borderRadius: "var(--radius)", border: "1px solid var(--border)",
              }}
            />
            <figcaption style={{ color: "var(--text)", fontSize: 13, marginTop: 8 }}>
              {movie.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}