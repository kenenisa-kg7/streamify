"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MovieCard from "@/components/MovieCard";
import { useToast } from "@/components/ToastProvider";
import { Movie, Video, Cast } from "@/types";
import {
  getMovieDetails,
  getMovieVideos,
  getMovieCredits,
  getSimilarMovies,
  IMAGE_URL,
} from "@/lib/tmdb";
import { getActiveProfile } from "@/lib/profiles";
import { updateWatchProgress } from "@/lib/watchHistory";

const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const baseButton: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  borderRadius: "var(--radius)",
  fontWeight: 700,
};

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const movieId = Number(params.id);

  const [movie, setMovie] = useState<Movie | null>(null);
  const [trailer, setTrailer] = useState<Video | null>(null);
  const [cast, setCast] = useState<Cast[]>([]);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);
  const [markedWatched, setMarkedWatched] = useState(false);

  useEffect(() => {
    if (!movieId) return;

    const fetchMovieData = async () => {
      try {
        const [details, videos, credits, similarMovies] = await Promise.all([
          getMovieDetails(movieId),
          getMovieVideos(movieId),
          getMovieCredits(movieId),
          getSimilarMovies(movieId),
        ]);

        setMovie(details.data);

        // Log that this profile started watching — fire-and-forget, don't block the page on it
        const activeProfile = getActiveProfile();
        if (activeProfile) {
          updateWatchProgress(movieId, activeProfile.id, 30).catch((err) =>
            console.error("Failed to log watch progress:", err)
          );
        }

        // Find the official trailer (YouTube type)
        const officialTrailer = videos.data.results.find(
          (v: Video) => v.type === "Trailer" && v.site === "YouTube"
        );
        setTrailer(officialTrailer || null);

        // The hero's "Play trailer" button links here with ?play=1: open it straight away
        const wantsPlay =
          new URLSearchParams(window.location.search).get("play") === "1";
        if (wantsPlay && officialTrailer) setShowTrailer(true);

        // Top 6 cast members
        setCast(credits.data.cast.slice(0, 6));

        // Top 5 similar movies
        setSimilar(similarMovies.data.results.slice(0, 5));

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch movie details:", err);
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [movieId]);

  // Escape closes the trailer
  useEffect(() => {
    if (!showTrailer) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowTrailer(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showTrailer]);

  async function handleMarkAsWatched() {
    const activeProfile = getActiveProfile();
    if (!activeProfile) return;

    try {
      await updateWatchProgress(movieId, activeProfile.id, 100);
      setMarkedWatched(true);
      showToast("Marked as watched", "success");
    } catch (err) {
      console.error("Failed to mark as watched:", err);
      showToast("Couldn't mark as watched. Please try again.", "error");
    }
  }

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "var(--text-dim)", fontSize: "18px" }}>Loading...</p>
      </main>
    );
  }

  if (!movie) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "var(--danger)", fontSize: "18px" }}>Movie not found.</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Top bar */}
      <div
        className="watch-topbar"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "linear-gradient(to bottom, rgba(var(--bg-rgb), 0.9), transparent)",
        }}
      >
        <Link href="/browse" aria-label="Streamify home" style={{ textDecoration: "none" }}>
          <span className="wordmark" style={{ fontSize: "26px", color: "var(--text)" }}>
            Stream<em>ify</em>
          </span>
        </Link>
      </div>

      {/* Trailer Modal */}
      {showTrailer && trailer && (
        <div
          onClick={() => setShowTrailer(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(var(--bg-rgb), 0.94)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: "900px", aspectRatio: "16/9" }}
          >
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
              title={`${movie.title} trailer`}
              allow="autoplay; encrypted-media"
              allowFullScreen
              style={{ border: "none", borderRadius: "12px" }}
            />
          </div>
        </div>
      )}

      {/* Backdrop hero */}
      <div className="watch-hero" style={{ position: "relative", width: "100%" }}>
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
            background: "linear-gradient(to top, var(--bg) 0%, transparent 60%)",
          }}
        />
        <div className="watch-side-gradient" style={{ position: "absolute", inset: 0 }} />

        {/* Content over backdrop */}
        <div className="watch-content">
          <h1
            className="watch-title"
            style={{
              color: "var(--text)",
              fontWeight: 600,
              marginBottom: "16px",
              lineHeight: 1.1,
            }}
          >
            {movie.title}
          </h1>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <span style={{ color: "var(--accent)", fontWeight: 700 }}>
              ★ {movie.vote_average?.toFixed(1)}
            </span>
            <span style={{ color: "var(--text)" }}>{movie.release_date?.slice(0, 4)}</span>
            {/* Only show a badge TMDB actually tells us about */}
            {movie.adult && (
              <span
                style={{
                  border: "1px solid var(--text-dim)",
                  borderRadius: "4px",
                  padding: "2px 8px",
                  fontSize: "12px",
                  color: "var(--text)",
                }}
              >
                18+
              </span>
            )}
          </div>

          <p
            className="watch-overview"
            style={{ color: "var(--text)", lineHeight: 1.6, marginBottom: "24px" }}
          >
            {movie.overview}
          </p>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              className="hero-btn"
              onClick={() => setShowTrailer(true)}
              disabled={!trailer}
              style={{
                ...baseButton,
                border: "none",
                background: trailer ? "var(--accent)" : "var(--border)",
                color: trailer ? "var(--accent-ink)" : "var(--text-dim)",
                cursor: trailer ? "pointer" : "not-allowed",
              }}
            >
              <svg {...iconProps} fill="currentColor" stroke="none">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
              </svg>
              {trailer ? "Play trailer" : "No trailer available"}
            </button>

            <button
              className="hero-btn"
              onClick={() => router.back()}
              style={{
                ...baseButton,
                background: "rgba(var(--bg-rgb), 0.65)",
                border: "1px solid rgba(243,239,230,0.35)",
                color: "var(--text)",
                cursor: "pointer",
              }}
            >
              <svg {...iconProps}>
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              Back
            </button>

            <button
              className="hero-btn"
              onClick={handleMarkAsWatched}
              disabled={markedWatched}
              style={{
                ...baseButton,
                background: "rgba(var(--bg-rgb), 0.65)",
                border: `1px solid ${markedWatched ? "var(--accent)" : "rgba(243,239,230,0.35)"}`,
                color: markedWatched ? "var(--accent)" : "var(--text)",
                cursor: markedWatched ? "default" : "pointer",
              }}
            >
              {markedWatched && (
                <svg {...iconProps}>
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              )}
              {markedWatched ? "Watched" : "Mark as watched"}
            </button>
          </div>
        </div>
      </div>

      {/* Cast section */}
      {cast.length > 0 && (
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <h2
            style={{
              color: "var(--text)",
              fontSize: "24px",
              fontWeight: 600,
              marginBottom: "20px",
            }}
          >
            Cast &amp; crew
          </h2>
          <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
            {cast.map((person) => (
              <div key={person.id} style={{ textAlign: "center", width: "90px" }}>
                <div
                  style={{
                    width: "90px",
                    height: "90px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "var(--border)",
                    marginBottom: "8px",
                  }}
                >
                  {person.profile_path && (
                    <img
                      src={`${IMAGE_URL}/w200${person.profile_path}`}
                      alt=""
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  )}
                </div>
                <p style={{ color: "var(--text)", fontSize: "13px", fontWeight: 600 }}>
                  {person.name}
                </p>
                <p style={{ color: "var(--text-dim)", fontSize: "12px" }}>
                  {person.character}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Similar movies */}
      {similar.length > 0 && (
        <div className="page-x" style={{ paddingBottom: "64px" }}>
          <h2
            style={{
              color: "var(--text)",
              fontSize: "24px",
              fontWeight: 600,
              marginBottom: "20px",
            }}
          >
            More like this
          </h2>
          <div
            style={{
              display: "flex",
              gap: "8px",
              overflowX: "auto",
              paddingTop: "6px",
              paddingBottom: "12px",
            }}
          >
            {similar.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}