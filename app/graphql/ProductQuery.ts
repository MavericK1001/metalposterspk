export const PRODUCT_CARD_FRAGMENT = `#graphql
  fragment ProductCard on Product {
    id
    title
    handle
    productType
    tags
    priceRange {
      minVariantPrice { amount currencyCode }
    }
    compareAtPriceRange {
      minVariantPrice { amount currencyCode }
    }
    featuredImage {
      url
      altText
      width
      height
    }
    images(first: 2) {
      nodes {
        url
        altText
        width
        height
      }
    }
    variants(first: 1) {
      nodes { id availableForSale quantityAvailable }
    }
  }
`;

const DETAIL_VARIANTS = `#graphql
  fragment DetailVariants on ProductVariantConnection {
    pageInfo { hasNextPage endCursor }
    nodes {
      id availableForSale quantityAvailable
      price { amount currencyCode }
      compareAtPrice { amount currencyCode }
      selectedOptions { name value }
      image { url altText width height }
    }
  }
`;

export const PRODUCT_DETAIL_QUERY = `#graphql
  query ProductDetail($handle: String!) {
    product(handle: $handle) {
      id handle title description productType tags
      collections(first: 20) { nodes { handle title } }
      images(first: 250) { nodes { url altText width height } }
      options { name values }
      variants(first: 250) { ...DetailVariants }
    }
  }
  ${DETAIL_VARIANTS}
`;

export const MORE_PRODUCT_VARIANTS = `#graphql
  query MoreProductVariants($id: ID!, $after: String!) {
    product(id: $id) {
      variants(first: 250, after: $after) { ...DetailVariants }
    }
  }
  ${DETAIL_VARIANTS}
`;

export const HOMEPAGE_PRODUCTS_QUERY = `#graphql
  query HomepageProducts($count: Int!) {
    collection(handle: "bestsellers") {
      products(first: $count) {
        nodes {
          ...ProductCard
        }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const HOMEPAGE_FALLBACK_QUERY = `#graphql
  query HomepageFallback($count: Int!) {
    collection(handle: "all") {
      products(first: $count) {
        nodes {
          ...ProductCard
        }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const COLLECTION_QUERY = `#graphql
  query Collection(
    $handle: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) {
    collection(handle: $handle) {
      id title description handle
      products(
        first: $first
        last: $last
        before: $startCursor
        after: $endCursor
        sortKey: $sortKey
        reverse: $reverse
        filters: $filters
      ) {
        nodes { ...ProductCard }
        pageInfo { hasNextPage endCursor hasPreviousPage startCursor }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const ALL_PRODUCTS_QUERY = `#graphql
  query AllProducts(
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductSortKeys
    $reverse: Boolean
  ) {
    products(
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
      sortKey: $sortKey
      reverse: $reverse
    ) {
      nodes { ...ProductCard }
      pageInfo { hasNextPage endCursor hasPreviousPage startCursor }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const PRODUCTS_BY_QUERY = `#graphql
  query ProductsByQuery(
    $query: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductSortKeys
    $reverse: Boolean
  ) {
    products(
      query: $query
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
      sortKey: $sortKey
      reverse: $reverse
    ) {
      nodes { ...ProductCard }
      pageInfo { hasNextPage endCursor hasPreviousPage startCursor }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const RELATED_PRODUCTS_QUERY = `#graphql
  query RelatedProducts($productId: ID!, $count: Int!) {
    productRecommendations(productId: $productId) {
      ...ProductCard
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const SEARCH_QUERY = `#graphql
  query SearchProducts($query: String!, $first: Int!) {
    search(query: $query, first: $first, types: [PRODUCT]) {
      nodes {
        ... on Product {
          ...ProductCard
        }
      }
      totalCount
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;
