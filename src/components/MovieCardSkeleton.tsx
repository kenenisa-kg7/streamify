// Placeholder that matches the shape of MovieCard / TVCard:
// a framed card with a 2:3 poster area and two short text lines underneath.
export default function MovieCardSkeleton() {
  return (
    <div
      className="skeleton-pulse"
      style={{
        width: "160px",
        flexShrink: 0,
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          aspectRatio: "2 / 3",
          background: "var(--border)",
        }}
      />
      <div style={{ padding: "10px 10px 12px" }}>
        <div
          style={{
            width: "80%",
            height: "13px",
            borderRadius: "4px",
            background: "var(--border)",
          }}
        />
        <div
          style={{
            width: "45%",
            height: "12px",
            borderRadius: "4px",
            background: "var(--border)",
            marginTop: "6px",
          }}
        />
      </div>
    </div>
  );
}