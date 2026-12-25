import { useState } from "react";
import { Link, useLoaderData } from "react-router";
import type { LinksFunction, LoaderFunctionArgs, MetaFunction } from "react-router";
import { Ticker } from "~/components/Ticker";
import { ProductCard } from "~/components/ProductCard";
import { CategoryTabs } from "~/components/CategoryTabs";
import {
  HOMEPAGE_PRODUCTS_QUERY,
  HOMEPAGE_FALLBACK_QUERY,
  ALL_PRODUCTS_QUERY,
} from "~/graphql/ProductQuery";
import { createContext } from "~/lib/hydrogen.server";
import homeStyles from "~/styles/home.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: homeStyles },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;800&display=swap",
  },
];

const socialImage = "https://www.metalposters.pk/images/metal-posters-social.jpg";

export const meta: MetaFunction = () => [
  { title: "MetalPosters — Premium Metal Prints" },
  { name: "robots", content: "max-image-preview:large" },
  { property: "og:image", content: socialImage },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:type", content: "image/jpeg" },
  {
    property: "og:image:alt",
    content: "BMW M3, Toyota Mark X and Mercedes AMG metal posters displayed on a wall",
  },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:image", content: socialImage },
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "WebPage",
      url: "https://www.metalposters.pk/",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://www.metalposters.pk/images/metal-posters-pakistan.jpg",
        width: 1200,
        height: 1200,
      },
    },
  },
];

export async function loader({ request }: LoaderFunctionArgs) {
  const { storefront } = createContext(request);
  let products: any[] = [];

  // Load from "all" collection first for category diversity
  try {
    const { collection } = await storefront.query(HOMEPAGE_FALLBACK_QUERY, {
      variables: { count: 48 },
    });
    products = collection?.products?.nodes ?? [];
  } catch {
    // no "all" collection
  }

  // Try bestsellers if "all" didn't work
  if (products.length === 0) {
    try {
      const { collection } = await storefront.query(HOMEPAGE_PRODUCTS_QUERY, {
        variables: { count: 48 },
      });
      products = collection?.products?.nodes ?? [];
    } catch {
      // fallback
    }
  }

  // Final fallback: query products directly
  if (products.length === 0) {
    try {
      const result = await storefront.query(ALL_PRODUCTS_QUERY, {
        variables: { first: 48, sortKey: "BEST_SELLING", reverse: false },
      });
      products = result?.products?.nodes ?? [];
    } catch {
      // no products available
    }
  }

  return { products };
}

// ── Size Guide Data ──
const SIZES = [
  { name: "Small", dims: "20×25cm", w: 26, h: 34 },
  { name: "Medium", dims: "30×40cm", w: 34, h: 44 },
  { name: "Large", dims: "40×60cm", w: 42, h: 54 },
  { name: "XL", dims: "60×80cm", w: 50, h: 66 },
  { name: "XXL", dims: "80×120cm", w: 60, h: 80 },
];

const ABOUT_METAL_POSTERS_QNA = [
  {
    question: "What are metal posters made of?",
    answer:
      "Our posters are made from premium-grade aluminium and printed using HD dye-sublimation. The ink is infused into the surface for a vivid, durable finish that resists fading, warping, and everyday scratches.",
  },
  {
    question: "How do I mount a metal poster?",
    answer:
      "Every poster includes a simple magnetic mounting system. Attach the mounting strips to your wall, place the poster, and reposition or swap your artwork whenever you like—without nails or drilled holes.",
  },
  {
    question: "Are metal posters waterproof and fade-resistant?",
    answer:
      "Yes. The aluminium surface and dye-sublimation process make our prints water-resistant and highly resistant to fading. They work well in kitchens and humid rooms, though prolonged direct water exposure should be avoided.",
  },
  {
    question: "Can I turn my own photo or artwork into a poster?",
    answer:
      "Absolutely. Upload your photo, artwork, or design through our custom poster service. Our team checks the file and prepares it for a sharp, colour-rich print on metal.",
  },
];

