import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Form, useLocation } from "react-router";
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
  const data = useRootLoaderData();
  const cartCount = data?.cart?.totalQuantity ?? 0;
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);

  const { key } = useLocation();
  useEffect(() => setPanel(null), [key]);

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
            <NavLink key={to} to={to} onClick={() => setPanel(null)}>
              {label}
            </NavLink>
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
            window.dispatchEvent(new CustomEvent("open-cart"));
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
