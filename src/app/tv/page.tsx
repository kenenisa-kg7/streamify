"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TVCard from "@/components/TVCard";
import Navbar from "@/components/Navbar";
import RowSkeleton from "@/components/RowSkeleton";
import { TVShow } from "@/types";
import { getTrendingTV, getPopularTV, getTopRatedTV } from "@/lib/tmdb";
import { getToken } from "@/lib/auth";

interface TVRow {
  title: string;
  shows: TVShow[];
}

export default function TVShowsPage() {
  const router = useRouter();

  const [rows, setRows] = useState<TVRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchShows = async () => {
      try {
        const [trending, popular, topRated] = await Promise.all([
          getTrendingTV(),
          getPopularTV(),
          getTopRatedTV(),
        ]);

        setRows([
          { title: "Trending now", shows: trending.data.results },
          { title: "Popular shows", shows: popular.data.results },
          { title: "Top rated", shows: topRated.data.results },
        ]);
      } catch (err) {
        console.error("Failed to fetch TV shows:", err);
        setError("Failed to load TV shows. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchShows();
  }, [router]);

  // The navbar stays visible in every state, so it never vanishes and pops back in.
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar variant="solid" />

      {loading ? (
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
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
            TV shows
          </h1>

          {rows.map((row) => (
            <section key={row.title} style={{ marginBottom: "40px" }}>
              <h2
                style={{
                  color: "var(--text)",
                  fontSize: "20px",
                  fontWeight: 600,
                  marginBottom: "12px",
                }}
              >
                {row.title}
              </h2>
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  overflowX: "auto",
                  paddingTop: "6px",
                  paddingBottom: "12px",
                }}
              >
                {row.shows.map((show) => (
                  <TVCard key={show.id} show={show} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}