import { SHIPPING_FLAT_RATE, SHIPPING_THRESHOLD } from "./shipping";
import { GLOW_CARE, PLA_CARE } from "./site";
import {
  COLOR_OPTIONS,
  FONT_OPTIONS,
  SIZE_OPTIONS,
  SOLID_COLOR_OPTIONS,
  SOLID_SIZE_OPTIONS,
} from "./store";

export const SITE_URL = "https://glowinghousenumbers.com";
export const SITE_NAME = "Glowing House Numbers";
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT =
  "Glowing House Numbers logo with the headline 3D-Printed House Numbers That Glow in the Dark";
export const LOGO_URL = `${SITE_URL}/favicon-512x512.png`;

export const DEFAULT_TITLE =
  "Glowing House Numbers | 3D-Printed Glow Address Bundles";
/** Most characters in one bundle (matches `digits.max(5)` in CustomPrintConfigSchema). */
export const MAX_BUNDLE_CHARACTERS = 5;

export const DEFAULT_DESCRIPTION = `Design custom 3D-printed house numbers that glow in the dark. Build a 1 to ${MAX_BUNDLE_CHARACTERS} character bundle in 3D with UV Glow or ${SOLID_COLOR_OPTIONS.length} PLA finishes. Free US shipping $${SHIPPING_THRESHOLD}+.`;

const ALL_PRICES = [...SIZE_OPTIONS, ...SOLID_SIZE_OPTIONS].map(
  (size) => size.price
);
/** Lowest and highest per-character price across every finish and size. */
export const PRICE_RANGE = {
  high: Math.max(...ALL_PRICES),
  low: Math.min(...ALL_PRICES),
} as const;

export const isPreviewDeploy = (): boolean =>
  import.meta.env?.VITE_PREVIEW === "true";

export type JsonLd = Record<string, unknown>;

type MetaTag =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }
  | { charSet: "utf-8" };
interface LinkTag {
  rel: string;
  href: string;
  type?: string;
  sizes?: string;
}
interface ScriptTag {
  type: string;
  children: string;
}

export interface PageHead {
  meta: MetaTag[];
  links: LinkTag[];
  scripts: ScriptTag[];
}

export interface PageHeadOptions {
  title: string;
  description: string;
  /** Site-relative path such as "/shop" (query and hash are dropped). */
  path: string;
  type?: "website" | "product";
  noindex?: boolean;
  jsonLd?: JsonLd | JsonLd[];
  /** Set false to omit the canonical link (e.g. noindexed variant URLs). */
  canonical?: boolean;
  /** Overrides preview detection, used by tests. */
  preview?: boolean;
}

/** Normalizes a path to a canonical absolute URL on the production origin. */
export const canonicalUrl = (path: string): string => {
  let clean = (path.split(/[?#]/u)[0] ?? "").trim();
  if (!clean.startsWith("/")) {
    clean = `/${clean}`;
  }
  clean = clean.replaceAll(/\/{2,}/gu, "/");
  if (clean.length > 1) {
    clean = clean.replace(/\/+$/u, "");
  }
  return clean === "/" ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
};

/** Serializes JSON-LD so it can never close the surrounding script tag. */
export const serializeJsonLd = (schema: JsonLd): string =>
  JSON.stringify(schema)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");

export const jsonLdScripts = (jsonLd?: JsonLd | JsonLd[]): ScriptTag[] =>
  (jsonLd === undefined ? [] : [jsonLd].flat()).map((schema) => ({
    children: serializeJsonLd(schema),
    type: "application/ld+json",
  }));

export const robotsContent = (noindex = false, preview = isPreviewDeploy()) =>
  noindex || preview ? "noindex, nofollow" : "index, follow";

export const buildPageHead = ({
  title,
  description,
  path,
  type = "website",
  noindex = false,
  jsonLd,
  canonical = true,
  preview = isPreviewDeploy(),
}: PageHeadOptions): PageHead => {
  const url = canonicalUrl(path);
  return {
    links: canonical ? [{ href: url, rel: "canonical" }] : [],
    meta: [
      { title },
      { content: description, name: "description" },
      { content: robotsContent(noindex, preview), name: "robots" },
      { content: SITE_NAME, property: "og:site_name" },
      { content: type, property: "og:type" },
      { content: title, property: "og:title" },
      { content: description, property: "og:description" },
      ...(canonical ? [{ content: url, property: "og:url" }] : []),
      { content: OG_IMAGE, property: "og:image" },
      { content: "1200", property: "og:image:width" },
      { content: "630", property: "og:image:height" },
      { content: OG_IMAGE_ALT, property: "og:image:alt" },
      { content: "summary_large_image", name: "twitter:card" },
      { content: title, name: "twitter:title" },
      { content: description, name: "twitter:description" },
      { content: OG_IMAGE, name: "twitter:image" },
    ],
    scripts: jsonLdScripts(jsonLd),
  };
};

const offer = (url: string, maxCharacters = 1) => ({
  "@type": "AggregateOffer",
  highPrice: (PRICE_RANGE.high * maxCharacters).toFixed(2),
  lowPrice: PRICE_RANGE.low.toFixed(2),
  priceCurrency: "USD",
  url,
});

export const organizationJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@id": `${SITE_URL}/#organization`,
  "@type": "Organization",
  logo: LOGO_URL,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
});

export const websiteJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@id": `${SITE_URL}/#website`,
  "@type": "WebSite",
  name: SITE_NAME,
  publisher: { "@id": `${SITE_URL}/#organization` },
  url: `${SITE_URL}/`,
});

