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
          { title: "Trending Now", shows: trending.data.results },
          { title: "Popular Shows", shows: popular.data.results },
          { title: "Top Rated", shows: topRated.data.results },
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
    <main style={{ minHeight: "100vh", background: "#141414" }}>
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
          <p style={{ color: "#e50914", fontSize: "18px" }}>{error}</p>
        </div>
      ) : (
        <div className="page-x" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <h1
            style={{
              color: "#ffffff",
              fontSize: "28px",
              fontWeight: 700,
              marginBottom: "24px",
            }}
          >
            TV Shows
          </h1>

          {rows.map((row) => (
            <div key={row.title} style={{ marginBottom: "40px" }}>
              <h2
                style={{
                  color: "#ffffff",
                  fontSize: "20px",
                  fontWeight: 700,
                  marginBottom: "12px",
                }}
              >
                {row.title}
              </h2>
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  overflowX: "auto",
                  paddingBottom: "12px",
                }}
              >
                {row.shows.map((show) => (
                  <TVCard key={show.id} show={show} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}