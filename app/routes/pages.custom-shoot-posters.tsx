import { Image } from "@shopify/hydrogen";
import { Link, useLoaderData } from "react-router";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { COLLECTION_QUERY } from "~/graphql/ProductQuery";
import { createContext } from "~/lib/hydrogen.server";

export const meta: MetaFunction = () => [
  { title: "Custom Shoot Posters — MetalPosters Pakistan" },
  {
    name: "description",
    content:
      "Turn an original photoshoot into a premium aluminium poster. Creative direction, image refinement, and HD metal printing by MetalPosters Pakistan.",
  },
];

const SHOWCASE_HANDLES = [
  "urban-kiss-metal-poster",
  "whispers-of-white-metal-poster",
  "the-silent-farewell-metal-poster",
  "brushed-lady-art-metal-poster",
  "one-of-a-kind-metal-poster",
  "peace-out-loud-metal-poster",
];

const WHATSAPP_URL =
  "https://wa.me/923309995508?text=Hi!%20I%27d%20like%20to%20plan%20a%20custom%20shoot%20metal%20poster.%20Please%20share%20the%20next%20steps.";

export async function loader({ request }: LoaderFunctionArgs) {
  const { storefront } = createContext(request);
  let products: any[] = [];

  try {
    const result = await storefront.query(COLLECTION_QUERY, {
      variables: {
        handle: "all",
        first: 250,
        sortKey: "MANUAL",
        reverse: false,
      },
    });

    const found = result?.collection?.products?.nodes ?? [];
    const curated = SHOWCASE_HANDLES.map((handle) =>
      found.find((product: any) => product.handle === handle),
    ).filter(Boolean);
    products =
      curated.length >= 3
        ? curated
        : found.filter((product: any) => product.featuredImage).slice(0, 6);
  } catch {
    // The page remains usable if showcase products are temporarily unavailable.
  }

  return { products };
}

const PROCESS = [
  {
    number: "01",
    title: "Shape the concept",
    copy: "Tell us the mood, room, people, and story. We turn the idea into a focused visual direction before the camera comes out.",
  },
  {
    number: "02",
    title: "Create the shoot",
    copy: "We plan the frames around the final metal format, so composition, light, and negative space feel intentional on your wall.",
  },
  {
    number: "03",
    title: "Refine the image",
    copy: "Your selected frame is colour-graded and prepared for aluminium, with a digital proof shared before production.",
  },
  {
    number: "04",
    title: "Print the statement",
    copy: "The approved artwork is transferred to premium brushed aluminium and finished with our magnetic mounting system.",
  },
];

const INCLUDED = [
  "One-to-one concept consultation",
  "Art direction built around your space",
  "Professional image selection and refinement",
  "Metal-ready colour treatment",
  "Digital proof before printing",
  "Premium aluminium poster with magnetic mount",
];