export const bundleProductJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Product",
  brand: { "@type": "Brand", name: SITE_NAME },
  description: `Custom 3D-printed house numbers and letters, sold as a matching 1 to ${MAX_BUNDLE_CHARACTERS} character address bundle. Choose a UV Glow or non-glow PLA finish, size and typeface, priced per character.`,
  image: OG_IMAGE,
  name: "Custom 3D-Printed House Number Bundle",
  offers: offer(`${SITE_URL}/`, MAX_BUNDLE_CHARACTERS),
  url: `${SITE_URL}/`,
});

const priceSpan = (sizes: readonly { price: number }[]) => {
  const prices = sizes.map((size) => size.price);
  return `$${Math.min(...prices).toFixed(2)} to $${Math.max(...prices).toFixed(2)}`;
};

/**
 * Plain-text copy of the homepage "Common questions" section in
 * components/bundle-info.tsx. A test renders that section and checks every
 * question and answer here still matches what visitors see.
 */
export const HOME_FAQS: readonly { question: string; answer: string }[] = [
  {
    answer:
      "No wiring, batteries, or solar panels required. Our UV Glow line is designed so the 3D-printed material itself glows after dark. The on-screen 3D view is a preview while we finish outdoor glow and finish checks.",
    question: "How do the glow numbers work without wires?",
  },
  {
    answer: `UV Glow comes in ${COLOR_OPTIONS.length} fluorescent colors (${priceSpan(SIZE_OPTIONS)} per character) made to glow after dark. Choose from ${SOLID_COLOR_OPTIONS.length} non-glow Bambu Lab PLA finishes across Basic Solid, Matte Finish, and Metallic Silk (${priceSpan(SOLID_SIZE_OPTIONS)} per character).`,
    question: "Which finishes glow?",
  },
  {
    answer: `The homepage bundle covers 1 to ${MAX_BUNDLE_CHARACTERS} matching characters in one style. For longer addresses, mixed finishes, mixed sizes, or single replacements, order individual characters in the Shop at the exact same per-character pricing.`,
    question: `What if my address has ${MAX_BUNDLE_CHARACTERS + 1}+ characters or I want mixed colors?`,
  },
  {
    answer:
      "Our design puts the hardware behind each character on stand-off spacers so the front face stays clean with no visible screw heads. As noted on our About page, we are finalizing hardware and fit testing before shipping.",
    question: "How do the numbers mount to the wall?",
  },
  {
    answer: `Orders ship within the US. Standard shipping is a $${SHIPPING_FLAT_RATE.toFixed(2)} flat rate, and orders of $${SHIPPING_THRESHOLD} or more ship free.`,
    question: "How much does shipping cost?",
  },
  {
    answer: `${PLA_CARE} ${GLOW_CARE} See shipping, returns and care for details.`,
    question: "Where do they hold up best?",
  },
];

export const homeFaqJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map(({ answer, question }) => ({
    "@type": "Question",
    acceptedAnswer: { "@type": "Answer", text: answer },
    name: question,
  })),
  url: `${SITE_URL}/`,
});

export const shopCollectionJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  description:
    "Individual 3D-printed house numbers 0 to 9 and letters A to Z in glow-in-the-dark and non-glow finishes.",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  name: "Shop Individual House Numbers & Letters",
  url: `${SITE_URL}/shop`,
});

