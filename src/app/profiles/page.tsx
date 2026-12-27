"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";
import {
  fetchProfiles,
  createProfile,
  saveActiveProfile,
  Profile,
} from "@/lib/profiles";
import Avatar, { AVATAR_IDS, AVATARS } from "@/components/Avatar";

const AVATAR_OPTIONS = AVATAR_IDS;

const focusRing =
  "focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]";

export default function ProfilesPage() {
  const router = useRouter();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add-profile form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState(AVATAR_OPTIONS[0]);
  const [creating, setCreating] = useState(false);

  // Auth guard + initial load
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    fetchProfiles()
      .then((data) => setProfiles(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load profiles"))
      .finally(() => setLoading(false));
  }, [router]);

  function handleSelectProfile(profile: Profile) {
    saveActiveProfile(profile);
    router.push("/browse");
  }

  async function handleCreateProfile(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!newName.trim()) {
      setError("Profile name is required.");
      return;
    }

    setCreating(true);
    try {
      const profile = await createProfile(newName.trim(), newAvatar);
      setProfiles((prev) => [...prev, profile]);
      setShowAddForm(false);
      setNewName("");
      setNewAvatar(AVATAR_OPTIONS[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create profile");
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <main style={pageStyle}>
        <p style={{ color: "var(--text-dim)", fontSize: "18px" }}>Loading profiles...</p>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <span className="wordmark" style={{ fontSize: "26px", color: "var(--text)", marginBottom: "36px" }}>
        Stream<em>ify</em>
      </span>

      <h1 style={{ color: "var(--text)", fontSize: "36px", fontWeight: 600, marginBottom: "8px" }}>
        Who&apos;s watching?
      </h1>

      {error && (
        <div
          role="alert"
          style={{
            background: "rgba(229, 96, 77, 0.12)",
            border: "1px solid var(--danger)",
            color: "var(--text)",
            padding: "10px 16px",
            borderRadius: "var(--radius)",
            marginTop: "16px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "24px",
          justifyContent: "center",
          marginTop: "40px",
          maxWidth: "700px",
        }}
      >
        {profiles.map((profile) => (
          <button
            key={profile.id}
            onClick={() => handleSelectProfile(profile)}
            className="group"
            style={profileCardStyle}
          >
            <div
              className="border-2 border-[var(--border)] group-hover:border-[var(--accent)] group-focus-visible:border-[var(--accent)]"
              style={avatarCircleStyle}
            >
              <Avatar value={profile.avatar} size={96} />
            </div>
            <span style={{ color: "var(--text)", fontSize: "16px" }}>{profile.name}</span>
          </button>
        ))}

        {/* Add profile tile — only show if under the 5-profile limit */}
        {profiles.length < 5 && (
          <button
            onClick={() => setShowAddForm(true)}
            className="group"
            style={profileCardStyle}
          >
            <div
              className="border-2 border-dashed border-[var(--border)] group-hover:border-[var(--accent)] group-focus-visible:border-[var(--accent)]"
              style={{
                ...avatarCircleStyle,
                background: "transparent",
                fontSize: "32px",
                color: "var(--text-dim)",
              }}
            >
              +
            </div>
            <span style={{ color: "var(--text-dim)", fontSize: "16px" }}>Add profile</span>
          </button>
        )}
      </div>

      {/* Add profile form, shown as a simple inline panel */}
      {showAddForm && (
        <form
          onSubmit={handleCreateProfile}
          style={{
            marginTop: "40px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            padding: "32px",
            borderRadius: "14px",
            width: "100%",
            maxWidth: "400px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <h2 style={{ color: "var(--text)", fontSize: "20px", fontWeight: 600, marginBottom: "4px" }}>
            New profile
          </h2>

          <div>
            <label
              htmlFor="profile-name"
              style={{ color: "var(--text-dim)", fontSize: "13px", display: "block", marginBottom: "6px" }}
            >
              Profile name
            </label>
            <input
              id="profile-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className={focusRing}
              style={{
                width: "100%",
                padding: "14px",
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                color: "var(--text)",
                fontSize: "15px",
              }}
            />
          </div>

          <div
            role="radiogroup"
            aria-label="Choose an avatar"
            style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
          >
            {AVATAR_OPTIONS.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={newAvatar === id}
                aria-label={AVATARS[id].label}
                onClick={() => setNewAvatar(id)}
                style={{
                  padding: "3px",
                  borderRadius: "12px",
                  background: "transparent",
                  border: `2px solid ${newAvatar === id ? "var(--accent)" : "transparent"}`,
                  cursor: "pointer",
                  lineHeight: 0,
                  overflow: "hidden",
                }}
              >
                <span style={{ display: "block", borderRadius: "8px", overflow: "hidden" }}>
                  <Avatar value={id} size={44} />
                </span>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            <button
              type="submit"
              disabled={creating}
              style={{
                flex: 1,
                padding: "12px",
                background: creating ? "var(--border)" : "var(--accent)",
                color: creating ? "var(--text-dim)" : "var(--accent-ink)",
                border: "none",
                borderRadius: "var(--radius)",
                fontWeight: 700,
                cursor: creating ? "not-allowed" : "pointer",
              }}
            >
              {creating ? "Creating..." : "Create"}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              style={{
                flex: 1,
                padding: "12px",
                background: "transparent",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "var(--bg)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 24px",
};

const profileCardStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "10px",
  background: "transparent",
  border: "none",
  cursor: "pointer",
};

const avatarCircleStyle: React.CSSProperties = {
  width: "100px",
  height: "100px",
  borderRadius: "16px",
  background: "var(--surface)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
};