import type { LoaderFunctionArgs } from "react-router";
import { createContext } from "~/lib/hydrogen.server";

const ORIGIN = "https://www.metalposters.pk";
const PAGES = [
  "/",
  "/blog",
  "/blog/best-wall-art-ideas-for-small-rooms",
  "/blog/brushed-vs-gloss-finish",
  "/blog/how-to-hang-metal-posters-without-drilling",
  "/blog/metal-poster-care-guide",
  "/blog/top-10-music-posters-for-your-studio",
  "/blog/why-metal-posters-beat-framed-prints",
  "/collections/all",
  "/collections/anime-posters",
  "/collections/car-posters",
  "/collections/islamic-posters",
  "/collections/metal-posters",
  "/collections/motivational-metal-poster",
  "/pages/about",
  "/pages/contact",
  "/pages/custom-poster",
  "/pages/custom-shoot-posters",
  "/pages/faq",
  "/pages/how-its-made",
];

const PRODUCT_HANDLES = `#graphql
  query SitemapProducts($after: String) {
    products(first: 250, after: $after, sortKey: ID) {
      nodes { handle }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

type ProductPage = {
  products: {
    nodes: { handle: string }[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
};

export async function loader({ request }: LoaderFunctionArgs) {
  const paths = new Set(PAGES);
  try {
    const { storefront } = createContext(request);
    let after: string | null = null;
    while (true) {
      const result: ProductPage & { errors?: readonly unknown[] } = await storefront.query<ProductPage>(PRODUCT_HANDLES, {
        variables: { after },
      });
      if (result.errors?.length) throw new Error("Incomplete product query");
      const { nodes, pageInfo } = result.products;
      for (const { handle } of nodes) {
        paths.add("/products/" + encodeURIComponent(handle));
      }
      if (!pageInfo.hasNextPage) break;
      if (!pageInfo.endCursor || pageInfo.endCursor === after) {
        throw new Error("Missing or repeated Shopify cursor");
      }
      after = pageInfo.endCursor;
    }
  } catch (error) {
    console.error("Sitemap generation failed", error);
    return new Response("Sitemap temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(paths, (path) => `  <url><loc>${ORIGIN}${path}</loc></url>`),
    "</urlset>",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300",
    },
  });
}
