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

interface MovieRow {
  title: string;
  movies: Movie[];
}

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
        const popularMovies: Movie[] = popular.data.results;
        const topRatedMovies: Movie[] = topRated.data.results;
        const upcomingMovies: Movie[] = upcoming.data.results;

        const randomIndex = Math.floor(Math.random() * trendingMovies.length);
        setFeaturedMovie(trendingMovies[randomIndex]);

        setRows([
          { title: "Trending Now", movies: trendingMovies },
          { title: "Popular on Streamify", movies: popularMovies },
          { title: "Top Rated", movies: topRatedMovies },
          { title: "Upcoming", movies: upcomingMovies },
        ]);

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch movies:", err);
        setError("Failed to load movies. Please check your connection.");
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Auth guard + active profile check + initial watchlist/favorites/history load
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
      .then((items) => {
        const ids = new Set(items.map((item) => item.movieId));
        setWatchlistIds(ids);
      })
      .catch((err) => console.error("Failed to load watchlist:", err));

    fetchFavorites(activeProfile.id)
      .then((items) => {
        const ids = new Set(items.map((item) => item.movieId));
        setFavoriteIds(ids);
      })
      .catch((err) => console.error("Failed to load favorites:", err));

    fetchWatchHistory(activeProfile.id)
      .then(async (items) => {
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

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", background: "#141414" }}>
        <Navbar variant="overlay" />

        {/* Hero placeholder */}
        <div
          className="skeleton-pulse"
          style={{ width: "100%", height: "70vh", background: "#1a1a1a" }}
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
      <main style={{ minHeight: "100vh", background: "#141414" }}>
        <Navbar variant="solid" />
        <div style={{
          minHeight: "60vh",
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <p style={{ color: "#e50914", fontSize: "18px" }}>{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "#141414" }}>

      <Navbar variant="overlay" />

      {/* Hero Banner */}
      <HeroBanner movie={featuredMovie} />

      {/* Movie rows */}
      <div
        className="page-x"
        style={{ paddingBottom: "64px", marginTop: "-80px", position: "relative", zIndex: 5 }}
      >

        {/* Continue Watching — only shows if there's actually something in progress */}
        {continueWatching.length > 0 && (
          <div style={{ marginBottom: "40px", marginTop: "60px" }}>
            <h2 style={{
              color: "#ffffff", fontSize: "20px",
              fontWeight: 700, marginBottom: "12px"
            }}>
              Continue Watching
            </h2>
            <div style={{
              display: "flex", gap: "8px",
              overflowX: "auto", paddingBottom: "12px"
            }}>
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

        {rows.map((row) => (
          <div key={row.title} style={{ marginBottom: "40px" }}>
            <h2 style={{
              color: "#ffffff", fontSize: "20px",
              fontWeight: 700, marginBottom: "12px"
            }}>
              {row.title}
            </h2>
            <div style={{
              display: "flex", gap: "8px",
              overflowX: "auto", paddingBottom: "12px"
            }}>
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

    </main>
  );
}