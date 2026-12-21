"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import GenreDropdown from "@/components/GenreDropdown";
import { getStoredUser, logout } from "@/lib/auth";
import { clearActiveProfile } from "@/lib/profiles";

interface NavbarProps {
  // "overlay" floats transparently over the hero banner (browse page).
  // "solid" is a normal dark bar that sits at the top of the page content.
  variant?: "overlay" | "solid";
}

interface NavItem {
  href: string;
  label: string;
}

const LINKS_BEFORE_GENRES: NavItem[] = [
  { href: "/browse", label: "Home" },
  { href: "/tv", label: "TV Shows" },
];

const LINKS_AFTER_GENRES: NavItem[] = [
  { href: "/mylist", label: "My List" },
  { href: "/favorites", label: "Favorites" },
];

interface NavLinksProps {
  pathname: string;
  onNavigate?: () => void;
}

// Renders the full link set. Used twice: in the desktop bar and in the mobile menu.
function NavLinks({ pathname, onNavigate }: NavLinksProps) {
  const renderLink = (item: NavItem) => {
    const active = pathname === item.href || pathname.startsWith(item.href + "/");

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        style={{
          color: active ? "#ffffff" : "#e5e5e5",
          fontWeight: active ? 700 : 400,
          fontSize: "14px",
          textDecoration: "none",
        }}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <>
      {LINKS_BEFORE_GENRES.map(renderLink)}
      <GenreDropdown />
      {LINKS_AFTER_GENRES.map(renderLink)}
    </>
  );
}

export default function Navbar({ variant = "solid" }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isOverlay = variant === "overlay";

  const [user, setUser] = useState<{ name: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  function handleLogout() {
    logout();
    // Also forget which profile was active, otherwise the next person to log in
    // on this browser would inherit a profile ID that isn't theirs.
    clearActiveProfile();
    router.push("/login");
  }

  return (
    <header
      style={{
        position: isOverlay ? "fixed" : "relative",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: isOverlay
          ? "linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 100%)"
          : "rgba(0,0,0,0.9)",
      }}
    >
      <nav
        className="nav-bar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
          <Link href="/browse" style={{ textDecoration: "none" }}>
            <h1 style={{ color: "#e50914", fontSize: "24px", fontWeight: 900 }}>
              STREAMIFY
            </h1>
          </Link>

          {/* Desktop links — hidden on small screens by the .nav-links CSS rule */}
          <div className="nav-links">
            <NavLinks pathname={pathname} />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <SearchBar />

          {user && (
            <span className="nav-desktop-only" style={{ color: "#e5e5e5", fontSize: "14px" }}>
              {user.name}
            </span>
          )}

          <button
            className="nav-desktop-only"
            onClick={handleLogout}
            style={{
              background: "transparent",
              border: "1px solid #444",
              borderRadius: "4px",
              color: "#e5e5e5",
              padding: "6px 14px",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>

          {/* Hamburger — only visible on small screens */}
          <button
            className="nav-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            style={{
              background: "transparent",
              border: "1px solid #444",
              borderRadius: "4px",
              color: "#ffffff",
              padding: "4px 10px",
              fontSize: "18px",
              cursor: "pointer",
              alignItems: "center",
            }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile menu — the CSS keeps this hidden on desktop even if menuOpen is true */}
      {menuOpen && (
        <div className="nav-mobile-menu">
          <NavLinks pathname={pathname} onNavigate={() => setMenuOpen(false)} />

          {user && (
            <span style={{ color: "#9ca3af", fontSize: "14px" }}>{user.name}</span>
          )}

          <button
            onClick={handleLogout}
            style={{
              background: "transparent",
              border: "1px solid #444",
              borderRadius: "4px",
              color: "#e5e5e5",
              padding: "8px 14px",
              fontSize: "14px",
              cursor: "pointer",
              alignSelf: "flex-start",
            }}
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
}