/** Every character sold on its own /shop/$id page (0-9 then A-Z). */
export const SHOP_CHARACTERS = [
  ..."0123456789",
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ",
] as const;

// ASCII only: no `i` flag, so Unicode case folds such as the Kelvin sign never match.
const CHARACTER_PATTERN = /^[0-9A-Za-z]$/u;

/** Returns the upper-case character for a valid /shop/$id param, or null. */
export const parseShopCharacter = (id: string): string | null =>
  CHARACTER_PATTERN.test(id) ? id.toUpperCase() : null;

export const characterKind = (char: string) =>
  /\d/u.test(char) ? "Number" : "Letter";

export const characterProductJsonLd = (char: string): JsonLd => {
  const kind = characterKind(char);
  const url = `${SITE_URL}/shop/${char}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    brand: { "@type": "Brand", name: SITE_NAME },
    description: `A custom 3D-printed house ${kind.toLowerCase()} "${char}" in a UV Glow or non-glow PLA finish, with a choice of size and typeface.`,
    image: OG_IMAGE,
    name: `Custom 3D House ${kind} "${char}"`,
    offers: offer(url),
    url,
  };
};

export const shopCharacterHead = (id: string): PageHead => {
  const char = parseShopCharacter(id);
  if (!char) {
    // Non-canonical variant URL: keep it out of the index without pointing a canonical elsewhere.
    return buildPageHead({
      canonical: false,
      description: `Shop individual 3D-printed house numbers and letters at ${SITE_NAME}.`,
      noindex: true,
      path: "/shop",
      title: `Shop House Numbers & Letters | ${SITE_NAME}`,
    });
  }
  const kind = characterKind(char);
  return buildPageHead({
    description: `Order a custom 3D-printed house ${kind.toLowerCase()} "${char}" in glow-in-the-dark UV Glow or non-glow PLA. Pick a size and typeface, from $${PRICE_RANGE.low.toFixed(2)} to $${PRICE_RANGE.high.toFixed(2)}.`,
    jsonLd: characterProductJsonLd(char),
    path: `/shop/${char}`,
    title: `Custom 3D House ${kind} "${char}" | ${SITE_NAME}`,
    type: "product",
  });
};

/** Head for the /shop collection page. */
export const shopCollectionHead = (): PageHead =>
  buildPageHead({
    description: `Shop individual 3D-printed house numbers 0-9 and letters A-Z. ${COLOR_OPTIONS.length} UV Glow and ${SOLID_COLOR_OPTIONS.length} Envision3D finishes, ${SIZE_OPTIONS.length} sizes, ${FONT_OPTIONS.length} fonts, $${PRICE_RANGE.low.toFixed(2)}-$${PRICE_RANGE.high.toFixed(2)}.`,
    jsonLd: shopCollectionJsonLd(),
    path: "/shop",
    title: `Shop Individual House Numbers & Letters | ${SITE_NAME}`,
  });

/** Head for account, cart and admin pages that must never be indexed. */
export const privatePageHead = (label: string, path: string): PageHead =>
  buildPageHead({
    // Noindexed, and the /admin layout head is inherited by its child pages.
    canonical: false,
    description: DEFAULT_DESCRIPTION,
    noindex: true,
    path,
    title: `${label} | ${SITE_NAME}`,
  });

/** Site-wide defaults, favicons and Organization/WebSite JSON-LD for the root route. */
export const rootHead = (): PageHead => {
  const page = buildPageHead({
    description: DEFAULT_DESCRIPTION,
    jsonLd: [organizationJsonLd(), websiteJsonLd()],
    path: "/",
    title: DEFAULT_TITLE,
  });
  return {
    // Child routes add their own canonical link; links are not de-duplicated.
    links: [
      { href: "/mark.svg", rel: "icon", type: "image/svg+xml" },
      { href: "/favicon.ico", rel: "icon", sizes: "32x32" },
      {
        href: "/favicon-32x32.png",
        rel: "icon",
        sizes: "32x32",
        type: "image/png",
      },
      { href: "/apple-touch-icon.png", rel: "apple-touch-icon" },
      { href: "/site.webmanifest", rel: "manifest" },
    ],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { content: "#0a0a0a", name: "theme-color" },
      // Root og:url would be wrong on child pages that omit it, so leave it to routes.
      ...page.meta.filter(
        (tag) => !("property" in tag && tag.property === "og:url")
      ),
    ],
    scripts: page.scripts,
  };
};
