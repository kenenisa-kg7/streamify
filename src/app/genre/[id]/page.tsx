"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import RowSkeleton from "@/components/RowSkeleton";
import { useToast } from "@/components/ToastProvider";
import { Movie } from "@/types";
import { getMoviesByGenre } from "@/lib/tmdb";
import { getToken } from "@/lib/auth";
import { getActiveProfile } from "@/lib/profiles";
import { fetchWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/watchlist";
import { fetchFavorites, addToFavorites, removeFromFavorites } from "@/lib/favorites";

function GenreContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();

  const genreId = Number(params.id);
  const genreName = searchParams.get("name") || "Genre";

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [watchlistIds, setWatchlistIds] = useState<Set<number>>(new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!genreId) return;

    getMoviesByGenre(genreId)
      .then((res) => {
        setMovies(res.data.results);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch genre movies:", err);
        setError("Failed to load movies for this genre.");
        setLoading(false);
      });
  }, [genreId]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    const activeProfile = getActiveProfile();
    if (!activeProfile) {
      router.push("/profiles");
      return;
    }

    fetchWatchlist(activeProfile.id)
      .then((items) => setWatchlistIds(new Set(items.map((i) => i.movieId))))
      .catch((err) => console.error("Failed to load watchlist:", err));

    fetchFavorites(activeProfile.id)
      .then((items) => setFavoriteIds(new Set(items.map((i) => i.movieId))))
      .catch((err) => console.error("Failed to load favorites:", err));
  }, [router]);

  async function handleToggleWatchlist(movieId: number) {
    const activeProfile = getActiveProfile();
    if (!activeProfile) return;

    const isSaved = watchlistIds.has(movieId);
    try {
      if (isSaved) {
        await removeFromWatchlist(movieId, activeProfile.id);
        setWatchlistIds((prev) => {
          const next = new Set(prev);
          next.delete(movieId);
          return next;
        });
        showToast("Removed from My List", "success");
      } else {
        await addToWatchlist(movieId, activeProfile.id);
        setWatchlistIds((prev) => new Set(prev).add(movieId));
        showToast("Added to My List", "success");
      }
    } catch (err) {
      console.error("Failed to toggle watchlist:", err);
      showToast("Couldn't update My List. Please try again.", "error");
    }
  }

  async function handleToggleFavorite(movieId: number) {
    const activeProfile = getActiveProfile();
    if (!activeProfile) return;

    const isSaved = favoriteIds.has(movieId);
    try {
      if (isSaved) {
        await removeFromFavorites(movieId, activeProfile.id);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(movieId);
          return next;
        });
        showToast("Removed from Favorites", "success");
      } else {
        await addToFavorites(movieId, activeProfile.id);
        setFavoriteIds((prev) => new Set(prev).add(movieId));
        showToast("Added to Favorites", "success");
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
      showToast("Couldn't update Favorites. Please try again.", "error");
    }
  }

  // The navbar stays visible in every state, so it never vanishes and pops back in.
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar variant="solid" />

      {loading ? (
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <RowSkeleton cardCount={10} />
        </div>
      ) : error ? (
        <div
          className="page-x"
          style={{ paddingTop: "80px", paddingBottom: "40px", textAlign: "center" }}
        >
          <p role="alert" style={{ color: "var(--danger)", fontSize: "18px" }}>
            {error}
          </p>
        </div>
      ) : (
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <h1
            style={{
              color: "var(--text)",
              fontFamily: "var(--font-display)",
              fontSize: "30px",
              fontWeight: 600,
              marginBottom: "24px",
            }}
          >
            {genreName}
          </h1>

          {movies.length === 0 ? (
            <p style={{ color: "var(--text-dim)", fontSize: "16px" }}>
              No movies found in this genre.
            </p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isInWatchlist={watchlistIds.has(movie.id)}
                  onToggleWatchlist={handleToggleWatchlist}
                  isFavorite={favoriteIds.has(movie.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

// useSearchParams needs a Suspense boundary, or `next build` fails.
export default function GenrePage() {
  return (
    <Suspense fallback={<main style={{ minHeight: "100vh", background: "var(--bg)" }} />}>
      <GenreContent />
    </Suspense>
  );
}