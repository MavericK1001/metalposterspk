import { useRef, useState } from "react";
import { Link, NavLink, Form, useMatch } from "react-router";
import { useRootLoaderData } from "~/root";

const NAV_LINKS = [
  { label: "All", to: "/collections/all" },
  { label: "Anime", to: "/collections/anime-posters" },
  { label: "Cars", to: "/collections/car-posters" },
  { label: "Islamic", to: "/collections/islamic-posters" },
  { label: "Motivational", to: "/collections/motivational-metal-poster" },
  { label: "Custom Print", to: "/pages/custom-poster" },
  { label: "Custom Shoot", to: "/pages/custom-shoot-posters" },
];

export function Nav() {
  const isHome = useMatch("/") !== null;
  const data = useRootLoaderData();
  const cartCount = data?.cart?.totalQuantity ?? 0;
  const [mobileOpen, setMobileOpen] = useState(false);

  function openCart() {
    window.dispatchEvent(new CustomEvent("open-cart"));
  }

  if (isHome) return <HomeNav cartCount={cartCount} onCart={openCart} />;

  return (
    <nav
      className="main-nav"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        width: "100%",
        height: 56,
        background: "var(--ink)",
        borderBottom: "3px solid var(--copper)",
        display: "flex",
        alignItems: "stretch",
      }}
    >
      {/* Hamburger (mobile only) */}
      <button
        type="button"
        className="nav-hamburger"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        <span />
        <span />
        <span />
      </button>

      {/* Logo */}
      <Link
        to="/"
        className="nav-logo-clip nav-logo"
        style={{
          background: "var(--copper)",
          display: "flex",
          alignItems: "center",
          paddingLeft: 24,
          paddingRight: 44,
          textDecoration: "none",
        }}
      >
        <span
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 700,
            color: "var(--white)",
            whiteSpace: "nowrap",
          }}
        >
          METAL/POSTERS
        </span>
      </Link>

      {/* Nav links */}
      <div className={`nav-links ${mobileOpen ? "nav-links-open" : ""}`}>
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className="nav-link"
            onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              letterSpacing: 1,
              textTransform: "uppercase" as const,
              color: isActive ? "var(--copper)" : "var(--steel)",
              textDecoration: "none",
              borderRight: "1px solid #222",
              background: "transparent",
              transition: "color 0.12s, background 0.12s",
            })}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              if (!el.classList.contains("active")) {
                el.style.color = "var(--white)";
                el.style.background = "#2B2B2B";
              }
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              if (!el.classList.contains("active")) {
                el.style.color = "var(--steel)";
                el.style.background = "transparent";
              }
            }}
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Search */}
      <div className="nav-search">
        <Form
          action="/search"
          style={{ display: "flex", alignItems: "center" }}
        >
          <input
            name="q"
            type="text"
            placeholder="// search..."
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              color: "var(--steel)",
              width: 160,
            }}
          />
        </Form>
      </div>

      {/* Cart button */}
      <button
        type="button"
        className="nav-cart-btn"
        onClick={openCart}
        style={{
          background: "var(--copper)",
          color: "white",
          border: "none",
          padding: "0 24px",
          height: "100%",
          fontFamily: "'Inter', sans-serif",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: 1,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        CART
        {cartCount > 0 && (
          <span
            style={{
              background: "var(--ink)",
              borderRadius: 2,
              padding: "1px 5px",
              fontSize: 10,
            }}
          >
            {cartCount}
          </span>
        )}
      </button>
    </nav>
  );
}

function HomeNav({
  cartCount,
  onCart,
}: {
  cartCount: number;
  onCart: () => void;
}) {
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);

  function dismiss() {
    (panel === "search" ? searchButton : menuButton).current?.focus();
    setPanel(null);
  }

  return (
    <div className="mp-home mp-header">
      <header
        onKeyDown={(event) => {
          if (event.key === "Escape" && panel) dismiss();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setPanel(null);
        }}
      >
        <Link
          className="brand"
          to="/"
          aria-label="Metal Posters home"
          onClick={() => setPanel(null)}
        >
          <img src="/metalposters-white.svg" width={1328} height={448} alt="" />
          <span>
            Metal<b>/</b>Posters
          </span>
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="menu"
          aria-controls="mp-nav"
          aria-expanded={panel === "menu"}
          onClick={() => setPanel(panel === "menu" ? null : "menu")}
        >
          Menu
        </button>
        <nav id="mp-nav" aria-label="Shop">
          {NAV_LINKS.map(({ label, to }) => (
            <Link key={to} to={to} onClick={() => setPanel(null)}>
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          ref={searchButton}
          aria-label="Search"
          aria-expanded={panel === "search"}
          onClick={() => setPanel(panel === "search" ? null : "search")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="7.5" />
            <path d="M16 16L22 22" />
          </svg>
        </button>
        <button
          type="button"
          className="bag"
          aria-label={`Cart, ${cartCount} items`}
          onClick={() => {
            setPanel(null);
            onCart();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7H20L21 22H3Z M9 9V5a3 3 0 0 1 6 0v4" />
          </svg>
          <span>Cart ({cartCount})</span>
          {cartCount > 0 && <small>{cartCount}</small>}
        </button>
        {panel === "search" && (
          <Form
            role="search"
            className="mp-search"
            method="get"
            action="/search"
          >
            <input
              type="search"
              name="q"
              aria-label="Search posters"
              placeholder="Search posters..."
              autoFocus
              required
            />
            <button type="submit">Search</button>
          </Form>
        )}
      </header>
    </div>
  );
}
