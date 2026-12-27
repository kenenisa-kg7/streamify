"use client";

import { useEffect, useRef, useState } from "react";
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
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, sending, open]);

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

      const movies = await findMovies(data.movies ?? []);
      setMessages([...history, { role: "model", text: data.reply || "Here you go.", movies }]);
    } catch (err) {
      setMessages(messages);
      setInput(text);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      style={{ position: "fixed", right: 16, bottom: 16, zIndex: 150 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      {open && (
        <div
          style={{
            width: "min(360px, calc(100vw - 32px))",
            height: "min(520px, 70vh)",
            display: "flex",
            flexDirection: "column",
            marginBottom: 12,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 14,
            boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
            color: "var(--text)",
            fontSize: 14,
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--border)" }}>
            <strong style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 16 }}>
              Movie assistant
            </strong>
            <p style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 2 }}>
              AI can be wrong. Don&apos;t share personal details.
            </p>
          </div>

          <div
            role="log"
            aria-live="polite"
            style={{ flex: 1, overflowY: "auto", padding: 14 }}
          >
            {messages.length === 0 && (
              <p style={{ color: "var(--text-dim)" }}>
                Try: “Something funny from the 2000s”
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                style={{ marginBottom: 14, textAlign: m.role === "user" ? "right" : "left" }}
              >
                <p
                  style={{
                    display: "inline-block",
                    maxWidth: "88%",
                    padding: "8px 12px",
                    borderRadius: 12,
                    textAlign: "left",
                    lineHeight: 1.45,
                    background: m.role === "user" ? "var(--accent)" : "var(--bg)",
                    color: m.role === "user" ? "var(--accent-ink)" : "var(--text)",
                    border: m.role === "user" ? "none" : "1px solid var(--border)",
                  }}
                >
                  {m.text}
                </p>
                {!!m.movies?.length && (
                  <div style={{ display: "flex", gap: 8, overflowX: "auto", marginTop: 8 }}>
                    {m.movies.map((movie) => (
                      <Link
                        key={movie.id}
                        href={`/watch/${movie.id}`}
                        style={{ flex: "0 0 80px" }}
                      >
                        <img
                          src={`${IMAGE_URL}/w200${movie.poster_path}`}
                          alt={movie.title}
                          title={movie.title}
                          loading="lazy"
                          style={{
                            width: 80,
                            borderRadius: 8,
                            border: "1px solid var(--border)",
                            display: "block",
                          }}
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && <p style={{ color: "var(--text-dim)" }}>Thinking...</p>}
            {error && (
              <p role="alert" style={{ color: "var(--danger)" }}>
                {error}
              </p>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={send}
            style={{
              display: "flex",
              gap: 8,
              padding: 12,
              borderTop: "1px solid var(--border)",
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              placeholder="Ask for a movie..."
              aria-label="Message"
              className="focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
              style={{
                flex: 1,
                minWidth: 0,
                padding: 10,
                borderRadius: "var(--radius)",
                background: "var(--bg)",
                color: "var(--text)",
                border: "1px solid var(--border)",
                fontSize: 14,
              }}
            />
            <button
              type="submit"
              disabled={sending}
              style={{
                padding: "0 16px",
                borderRadius: "var(--radius)",
                border: "none",
                background: sending ? "var(--border)" : "var(--accent)",
                color: sending ? "var(--text-dim)" : "var(--accent-ink)",
                fontWeight: 700,
                cursor: sending ? "not-allowed" : "pointer",
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close movie assistant" : "Open movie assistant"}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginLeft: "auto",
          padding: "12px 18px",
          borderRadius: 999,
          border: "none",
          background: "var(--accent)",
          color: "var(--accent-ink)",
          fontWeight: 700,
          fontSize: 14,
          cursor: "pointer",
          boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {open ? (
            <path d="M6 6l12 12M18 6 6 18" />
          ) : (
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5Z" />
          )}
        </svg>
        {open ? "Close" : "Ask AI"}
      </button>
    </div>
  );
}