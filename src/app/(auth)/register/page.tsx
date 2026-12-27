"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerUser, saveAuth } from "@/lib/auth";
import DemoNotice from "@/components/DemoNotice";

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px 16px",
  background: "var(--bg)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  color: "var(--text)",
  fontSize: "16px",
};

const labelStyle: React.CSSProperties = {
  color: "var(--text-dim)",
  fontSize: "13px",
  marginBottom: "6px",
  display: "block",
};

// Tailwind focus classes (inline styles can't express :focus)
const inputFocus =
  "focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const { token, user } = await registerUser(name, email, password);
      saveAuth(token, user);
      router.push("/profiles");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: "48px",
          width: "100%",
          maxWidth: "980px",
        }}
      >
        {/* Left: what this is */}
        <section style={{ flex: "1 1 320px", maxWidth: "440px" }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <span className="wordmark" style={{ fontSize: "30px", color: "var(--text)" }}>
              Stream<em>ify</em>
            </span>
          </Link>

          <h1
            style={{
              color: "var(--text)",
              fontSize: "34px",
              fontWeight: 600,
              lineHeight: 1.15,
              margin: "28px 0 16px",
            }}
          >
            Start your own watch list.
          </h1>

          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              color: "var(--text-dim)",
              fontSize: "15px",
              lineHeight: 1.5,
            }}
          >
            <li>Browse trending movies and TV shows.</li>
            <li>Save titles to My List and Favorites.</li>
            <li>Give each person in the house their own profile.</li>
          </ul>

          <p
            style={{
              color: "var(--text-dim)",
              fontSize: "12px",
              lineHeight: 1.5,
              marginTop: "32px",
            }}
          >
            Movie data and images are provided by TMDB. This product uses the TMDB
            API but is not endorsed or certified by TMDB.
          </p>
        </section>

        {/* Right: sign-up card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            flex: "1 1 340px",
            maxWidth: "430px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            padding: "36px 32px",
          }}
        >
          <h2
            style={{
              color: "var(--text)",
              fontSize: "26px",
              fontWeight: 600,
              marginBottom: "20px",
            }}
          >
            Create an account
          </h2>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              style={{
                background: "rgba(229, 96, 77, 0.12)",
                border: "1px solid var(--danger)",
                color: "var(--text)",
                padding: "12px 16px",
                borderRadius: "var(--radius)",
                marginBottom: "20px",
                fontSize: "14px",
              }}
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {/* Name */}
            <div>
              <label htmlFor="name" style={labelStyle}>
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputFocus}
                style={inputStyle}
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" style={labelStyle}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputFocus}
                style={inputStyle}
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" style={labelStyle}>
                Password (at least 6 characters)
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputFocus}
                  style={{ ...inputStyle, paddingRight: "72px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                  style={{
                    position: "absolute",
                    right: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-dim)",
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" style={labelStyle}>
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputFocus}
                style={inputStyle}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "14px",
                background: loading ? "var(--border)" : "var(--accent)",
                color: loading ? "var(--text-dim)" : "var(--accent-ink)",
                border: "none",
                borderRadius: "var(--radius)",
                fontSize: "16px",
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                marginTop: "4px",
              }}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p
            style={{
              color: "var(--text-dim)",
              fontSize: "15px",
              textAlign: "center",
              marginTop: "24px",
            }}
          >
            Already have an account?{" "}
            <Link
              href="/login"
              style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}
            >
              Sign in
            </Link>
          </p>

          {/* Honest notice: this is a student project */}
          <DemoNotice variant="inline" />
        </motion.div>
      </div>
    </main>
  );
}