export default function CustomShootPostersPage() {
  const { products } = useLoaderData<typeof loader>();
  const heroProduct = products[0];
  const secondProduct = products[1];
  const thirdProduct = products[2];

  return (
    <main className="shoot-page">
      <section className="shoot-hero">
        <div className="shoot-grain" aria-hidden="true" />
        <div className="shoot-hero-copy">
          <span className="shoot-kicker">METALPOSTERS / PRIVATE STUDIO</span>
          <h1>
            YOUR MOMENT.
            <br />
            <em>MADE ICONIC.</em>
          </h1>
          <p>
            A custom photoshoot, art-directed for one purpose: becoming a
            gallery-grade metal poster that belongs to you and no one else.
          </p>
          <div className="shoot-actions">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              PLAN YOUR SHOOT <span>↗</span>
            </a>
            <a href="#shoot-showcase" className="shoot-secondary-action">
              EXPLORE THE LOOK
            </a>
          </div>
          <div className="shoot-proof">
            <span>01 / ORIGINAL CONCEPT</span>
            <span>02 / PRIVATE PROOF</span>
            <span>03 / METAL FINISH</span>
          </div>
        </div>

        <div className="shoot-hero-art" aria-label="Custom shoot poster preview">
          <div className="shoot-orbit shoot-orbit-one" aria-hidden="true" />
          <div className="shoot-orbit shoot-orbit-two" aria-hidden="true" />
          {heroProduct?.featuredImage ? (
            <div className="shoot-poster shoot-poster-main poster-shine">
              <Image
                data={heroProduct.featuredImage}
                sizes="(max-width: 768px) 72vw, 34vw"
                loading="eager"
              />
              <span>THE SIGNATURE FRAME</span>
            </div>
          ) : (
            <div className="shoot-poster shoot-poster-main shoot-placeholder">
              <span>YOUR FRAME / YOUR STORY</span>
            </div>
          )}
          {secondProduct?.featuredImage && (
            <div className="shoot-poster shoot-poster-side shoot-poster-side-one">
              <Image
                data={secondProduct.featuredImage}
                sizes="18vw"
                loading="eager"
              />
            </div>
          )}
          {thirdProduct?.featuredImage && (
            <div className="shoot-poster shoot-poster-side shoot-poster-side-two">
              <Image
                data={thirdProduct.featuredImage}
                sizes="16vw"
                loading="eager"
              />
            </div>
          )}
        </div>
      </section>

      <section className="shoot-manifesto">
        <span>NOT A TEMPLATE</span>
        <p>
          This is not your photograph dropped into a frame. It is a complete
          visual piece—conceived for metal, composed for your space, and made
          in a single edition that starts with you.
        </p>
      </section>

      <section className="shoot-showcase" id="shoot-showcase">
        <div className="shoot-section-heading">
          <div>
            <span className="shoot-kicker">CURATED VISUAL DIRECTIONS</span>
            <h2>THE EDITORIAL WALL</h2>
          </div>
          <p>
            Portraiture, movement, intimacy, or attitude. These pieces show
            possible visual directions; your final artwork is created from
            your own original shoot.
          </p>
        </div>

        {products.length > 0 ? (
          <div className="shoot-gallery">
            {products.map((product: any, index: number) => (
              <Link
                to={`/products/${product.handle}`}
                className={`shoot-gallery-card shoot-gallery-card-${index + 1}`}
                key={product.id}
              >
                <div className="shoot-gallery-image poster-shine">
                  <Image
                    data={product.featuredImage}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    loading="lazy"
                  />
                  <span className="shoot-gallery-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="shoot-gallery-meta">
                  <span>{product.title}</span>
                  <span>VIEW ARTWORK ↗</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="shoot-gallery-empty">
            <span>YOUR STORY COULD LIVE HERE.</span>
          </div>
        )}
      </section>

      <section className="shoot-process">
        <div className="shoot-process-intro">
          <span className="shoot-kicker">THE PROCESS</span>
          <h2>FROM IDEA TO OBJECT.</h2>
          <p>
            Every decision is made with the final physical piece in mind—not
            just the image on a screen.
          </p>
        </div>
        <div className="shoot-process-list">
          {PROCESS.map((step) => (
            <article key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="shoot-included">
        <div className="shoot-included-copy">
          <span className="shoot-kicker">THE COMMISSION</span>
          <h2>BUILT AROUND YOUR CONCEPT.</h2>
          <p>
            Every custom shoot is quoted individually based on the concept,
            location, people involved, and final poster size. Start with an
            idea—even if it is only a feeling.
          </p>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            REQUEST A PRIVATE QUOTE <span>↗</span>
          </a>
        </div>
        <div className="shoot-included-list">
          {INCLUDED.map((item, index) => (
            <div key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shoot-final-cta">
        <span>ONE IMAGE. ONE WALL. ONE OF ONE.</span>
        <h2>LET&apos;S MAKE SOMETHING<br />WORTH KEEPING.</h2>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          START YOUR CUSTOM SHOOT
        </a>
      </section>
    </main>
  );
}
