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
import { fetchWatchlist, removeFromWatchlist } from "@/lib/watchlist";

export default function MyListPage() {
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

    const loadList = async () => {
      try {
        const watchlistItems = await fetchWatchlist(activeProfile.id);

        // Watchlist only stores movieId — fetch full details for each from TMDB
        const movieResponses = await Promise.all(
          watchlistItems.map((item) => getMovieDetails(item.movieId))
        );

        const fullMovies: Movie[] = movieResponses.map((res) => res.data);
        setMovies(fullMovies);
      } catch (err) {
        console.error("Failed to load My List:", err);
        setError("Failed to load your list. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadList();
  }, [router]);

  // Removing here means "take it off My List entirely" — so we drop it from local state too,
  // instead of just toggling a checkmark like on /browse.
  async function handleRemove(movieId: number) {
    const activeProfile = getActiveProfile();
    if (!activeProfile) return;

    try {
      await removeFromWatchlist(movieId, activeProfile.id);
      setMovies((prev) => prev.filter((m) => m.id !== movieId));
      showToast("Removed from My List", "success");
    } catch (err) {
      console.error("Failed to remove from list:", err);
      showToast("Couldn't remove it. Please try again.", "error");
    }
  }

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
        <Navbar variant="solid" />
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <RowSkeleton cardCount={10} />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
        <Navbar variant="solid" />
        <div
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <p style={{ color: "var(--danger)", fontSize: "18px" }}>{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar variant="solid" />

      <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
        <h1
          style={{
            color: "var(--text)",
            fontSize: "28px",
            fontWeight: 600,
            marginBottom: "24px",
          }}
        >
          My List
        </h1>

        {movies.length === 0 ? (
          <p style={{ color: "var(--text-dim)", fontSize: "16px" }}>
            Your list is empty. Tap the + on any movie in Browse to add it here.
          </p>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                isInWatchlist={true}
                onToggleWatchlist={handleRemove}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}