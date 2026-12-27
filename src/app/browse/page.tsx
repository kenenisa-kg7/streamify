"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HeroBanner from "@/components/HeroBanner";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import RowSkeleton from "@/components/RowSkeleton";
import { useToast } from "@/components/ToastProvider";
import { Movie } from "@/types";
import {
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  getMovieDetails,
} from "@/lib/tmdb";
import { getToken } from "@/lib/auth";
import { getActiveProfile } from "@/lib/profiles";
import { fetchWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/watchlist";
import { fetchFavorites, addToFavorites, removeFromFavorites } from "@/lib/favorites";
import { fetchWatchHistory } from "@/lib/watchHistory";
import { getRecommendations } from "@/lib/recommendations";
import { getAiRecommendations } from "@/lib/aiRecommendations";
import ChatBot from "@/components/ChatBot";

interface MovieRow {
  title: string;
  movies: Movie[];
  note?: string; // small line under the title
}

const rowTitleStyle = {
  color: "var(--text)",
  fontSize: "20px",
  fontWeight: 600,
  marginBottom: "12px",
};

// paddingTop leaves room for the cards' hover lift, which the scroll area would otherwise clip
const rowStyle = {
  display: "flex",
  gap: "8px",
  overflowX: "auto" as const,
  paddingTop: "6px",
  paddingBottom: "12px",
};

export default function BrowsePage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(null);
  const [rows, setRows] = useState<MovieRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [watchlistIds, setWatchlistIds] = useState<Set<number>>(new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [continueWatching, setContinueWatching] = useState<{ movie: Movie; progress: number }[]>([]);
  const [recommended, setRecommended] = useState<Movie[]>([]);
  const [aiPicks, setAiPicks] = useState<Movie[]>([]);

  // Fetch TMDB movie data for the browse rows
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const [trending, popular, topRated, upcoming] = await Promise.all([
          getTrendingMovies(),
          getPopularMovies(),
          getTopRatedMovies(),
          getUpcomingMovies(),
        ]);

        const trendingMovies: Movie[] = trending.data.results;
        setFeaturedMovie(trendingMovies[Math.floor(Math.random() * trendingMovies.length)]);

        setRows([
          { title: "Trending now", movies: trendingMovies },
          { title: "Popular on Streamify", movies: popular.data.results },
          { title: "Top rated", movies: topRated.data.results },
          { title: "Upcoming", movies: upcoming.data.results },
        ]);
      } catch (err) {
        console.error("Failed to fetch movies:", err);
        setError("Failed to load movies. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Auth guard + active profile check + initial watchlist/favorites/history load
  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    const activeProfile = getActiveProfile();
    if (!activeProfile) {
      router.push("/profiles");
      return;
    }

    fetchWatchlist(activeProfile.id)
      .then((items) => setWatchlistIds(new Set(items.map((item) => item.movieId))))
      .catch((err) => console.error("Failed to load watchlist:", err));

    fetchFavorites(activeProfile.id)
      .then((items) => setFavoriteIds(new Set(items.map((item) => item.movieId))))
      .catch((err) => console.error("Failed to load favorites:", err));

    fetchWatchHistory(activeProfile.id)
      .then(async (items) => {
        getAiRecommendations(items)
          .then(setAiPicks)
          .catch((err) => console.error("AI picks unavailable:", err));
        getRecommendations(items)
          .then(setRecommended)
          .catch((err) => console.error("Failed to load recommendations:", err));

        const inProgress = items.filter((item) => item.progress < 100);
        const withMovies = await Promise.all(
          inProgress.map(async (item) => {
            const res = await getMovieDetails(item.movieId);
            return { movie: res.data as Movie, progress: item.progress };
          })
        );
        setContinueWatching(withMovies);
      })
      .catch((err) => console.error("Failed to load watch history:", err));
  }, [router]);

  async function handleToggleWatchlist(movieId: number) {
    const activeProfile = getActiveProfile();
    if (!activeProfile) return;

    try {
      if (watchlistIds.has(movieId)) {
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

    try {
      if (favoriteIds.has(movieId)) {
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

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
        <Navbar variant="overlay" />
        <div
          className="skeleton-pulse"
          style={{ width: "100%", height: "70vh", background: "var(--surface)" }}
        />
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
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

  // Personalised rows go first, only when there is something to show
  const allRows: MovieRow[] = [
    {
      title: "AI picks for you",
      movies: aiPicks,
      note: "Suggested by an AI model, so some picks may miss.",
    },
    { title: "Recommended for you", movies: recommended },
    ...rows,
  ].filter((row) => row.movies.length > 0);

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar variant="overlay" />
      <HeroBanner movie={featuredMovie} />

      <div
        className="page-x"
        style={{ paddingBottom: "64px", marginTop: "-80px", position: "relative", zIndex: 5 }}
      >
        {continueWatching.length > 0 && (
          <div style={{ marginBottom: "40px", marginTop: "60px" }}>
            <h2 style={rowTitleStyle}>Continue watching</h2>
            <div style={rowStyle}>
              {continueWatching.map(({ movie, progress }) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  progress={progress}
                  isInWatchlist={watchlistIds.has(movie.id)}
                  onToggleWatchlist={handleToggleWatchlist}
                  isFavorite={favoriteIds.has(movie.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </div>
        )}

        {allRows.map((row) => (
          <div key={row.title} style={{ marginBottom: "40px" }}>
            <h2 style={{ ...rowTitleStyle, marginBottom: row.note ? "4px" : "12px" }}>
              {row.title}
            </h2>
            {row.note && (
              <p style={{ color: "var(--text-dim)", fontSize: "13px", marginBottom: "10px" }}>
                {row.note}
              </p>
            )}
            <div style={rowStyle}>
              {row.movies.map((movie) => (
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
          </div>
        ))}
      </div>
      <ChatBot />
    </main>
  );
}