export default function Homepage() {
  const { products } = useLoaderData<typeof loader>();
  const [activeTab, setActiveTab] = useState("All");

  const filtered =
    activeTab === "All"
      ? products
      : products.filter(
          (p: any) =>
            p.productType?.toLowerCase().includes(activeTab.toLowerCase()) ||
            p.tags.some((t: string) =>
              t.toLowerCase().includes(activeTab.toLowerCase()),
            ),
        );

  return (
    <>
      <div className="mp-home">
        <section aria-labelledby="hero-heading">
          <div className="copy">
            <div className="tag">Premium aluminium prints　 /　 Pakistan</div>
            <h1 id="hero-heading">Your Walls.<br /><b>Redefined.</b></h1>
            <p>HD prints on brushed aluminium.<br />Magnetic mounting, no drilling.</p>
            <div className="actions">
              <Link to="/collections/all">Shop all posters ↗</Link>
              <Link to="/pages/custom-poster">Custom order</Link>
            </div>
          </div>
          <img
            className="scene"
            src="/images/hero.webp"
            srcSet="/images/hero-small.webp 864w, /images/hero.webp 1716w"
            sizes="(max-width: 714px) 158vw, (max-width: 900px) 1124px, 100vw"
            width={1716}
            height={916}
            alt="BMW M3, ZEE MR 75 and BKB 63 metal prints on a stone ledge"
            fetchPriority="high"
          />
        </section>
        <ul aria-label="Poster features">
          <li>1 mm aluminium</li>
          <li>Magnetic mounting</li>
          <li>Made in Pakistan</li>
        </ul>
      </div>

      <Ticker />

      {/* ─── C. BESTSELLERS ─── */}
      <section className="bestsellers-section" style={{ padding: "48px 32px" }}>
        {/* Section header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: 28,
            borderBottom: "2px solid var(--steel)",
            paddingBottom: 12,
          }}
        >
          <div className="bestsellers-title">
            <h2
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                fontSize: "clamp(20px, 5.8vw, 36px)",
                letterSpacing: -0.5,
                color: "var(--white)",
              }}
            >
              BESTSELLERS
            </h2>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 12,
                color: "var(--muted)",
              }}
            >
              {String(filtered.length).padStart(2, "0")} products
            </span>
          </div>
          <Link
            to="/collections/all"
            style={{
              fontSize: 11,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: "var(--copper)",
              fontWeight: 600,
              textDecoration: "none",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            VIEW ALL →
          </Link>
        </div>

        <CategoryTabs activeTab={activeTab} onChange={setActiveTab} />

        {/* Product grid — max 4 on homepage */}
        <div
          className="product-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
          }}
        >
          {filtered.slice(0, 4).map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filtered.length > 4 && (
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <Link
              to="/collections/all"
              style={{
                display: "inline-block",
                border: "1.5px solid var(--copper)",
                color: "var(--copper)",
                padding: "14px 40px",
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: 2,
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              SEE ALL {filtered.length} PRODUCTS →
            </Link>
          </div>
        )}
      </section>

      <section className="print-banner" aria-labelledby="print-banner-heading">
        <div className="print-banner-art">
          {/* Replace this placeholder with a 1200 x 600 product photo. */}
          <img
            src="/stacked-metal-posters.webp"
            width="1200"
            height="600"
            alt="Stacked metal prints with polished aluminium edges"
            loading="lazy"
          />
        </div>
        <h2 id="print-banner-heading">
          REAL METAL. <span>REAL QUALITY.</span>
        </h2>
        <div className="print-banner-stats">
          <div>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="14" />
              <path d="M16 7v9l6 5" />
            </svg>
            <strong>48H</strong>
            <span>PRINT TIME</span>
          </div>
          <div>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M1 10 16 3l15 7-15 7zM1 16l15 7 15-7M1 22l15 7 15-7" />
            </svg>
            <strong>50+</strong>
            <span>DESIGNS</span>
          </div>
        </div>
        <Link to="/collections/all" className="print-banner-shop">
          SHOP NOW
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12h19m-7-7 7 7-7 7" />
          </svg>
        </Link>
      </section>

      {/* ─── E. ABOUT METAL POSTERS Q&A ─── */}
      <section className="homepage-qna" aria-labelledby="about-metal-posters-title">
        <div className="homepage-qna-intro">
          <span className="homepage-qna-eyebrow">THE ESSENTIALS</span>
          <h2 id="about-metal-posters-title">About Metal Posters</h2>
          <p>
            Everything you need to know about the material, finish, mounting,
            and custom artwork.
          </p>
          <Link to="/pages/faq" className="homepage-qna-link">
            VIEW ALL QUESTIONS →
          </Link>
        </div>

        <div className="homepage-qna-list">
          {ABOUT_METAL_POSTERS_QNA.map((item, index) => (
            <details className="homepage-qna-item" key={item.question} open={index === 0}>
              <summary>
                <span>{item.question}</span>
                <span className="homepage-qna-icon" aria-hidden="true">+</span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ─── F. SIZE GUIDE STRIP ─── */}
      <section
        className="size-guide"
        style={{
          display: "flex",
          background: "var(--card)",
          borderTop: "1px solid #444",
          borderBottom: "1px solid #444",
        }}
      >
        {SIZES.map((size, i) => (
          <div
            key={size.name}
            className="size-guide-item"
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "18px 24px",
              borderRight: i < SIZES.length - 1 ? "1px solid #444" : "none",
            }}
          >
            <div
              className="size-guide-swatch"
              style={{
                width: size.w,
                height: size.h,
                background: "var(--muted)",
                border: "1.5px solid #555",
                flexShrink: 0,
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--steel)",
                }}
              >
                {size.name}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 11,
                  color: "var(--muted)",
                }}
              >
                {size.dims}
              </div>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
