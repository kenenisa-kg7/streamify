"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import TVCard from "@/components/TVCard";
import { TVShow, Video, Cast } from "@/types";
import {
  getTVDetails,
  getTVVideos,
  getTVCredits,
  getSimilarTV,
  IMAGE_URL,
} from "@/lib/tmdb";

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

export default function TVWatchPage() {
  const params = useParams();
  const router = useRouter();
  const showId = Number(params.id);

  const [show, setShow] = useState<TVShow | null>(null);
  const [trailer, setTrailer] = useState<Video | null>(null);
  const [cast, setCast] = useState<Cast[]>([]);
  const [similar, setSimilar] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    if (!showId) return;

    const fetchShowData = async () => {
      try {
        const [details, videos, credits, similarShows] = await Promise.all([
          getTVDetails(showId),
          getTVVideos(showId),
          getTVCredits(showId),
          getSimilarTV(showId),
        ]);

        setShow(details.data);

        const officialTrailer = videos.data.results.find(
          (v: Video) => v.type === "Trailer" && v.site === "YouTube"
        );
        setTrailer(officialTrailer || null);

        setCast(credits.data.cast.slice(0, 6));
        setSimilar(similarShows.data.results.slice(0, 5));

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch TV show details:", err);
        setLoading(false);
      }
    };

    fetchShowData();
  }, [showId]);

  // Escape closes the trailer
  useEffect(() => {
    if (!showTrailer) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowTrailer(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showTrailer]);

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

  if (!show) {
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
        <p style={{ color: "var(--danger)", fontSize: "18px" }}>Show not found.</p>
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
        <Link href="/tv" aria-label="Streamify TV shows" style={{ textDecoration: "none" }}>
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
              title={`${show.name} trailer`}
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
            backgroundImage: show.backdrop_path
              ? `url(${IMAGE_URL}/original${show.backdrop_path})`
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
            {show.name}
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
              ★ {show.vote_average?.toFixed(1)}
            </span>
            <span style={{ color: "var(--text)" }}>{show.first_air_date?.slice(0, 4)}</span>
          </div>

          <p
            className="watch-overview"
            style={{ color: "var(--text)", lineHeight: 1.6, marginBottom: "24px" }}
          >
            {show.overview}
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

      {/* Similar shows */}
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
            {similar.map((s) => (
              <TVCard key={s.id} show={s} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}