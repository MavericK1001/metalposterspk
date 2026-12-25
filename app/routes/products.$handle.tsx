import { Suspense, useEffect, useRef, useState } from "react";
import {
  Await,
  data,
  Link,
  useFetcher,
  useLoaderData,
  useSearchParams,
  type LoaderFunctionArgs,
  type MetaFunction,
  type ShouldRevalidateFunction,
} from "react-router";
import {
  PRODUCT_DETAIL_QUERY,
  PRODUCT_CARD_FRAGMENT,
  MORE_PRODUCT_VARIANTS,
} from "~/graphql/ProductQuery";
import { ProductCard } from "~/components/ProductCard";
import { ProductGallery } from "~/components/ProductGallery";
import { formatMoney, discountPercent } from "~/lib/utils";
import {
  galleryImages,
  productCategory,
  selectionFor,
  sizeInfo,
  variantNumber,
  type DetailProduct,
  type Option,
  type Variant,
} from "~/lib/product";
import { createContext } from "~/lib/hydrogen.server";
import productStyles from "~/styles/product.css?url";

export const links = () => [
  { rel: "stylesheet", href: productStyles },
];

function canonical(handle: string) {
  return "https://www.metalposters.pk/products/" + encodeURIComponent(handle);
}

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  const product = data?.product;
  if (!product) return [{ title: "MetalPosters" }];
  return [
    { title: `${product.title} — MetalPosters` },
    { name: "description", content: product.description.slice(0, 160) },
    { tagName: "link", rel: "canonical", href: canonical(product.handle) },
  ];
};

// Variant changes and history navigation use the variants already in this response.
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}) =>
  !formMethod &&
  currentUrl.pathname === nextUrl.pathname &&
  currentUrl.search !== nextUrl.search
    ? false
    : defaultShouldRevalidate;

