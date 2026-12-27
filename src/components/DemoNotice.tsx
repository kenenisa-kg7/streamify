// A small, always-visible notice that makes it obvious this is a student project.
// Server-safe: no hooks, so it can be used in both server and client pages.

interface DemoNoticeProps {
  // "banner" = full-width strip at the top of a page
  // "inline" = compact text block for inside a login/register card
  variant?: "banner" | "inline";
}

const TEXT =
  "Student portfolio project. Not affiliated with Netflix. " +
  "Please don't use a password you use elsewhere.";

export default function DemoNotice({ variant = "banner" }: DemoNoticeProps) {
  if (variant === "inline") {
    return (
      <p
        role="note"
        style={{
          marginTop: "16px",
          padding: "10px 12px",
          background: "rgba(255, 255, 255, 0.08)",
          border: "1px solid #444",
          borderRadius: "4px",
          color: "#e5e5e5",
          fontSize: "13px",
          lineHeight: 1.5,
        }}
      >
        {TEXT}
      </p>
    );
  }

  return (
    <div
      role="note"
      style={{
        width: "100%",
        padding: "8px 16px",
        background: "#2a2a2a",
        color: "#e5e5e5",
        fontSize: "13px",
        textAlign: "center",
        lineHeight: 1.4,
      }}
    >
      {TEXT}
    </div>
  );
}