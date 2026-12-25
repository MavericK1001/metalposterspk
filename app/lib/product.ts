import { SIZE_DIMENSIONS } from "./utils";

export type Photo = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};
type Money = { amount: string; currencyCode: string };
export type Option = { name: string; values: string[] };
export type Variant = {
  id: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
  selectedOptions: { name: string; value: string }[];
  price: Money;
  compareAtPrice: Money | null;
  image: Photo | null;
};
export type DetailProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  productType: string;
  tags: string[];
  collections: { nodes: { title: string; handle: string }[] };
  images: { nodes: Photo[] };
  options: Option[];
  variants: {
    nodes: Variant[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
};

export function sizeInfo(value: string) {
  const match = value.match(/^([\d.]+)\s*[x×]\s*([\d.]+)\s*\(([^)]+)\)$/i);
  if (match)
    return { label: match[3], dimensions: `${match[1]} × ${match[2]} in` };
  return { label: value, dimensions: SIZE_DIMENSIONS[value] };
}

export function variantNumber(variant: Variant) {
  return variant.id.split("/").pop()!;
}

// Only known option names participate in matching. Preserve campaign parameters.
export function selectionFor(product: DetailProduct, params: URLSearchParams) {
  const variants = product.variants.nodes;
  const id = params.get("variant");
  const byId = variants.find((v) => v.id === id || variantNumber(v) === id);
  const requested = new Map<string, string>();
  params.forEach((value, key) => {
    const option = product.options.find(
      (o) => o.name.toLowerCase() === key.toLowerCase(),
    );
    if (option) requested.set(option.name, value);
  });
  const matches = (v: Variant, values: Map<string, string>) =>
    v.selectedOptions.every(
      ({ name, value }) => !values.has(name) || values.get(name) === value,
    );
  const candidates = variants.filter((v) => matches(v, requested));
  const preferred =
    byId ??
    candidates.find((v) => v.availableForSale) ??
    candidates[0] ??
    variants[0];
  const selected = new Map(
    preferred?.selectedOptions.map((o) => [o.name, o.value]),
  );
  if (!byId) requested.forEach((value, key) => selected.set(key, value));
  const find = (values: Map<string, string>) =>
    variants.find((v) => matches(v, values));
  const variant = id && !byId ? undefined : find(selected);
  function candidate(name: string, value: string) {
    return find(new Map(selected).set(name, value));
  }
  function nextParams(name: string, value: string) {
    const next = new URLSearchParams(params);
    const values = new Map(selected).set(name, value);
    for (const key of Array.from(next.keys())) {
      if (
        product.options.some((o) => o.name.toLowerCase() === key.toLowerCase())
      )
        next.delete(key);
    }
    next.delete("variant");
    const match = find(values);
    if (match) next.set("variant", variantNumber(match));
    values.forEach((val, key) => next.set(key, val));
    return next;
  }
  return { variant, selected, candidate, nextParams };
}

export function productCategory(product: DetailProduct) {
  const links = [
    {
      handle: "car-posters",
      title: "Car Posters",
      tag: /^(cars?|car posters?)$/i,
    },
    { handle: "anime-posters", title: "Anime Posters", tag: /^anime/i },
    { handle: "islamic-posters", title: "Islamic Posters", tag: /^islamic/i },
    {
      handle: "motivational-metal-poster",
      title: "Motivational",
      tag: /^motivational/i,
    },
  ];
  const collections = product.collections.nodes;
  return (
    links
      .map((link) => collections.find((c) => c.handle === link.handle))
      .find(Boolean) ??
    links.find((link) =>
      [product.productType, ...product.tags].some((t) => link.tag.test(t)),
    ) ?? { handle: "all", title: product.productType || "All posters" }
  );
}

export function galleryImages(product: DetailProduct) {
  const photos = new Map<string, Photo>();
  for (const photo of [
    ...product.images.nodes,
    ...product.variants.nodes.map((v) => v.image),
  ]) {
    if (photo?.url && !photos.has(photo.url)) photos.set(photo.url, photo);
  }
  return [...photos.values()];
}
