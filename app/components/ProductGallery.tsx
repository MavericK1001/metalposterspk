import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Image } from "@shopify/hydrogen";
import type { Photo } from "~/lib/product";

type GalleryProps = {
  title: string;
  category: { handle: string; title: string };
  photos: Photo[];
  selectedUrl?: string;
};

export function ProductGallery({
  title,
  category,
  photos,
  selectedUrl,
}: GalleryProps) {
  const [active, setActive] = useState(selectedUrl ?? photos[0]?.url);
  const [failed, setFailed] = useState<string[]>([]);
  const [magnified, setMagnified] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const available = photos.filter((p) => !failed.includes(p.url));
  const current = available.find((p) => p.url === active) ?? available[0];
  const alt = current?.altText?.trim() || title;
  const multiple = available.length > 1;
  useEffect(() => {
    const track = rail.current;
    const button = track?.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );
    if (track && button) {
      const top = button.offsetTop;
      if (
        top < track.scrollTop ||
        top + button.offsetHeight > track.scrollTop + track.clientHeight
      )
        track.scrollTop = top;
    }
  }, [current?.url]);
  return (
    <section className="pd-gallery" aria-label="Product images">
      <nav className="pd-crumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/collections/${category.handle}`}>{category.title}</Link>
        <span>/</span>
        <span aria-current="page" title={title}>
          {title}
        </span>
      </nav>
      {multiple && (
        <div
          className="pd-rail"
          data-many={available.length > 3}
          role="group"
          aria-label="Choose image"
          ref={rail}
          onKeyDown={(event) => {
            const target = event.target as HTMLButtonElement;
            const next =
              event.key === "ArrowDown"
                ? target.nextElementSibling
                : event.key === "ArrowUp"
                  ? target.previousElementSibling
                  : null;
            if (next instanceof HTMLButtonElement) {
              event.preventDefault();
              next.focus();
              next.click();
            }
          }}
        >
          {available.map((photo, index) => (
            <button
              type="button"
              key={photo.url}
              aria-pressed={photo.url === current.url}
              aria-label={`View image ${index + 1} of ${available.length}: ${photo.altText || title}`}
              onClick={() => setActive(photo.url)}
            >
              <Image
                data={photo}
                alt=""
                sizes="(max-width:900px) 16vw, 9vw"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
      {current ? (
        <button
          className="pd-stage"
          type="button"
          aria-label={`Enlarge image: ${alt}`}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <Image
            key={current.url}
            data={current}
            alt={alt}
            loading="eager"
            fetchPriority="high"
            sizes={
              multiple
                ? "(max-width:900px) 76vw, 44vw"
                : "(max-width:900px) 92vw, 54vw"
            }
            onError={() => setFailed((prev) => [...prev, current.url])}
          />
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M6 10h8M10 6v8m5 1 6 6" />
          </svg>
        </button>
      ) : (
        <p className="pd-empty">Image unavailable</p>
      )}
      <dialog
        ref={dialog}
        className="pd-zoom"
        aria-label="Enlarged artwork"
        onClose={() => setMagnified(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <form method="dialog">
          <button>Close ×</button>
        </form>
        {current && (
          <div className="pd-pan">
            <button
              type="button"
              aria-label={magnified ? "Zoom out" : "Zoom in"}
              aria-pressed={magnified}
              onClick={() => setMagnified(!magnified)}
            >
              <img loading="lazy" src={current.url} alt={alt} />
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
