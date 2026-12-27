"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { TVShow } from "@/types";
import { IMAGE_URL } from "@/lib/tmdb";

interface TVCardProps {
  show: TVShow;
}

export default function TVCard({ show }: TVCardProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [imgError, setImgError] = useState(false);

  const posterUrl =
    show.poster_path && !imgError
      ? `${IMAGE_URL}/w300${show.poster_path}`
      : "/placeholder.png";

  const rating = show.vote_average?.toFixed(1);
  const year = show.first_air_date?.slice(0, 4);
  const active = hovered || focused;

  function openShow() {
    router.push(`/tv/${show.id}`);
  }

  return (
    <div
      role="link"
      tabIndex={0}
      aria-label={show.name}
      onClick={openShow}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter") openShow();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        position: "relative",
        width: "160px",
        flexShrink: 0,
        background: "var(--surface)",
        border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
        borderRadius: "var(--radius)",
        overflow: "hidden",
        cursor: "pointer",
        outline: "none",
        transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s",
        transform: active ? "translateY(-4px)" : "none",
        boxShadow: active ? "0 10px 24px rgba(0,0,0,0.45)" : "none",
      }}
    >
      {/* Poster */}
      <div style={{ position: "relative", width: "100%", aspectRatio: "2 / 3" }}>
        <Image
          src={posterUrl}
          alt={show.name}
          fill
          style={{ objectFit: "cover" }}
          onError={() => setImgError(true)}
          sizes="160px"
        />
      </div>

      {/* Info — always visible, so it also works on touch screens */}
      <div style={{ padding: "10px 10px 12px" }}>
        <p
          style={{
            color: "var(--text)", fontSize: "13px", fontWeight: 600,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}
        >
          {show.name}
        </p>
        <div
          style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginTop: "4px",
          }}
        >
          <span style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 700 }}>
            ★ {rating}
          </span>
          <span style={{ color: "var(--text-dim)", fontSize: "12px" }}>{year}</span>
        </div>
      </div>
    </div>
  );
}