const RELATED_QUERY = `#graphql
  query RelatedProducts($productId: ID!) {
    productRecommendations(productId: $productId) {
      ...ProductCard
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export async function loader({ params, request }: LoaderFunctionArgs) {
  const { storefront } = createContext(request);
  const handle = params.handle;
  if (!handle) throw new Response("Not found", { status: 404 });
  const { product } = await storefront.query<{ product: DetailProduct | null }>(
    PRODUCT_DETAIL_QUERY,
    { variables: { handle } },
  );
  if (!product) throw new Response("Not found", { status: 404 });
  const related = storefront
    .query(RELATED_QUERY, { variables: { productId: product.id } })
    .then((res: any) => res.productRecommendations ?? [])
    .catch(() => []);
  let page = product.variants.pageInfo;
  while (page.hasNextPage) {
    const after = page.endCursor;
    if (!after) throw new Response("Incomplete variant data", { status: 502 });
    const result = await storefront.query<{
      product: Pick<DetailProduct, "variants">;
    }>(MORE_PRODUCT_VARIANTS, { variables: { id: product.id, after } });
    const more = result.product.variants;
    if (more.pageInfo.endCursor === after)
      throw new Response("Incomplete variant data", { status: 502 });
    product.variants.nodes.push(...more.nodes);
    page = more.pageInfo;
  }
  return data({ product, related });
}

function SizeGuide({ option }: { option: Option }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Size guide
      </button>
      <dialog ref={dialog} aria-label="Size guide" className="pd-guide">
        <form method="dialog">
          <button>Close ×</button>
        </form>
        <h2>Size guide</h2>
        <dl>
          {option.values.map((value) => {
            const { label, dimensions } = sizeInfo(value);
            return (
              <div key={value}>
                <dt>{label}</dt>
                <dd>{dimensions ?? value}</dd>
              </div>
            );
          })}
        </dl>
      </dialog>
    </>
  );
}

function usePurchase(variant?: Variant) {
  const fetcher = useFetcher<{
    cart?: { checkoutUrl?: string };
    error?: string;
  }>();
  const [failure, setFailure] = useState("");
  useEffect(() => setFailure(""), [variant?.id]);
  const pending = useRef<"buy" | "add" | null>(null);
  const busy = fetcher.state !== "idle";
  useEffect(() => {
    const intent = pending.current;
    if (busy || !intent) return;
    pending.current = null;

    const { cart, error } = fetcher.data ?? {};
    if (error || !cart) {
      setFailure(error || "Unable to update your cart. Please try again.");
      return;
    }
    if (intent === "buy") {
      if (cart.checkoutUrl) window.location.assign(cart.checkoutUrl);
      else setFailure("Checkout is unavailable. Your item is in the cart.");
    } else {
      window.dispatchEvent(new CustomEvent("open-cart", { detail: { cart } }));
    }
  }, [busy, fetcher.data]);
  function submit(intent: "buy" | "add") {
    if (!variant?.availableForSale || busy || pending.current) return;
    setFailure("");
    pending.current = intent;

    fetcher.submit(
      { intent: "add-to-cart", variantId: variant.id, quantity: "1" },
      { method: "post", action: "/cart" },
    );
  }
  const disabled = !variant?.availableForSale || busy;
  return { busy, disabled, failure, submit, pending: pending.current };
}

function PurchaseActions({
  state,
  variant,
}: {
  state: ReturnType<typeof usePurchase>;
  variant?: Variant;
}) {
  const { busy, disabled, failure, submit, pending } = state;
  return (
    <div className="pd-actions" aria-busy={busy}>
      <button type="button" disabled={disabled} onClick={() => submit("add")}>
        {!variant
          ? "Unavailable"
          : !variant.availableForSale
            ? "Sold out"
            : busy && pending === "add"
              ? "Adding…"
              : "Add to cart"}
      </button>
      <button type="button" disabled={disabled} onClick={() => submit("buy")}>
        {busy && pending === "buy" ? "Preparing checkout…" : "Buy now"}
      </button>
      {failure && <p role="alert">{failure}</p>}
    </div>
  );
}

function ProductDetail({ product }: { product: DetailProduct }) {
  const [params, setParams] = useSearchParams();

  const { variant, selected, candidate, nextParams } = selectionFor(
    product,
    params,
  );
  const purchase = usePurchase(variant);
  const photos = galleryImages(product);
  const category = productCategory(product);
  const price = variant?.price;
  const previous = variant?.compareAtPrice;
  const discount = previous && price ? discountPercent(price, previous) : 0;
  const quantity = variant?.quantityAvailable;
  const url = canonical(product.handle);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    url,
    image: [
      ...new Set(
        [variant?.image?.url, ...photos.map((photo) => photo.url)].filter(
          Boolean,
        ),
      ),
    ],
    offers: variant
      ? {
          "@type": "Offer",
          url: url + "?variant=" + variantNumber(variant),
          price: variant.price.amount,
          priceCurrency: variant.price.currencyCode,
          availability: variant.availableForSale
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        }
      : undefined,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <div className="pd-layout">
        <ProductGallery
          key={variant?.image ? variant.id : product.id}
          title={product.title}
          photos={photos}
          selectedUrl={variant?.image?.url}
          category={category}
        />
        <section className="pd-info" aria-labelledby="product-title">
          <Link className="pd-category" to={`/collections/${category.handle}`}>
            {category.title}
          </Link>
          <h1 id="product-title">{product.title}</h1>
          <div className="pd-price" aria-live="polite">
            {price ? (
              <strong>{formatMoney(price)}</strong>
            ) : (
              <span>Combination unavailable</span>
            )}
            {discount > 0 && previous && (
              <>
                <del>{formatMoney(previous)}</del>
                <span>−{discount}%</span>
              </>
            )}
            {variant && !variant.availableForSale && <span>Sold out</span>}
            {variant?.availableForSale &&
              quantity != null &&
              quantity > 0 &&
              quantity <= 10 && <span>Only {quantity} left</span>}
          </div>
          {product.description && (
            <p className="pd-summary">{product.description}</p>
          )}
          {product.options.map((option) => {
            const { name, values } = option;
            const size = name.toLowerCase() === "size";
            if (
              !values.length ||
              (values.length === 1 &&
                values[0].toLowerCase() === "default title")
            )
              return null;
            return (
              <div key={name}>
                <div className="pd-row">
                  <span>{name}</span>
                  {size && <SizeGuide option={option} />}
                </div>
                {values.length === 1 ? (
                  <span>{values[0]}</span>
                ) : (
                  <div
                    className={size ? "pd-options pd-sizes" : "pd-options"}
                    role="group"
                    aria-label={name}
                  >
                    {values.map((value) => {
                      const match = candidate(name, value);
                      const info = size
                        ? sizeInfo(value)
                        : { label: value, dimensions: undefined };
                      const label = info.dimensions
                        ? info.label + " · " + info.dimensions
                        : value;
                      const state = match?.availableForSale
                        ? ""
                        : match
                          ? " (sold out)"
                          : " (unavailable)";
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={selected.get(name) === value}
                          disabled={purchase.busy}
                          aria-label={label + state}
                          title={label + state}
                          data-unavailable={!match?.availableForSale}
                          onClick={() =>
                            setParams(nextParams(name, value), {
                              preventScrollReset: true,
                            })
                          }
                        >
                          {info.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          <PurchaseActions state={purchase} variant={variant} />
          <details>
            <summary>Product details</summary>
            {product.description && <p>{product.description}</p>}
            {variant?.selectedOptions
              .filter((o) => o.value !== "Default Title")
              .map((o) => (
                <p key={o.name}>
                  {o.name}: {o.value}
                </p>
              ))}
          </details>
          <details>
            <summary>Shipping &amp; returns</summary>
            <p>
              Delivery within Pakistan only. Allow 1–2 business days for
              processing and 3–5 business days after dispatch.
            </p>
            <p>
              For damaged or defective items, request a return or exchange
              within 7 days of delivery. Include your order number and photos.
            </p>
            <Link to="/policies/shipping-policy">Shipping policy</Link>
            {" · "}
            <Link to="/policies/refund-policy">Refund policy</Link>
          </details>
        </section>
      </div>
    </>
  );
}

export default function ProductPage() {
  const { product, related } = useLoaderData<typeof loader>();
  return (
    <>
      <ProductDetail key={product.id} product={product} />
      {/* Related Products */}
      <Suspense
        fallback={
          <div
            style={{
              padding: "40px 32px",
              fontFamily: "'Inter', sans-serif",
              fontSize: 13,
              color: "var(--muted)",
            }}
          >
            Loading recommendations...
          </div>
        }
      >
        <Await resolve={related}>
          {(relatedProducts: any[]) =>
            relatedProducts && relatedProducts.length > 0 ? (
              <section
                style={{ background: "var(--bg)", padding: "40px 32px" }}
              >
                <h2
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 700,
                    fontSize: 26,
                    letterSpacing: -0.5,
                    marginBottom: 24,
                    color: "var(--white)",
                  }}
                >
                  YOU MIGHT ALSO LIKE
                </h2>
                <div
                  className="product-grid"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 16,
                  }}
                >
                  {relatedProducts
                    .filter((p: any) => p.id !== product.id)
                    .slice(0, 4)
                    .map((p: any) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                </div>
              </section>
            ) : null
          }
        </Await>
      </Suspense>
    </>
  );
}
