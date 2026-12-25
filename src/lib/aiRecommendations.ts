import { getMovieDetails, searchMovies } from "@/lib/tmdb";
import { Movie } from "@/types";
import { getToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function getAiRecommendations(history: { movieId: number }[]): Promise<Movie[]> {
  if (history.length === 0) return [];

  const watched = new Set(history.map((item) => item.movieId));
  const seeds = history.slice(0, 5);

  // Reuse the last answer in this tab, to save free quota
  const cacheKey = `ai-picks:${seeds.map((s) => s.movieId).join(",")}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  const details = await Promise.all(seeds.map((s) => getMovieDetails(s.movieId)));

  const res = await fetch(`${API_URL}/recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ titles: details.map((d) => d.data.title) }),
  });
  if (!res.ok) throw new Error("AI picks are unavailable");

  const { picks } = await res.json();

  // Look up each suggestion on TMDB to get a real movie and poster
  const found = await Promise.allSettled(
    (picks as { title: string }[]).map((p) => searchMovies(p.title))
  );

  const movies = new Map<number, Movie>();
  for (const result of found) {
    if (result.status !== "fulfilled") continue;
    const movie: Movie | undefined = result.value.data.results[0];
    if (movie?.poster_path && !watched.has(movie.id)) movies.set(movie.id, movie);
  }

  const list = [...movies.values()];
  if (list.length > 0) sessionStorage.setItem(cacheKey, JSON.stringify(list));
  return list;
}