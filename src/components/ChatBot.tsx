"use client";

import { useState } from "react";
import Link from "next/link";
import { getToken } from "@/lib/auth";
import { searchMovies, IMAGE_URL } from "@/lib/tmdb";
import { Movie } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type Message = { role: "user" | "model"; text: string; movies?: Movie[] };

// Turn the AI's titles into real TMDB movies
async function findMovies(picks: { title: string; year?: number }[]): Promise<Movie[]> {
  const results = await Promise.allSettled(picks.map((p) => searchMovies(p.title)));
  const movies = new Map<number, Movie>();

  results.forEach((result, i) => {
    if (result.status !== "fulfilled") return;
    const list: Movie[] = result.value.data.results;
    const match =
      list.find((m) => m.release_date?.startsWith(String(picks[i].year))) ?? list[0];
    if (match?.poster_path) movies.set(match.id, match);
  });

  return [...movies.values()];
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const history: Message[] = [...messages, { role: "user", text }];
    setMessages(history);
    setInput("");
    setError("");
    setSending(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        // Only the last 5 messages, with movie names so follow-ups make sense
        body: JSON.stringify({
          messages: history.slice(-5).map((m) => ({
            role: m.role,
            text: [m.text, ...(m.movies ?? []).map((movie) => movie.title)]
              .join(", ")
              .slice(0, 500),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      const movies = await findMovies(data.movies);
      setMessages([...history, { role: "model", text: data.reply || "Here you go.", movies }]);
    } catch (err) {
      setMessages(messages);
      setInput(text);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  const buttonStyle = {
    background: "#e50914", color: "#fff", border: "none",
    fontWeight: 700, cursor: "pointer",
  };

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 150 }}>
      {open && (
        <div style={{
          width: "min(360px, calc(100vw - 32px))", height: "min(520px, 70vh)",
          display: "flex", flexDirection: "column", marginBottom: 12,
          background: "#1f1f1f", border: "1px solid #444", borderRadius: 10,
          color: "#fff", fontSize: 14,
        }}>
          <div style={{ padding: 12, borderBottom: "1px solid #444" }}>
            <strong>Movie assistant</strong>
            <p style={{ color: "#9ca3af", fontSize: 12 }}>
              AI can be wrong. Don&apos;t share personal details.
            </p>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 12 }}>
            {messages.length === 0 && (
              <p style={{ color: "#9ca3af" }}>Try: “Something funny from the 2000s”</p>
            )}
            {messages.map((m, i) => (
              <div key={i} style={{ marginBottom: 12, textAlign: m.role === "user" ? "right" : "left" }}>
                <p style={{
                  display: "inline-block", padding: "8px 12px", borderRadius: 8,
                  background: m.role === "user" ? "#e50914" : "#333",
                }}>
                  {m.text}
                </p>
                {!!m.movies?.length && (
                  <div style={{ display: "flex", gap: 8, overflowX: "auto", marginTop: 8 }}>
                    {m.movies.map((movie) => (
                      <Link key={movie.id} href={`/watch/${movie.id}`} style={{ flex: "0 0 80px" }}>
                        <img
                          src={`${IMAGE_URL}/w200${movie.poster_path}`}
                          alt={movie.title}
                          title={movie.title}
                          style={{ width: 80, borderRadius: 4 }}
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && <p style={{ color: "#9ca3af" }}>Thinking...</p>}
            {error && <p style={{ color: "#ff6b6b" }}>{error}</p>}
          </div>

          <form onSubmit={send} style={{ display: "flex", gap: 8, padding: 12 }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              placeholder="Ask for a movie..."
              aria-label="Message"
              style={{
                flex: 1, minWidth: 0, padding: 10, borderRadius: 6,
                background: "#333", color: "#fff", border: "1px solid #555",
              }}
            />
            <button type="submit" disabled={sending} style={{ ...buttonStyle, padding: "0 14px", borderRadius: 6 }}>
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        style={{ ...buttonStyle, display: "block", marginLeft: "auto", padding: "14px 18px", borderRadius: 999 }}
      >
        {open ? "Close" : "💬 Ask AI"}
      </button>
    </div>
  );
}