import tmdb from "@/lib/tmdb";
import { Movie } from "@/types";

// history must be newest first (your backend already sorts it that way)
export async function getRecommendations(history: { movieId: number }[]): Promise<Movie[]> {
  const watched = new Set(history.map((item) => item.movieId));
  const seeds = history.slice(0, 5);

  // allSettled: one failed request doesn't lose the others
  const results = await Promise.allSettled(
    seeds.map((item) => tmdb.get(`/movie/${item.movieId}/recommendations`))
  );

  const scores = new Map<number, { movie: Movie; count: number }>();

  for (const result of results) {
    if (result.status !== "fulfilled") continue;

    for (const movie of result.value.data.results as Movie[]) {
      if (watched.has(movie.id) || !movie.poster_path) continue;
      const count = (scores.get(movie.id)?.count ?? 0) + 1;
      scores.set(movie.id, { movie, count });
    }
  }

  // Most often suggested first, then highest rated
  return [...scores.values()]
    .sort((a, b) => b.count - a.count || b.movie.vote_average - a.movie.vote_average)
    .slice(0, 20)
    .map((entry) => entry.movie);
}