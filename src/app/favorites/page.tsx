"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import RowSkeleton from "@/components/RowSkeleton";
import { useToast } from "@/components/ToastProvider";
import { Movie } from "@/types";
import { getMovieDetails } from "@/lib/tmdb";
import { getToken } from "@/lib/auth";
import { getActiveProfile } from "@/lib/profiles";
import { fetchFavorites, removeFromFavorites } from "@/lib/favorites";

export default function FavoritesPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

    const loadFavorites = async () => {
      try {
        const favoriteItems = await fetchFavorites(activeProfile.id);

        const movieResponses = await Promise.all(
          favoriteItems.map((item) => getMovieDetails(item.movieId))
        );

        const fullMovies: Movie[] = movieResponses.map((res) => res.data);
        setMovies(fullMovies);
      } catch (err) {
        console.error("Failed to load favorites:", err);
        setError("Failed to load your favorites. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, [router]);

  async function handleRemove(movieId: number) {
    const activeProfile = getActiveProfile();
    if (!activeProfile) return;

    try {
      await removeFromFavorites(movieId, activeProfile.id);
      setMovies((prev) => prev.filter((m) => m.id !== movieId));
      showToast("Removed from Favorites", "success");
    } catch (err) {
      console.error("Failed to remove favorite:", err);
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
            Favorites
          </h1>

          {movies.length === 0 ? (
            <p style={{ color: "var(--text-dim)", fontSize: "16px" }}>
              No favorites yet. Tap the heart on any movie in Browse to add it here.
            </p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isFavorite={true}
                  onToggleFavorite={handleRemove}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}