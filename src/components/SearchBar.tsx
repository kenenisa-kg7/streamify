"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { searchMovies, IMAGE_URL } from "@/lib/tmdb";
import { Movie } from "@/types";

export default function SearchBar() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounce: wait 400ms after the user stops typing before actually searching,
  // so we're not firing a request on every single keystroke
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let cancelled = false;

    const timeoutId = setTimeout(() => {
      searchMovies(query)
        .then((res) => {
          // Ignore a slow response that belongs to an older query
          if (cancelled) return;
          setResults(res.data.results.slice(0, 8)); // cap at 8 results for a clean dropdown
        })
        .catch((err) => console.error("Search failed:", err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 400);

    // Cleanup: if the user types again before 400ms passes, cancel the pending search.
    // This is what makes it a "debounce" instead of firing a request per keystroke.
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [query]);

  // Close the dropdown if the user clicks anywhere outside this component
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelectMovie(movieId: number) {
    setExpanded(false);
    setQuery("");
    setResults([]);
    router.push(`/watch/${movieId}`);
  }

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {expanded && (
          <input
            autoFocus
            type="text"
            aria-label="Search movies"
            placeholder="Search movies"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setExpanded(false);
            }}
            className="focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              color: "var(--text)",
              padding: "8px 12px",
              fontSize: "14px",
              width: "min(240px, 45vw)",
            }}
          />
        )}
        <button
          onClick={() => setExpanded((prev) => !prev)}
          aria-label="Search"
          aria-expanded={expanded}
          title="Search"
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--text)",
            padding: "4px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
        </button>
      </div>

      {/* Results dropdown — only shows when expanded AND there's something to show */}
      {expanded && query.trim() && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: "min(360px, calc(100vw - 96px))",
            maxHeight: "400px",
            overflowY: "auto",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            boxShadow: "0 16px 32px rgba(0,0,0,0.45)",
            padding: "8px",
            zIndex: 300,
          }}
        >
          {loading && (
            <p style={{ color: "var(--text-dim)", fontSize: "14px", padding: "12px" }}>
              Searching...
            </p>
          )}

          {!loading && results.length === 0 && (
            <p style={{ color: "var(--text-dim)", fontSize: "14px", padding: "12px" }}>
              No results for &quot;{query}&quot;
            </p>
          )}

          {!loading &&
            results.map((movie) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => handleSelectMovie(movie.id)}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(243,239,230,0.06)")
                }
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                onFocus={(e) =>
                  (e.currentTarget.style.background = "rgba(243,239,230,0.06)")
                }
                onBlur={(e) => (e.currentTarget.style.background = "transparent")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  width: "100%",
                  padding: "8px",
                  borderRadius: "8px",
                  border: "none",
                  background: "transparent",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "40px",
                    height: "60px",
                    flexShrink: 0,
                    background: "var(--border)",
                    borderRadius: "6px",
                    overflow: "hidden",
                  }}
                >
                  {movie.poster_path && (
                    <Image
                      src={`${IMAGE_URL}/w200${movie.poster_path}`}
                      alt=""
                      fill
                      style={{ objectFit: "cover" }}
                      sizes="40px"
                    />
                  )}
                </div>
                <div>
                  <p style={{ color: "var(--text)", fontSize: "14px", fontWeight: 600 }}>
                    {movie.title}
                  </p>
                  <p style={{ color: "var(--text-dim)", fontSize: "12px" }}>
                    {movie.release_date?.slice(0, 4)}
                  </p>
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}