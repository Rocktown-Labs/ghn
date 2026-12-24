import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

import {
  PRICE_RANGE,
  SHOP_CHARACTERS,
  SITE_URL,
  buildPageHead,
  bundleProductJsonLd,
  canonicalUrl,
  privatePageHead,
  rootHead,
  serializeJsonLd,
  shopCharacterHead,
} from "../lib/seo";
import { Route as PoliciesRoute } from "../routes/policies";
import { Route as PrivacyRoute } from "../routes/privacy";

type Tag = Record<string, string>;
const metaValue = (head: { meta: unknown[] }, key: string) =>
  (head.meta as Tag[]).find((m) => m.name === key || m.property === key)
    ?.content;
const canonicalOf = (head: { links: unknown[] }) =>
  (head.links as Tag[]).find((l) => l.rel === "canonical")?.href;

describe("canonicalUrl", () => {
  it("normalizes paths onto the production origin", () => {
    expect(canonicalUrl("/")).toBe(`${SITE_URL}/`);
    expect(canonicalUrl("")).toBe(`${SITE_URL}/`);
    expect(canonicalUrl("shop")).toBe(`${SITE_URL}/shop`);
    expect(canonicalUrl("/shop/")).toBe(`${SITE_URL}/shop`);
    expect(canonicalUrl("//shop//A?ref=x#top")).toBe(`${SITE_URL}/shop/A`);
  });
});

describe("buildPageHead", () => {
  const head = buildPageHead({
    description: "Desc",
    path: "/about/",
    preview: false,
    title: "About | Glowing House Numbers",
  });

  it("emits title, description, canonical and index robots", () => {
    expect(head.meta).toContainEqual({
      title: "About | Glowing House Numbers",
    });
    expect(metaValue(head, "description")).toBe("Desc");
    expect(canonicalOf(head)).toBe(`${SITE_URL}/about`);
    expect(metaValue(head, "robots")).toBe("index, follow");
  });

  it("emits OpenGraph and Twitter tags", () => {
    expect(metaValue(head, "og:url")).toBe(`${SITE_URL}/about`);
    expect(metaValue(head, "og:type")).toBe("website");
    expect(metaValue(head, "og:image")).toBe(`${SITE_URL}/og-image.png`);
    expect(metaValue(head, "og:image:width")).toBe("1200");
    expect(metaValue(head, "og:image:height")).toBe("630");
    expect(metaValue(head, "og:image:alt")).toBeTruthy();
    expect(metaValue(head, "twitter:card")).toBe("summary_large_image");
    expect(metaValue(head, "twitter:title")).toBe(
      "About | Glowing House Numbers"
    );
    expect(metaValue(head, "twitter:image")).toBe(`${SITE_URL}/og-image.png`);
  });

  it("noindexes preview deploys and private pages", () => {
    const preview = buildPageHead({
      description: "d",
      path: "/",
      preview: true,
      title: "t",
    });
    expect(metaValue(preview, "robots")).toBe("noindex, nofollow");
    const priv = buildPageHead({
      description: "d",
      noindex: true,
      path: "/cart",
      preview: false,
      title: "t",
    });
    expect(metaValue(priv, "robots")).toBe("noindex, nofollow");
    expect(metaValue(privatePageHead("Cart", "/cart"), "robots")).toBe(
      "noindex, nofollow"
    );
  });

  it("omits canonical and og:url on private pages", () => {
    const admin = privatePageHead("Admin", "/admin");
    expect(canonicalOf(admin)).toBeUndefined();
    expect(metaValue(admin, "og:url")).toBeUndefined();
  });

  it("escapes JSON-LD so it cannot break out of the script tag", () => {
    const evil = { name: "</script><script>alert(1)</script>&" };
    const out = serializeJsonLd(evil);
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(JSON.parse(out)).toEqual(evil);
    const withLd = buildPageHead({
      description: "d",
      jsonLd: evil,
      path: "/",
      preview: false,
      title: "t",
    });
    expect(withLd.scripts).toEqual([
      { children: out, type: "application/ld+json" },
    ]);
  });
});

describe("policy pages", () => {
  it("are indexable and self-canonical", () => {
    for (const [route, path] of [
      [PoliciesRoute, "/policies"],
      [PrivacyRoute, "/privacy"],
    ] as const) {
      const head = route.options.head?.({} as never) as {
        links: unknown[];
        meta: unknown[];
      };
      expect(canonicalOf(head)).toBe(`${SITE_URL}${path}`);
      expect(metaValue(head, "description")).toBeTruthy();
    }
  });
});

describe("shopCharacterHead", () => {
  it("builds a unique product head for a valid character", () => {
    const head = shopCharacterHead("a");
    expect(head.meta).toContainEqual({
      title: 'Custom 3D House Letter "A" | Glowing House Numbers',
    });
    expect(canonicalOf(head)).toBe(`${SITE_URL}/shop/A`);
    expect(metaValue(head, "og:type")).toBe("product");
    const ld = JSON.parse(head.scripts[0]?.children ?? "{}");
    expect(ld["@type"]).toBe("Product");
    expect(ld.offers["@type"]).toBe("AggregateOffer");
    expect(ld.offers.lowPrice).toBe("7.99");
    expect(ld.offers.highPrice).toBe("19.99");
    expect(ld.offers.priceCurrency).toBe("USD");
    expect(shopCharacterHead("7").meta).toContainEqual({
      title: 'Custom 3D House Number "7" | Glowing House Numbers',
    });
  });

  it("noindexes invalid characters", () => {
    for (const id of ["AB", "%", "", "10", "\u212A", "\u017F"]) {
      const head = shopCharacterHead(id);
      expect(metaValue(head, "robots")).toBe("noindex, nofollow");
      expect(canonicalOf(head)).toBeUndefined();
      expect(metaValue(head, "og:url")).toBeUndefined();
      expect(head.scripts).toHaveLength(0);
    }
  });
});

describe("rootHead", () => {
  it("includes favicons, manifest, theme color and site JSON-LD", () => {
    const head = rootHead();
    const hrefs = (head.links as Tag[]).map((l) => l.href);
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/mark.svg",
        "/favicon.ico",
        "/favicon-32x32.png",
        "/apple-touch-icon.png",
        "/site.webmanifest",
      ])
    );
    expect(canonicalOf(head)).toBeUndefined();
    expect(metaValue(head, "theme-color")).toBe("#0a0a0a");
    const types = head.scripts.map((s) => JSON.parse(s.children)["@type"]);
    expect(types).toEqual(["Organization", "WebSite"]);
  });

  it("derives the price range from the store sizes", () => {
    expect(PRICE_RANGE).toEqual({ high: 19.99, low: 7.99 });
    const offers = bundleProductJsonLd().offers as Tag;
    expect(offers.lowPrice).toBe("7.99");
    expect(offers.highPrice).toBe("99.95");
  });
});

describe("sitemap.xml", () => {
  const xml = readFileSync(
    new URL("../../public/sitemap.xml", import.meta.url),
    "utf-8"
  );
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((m) => m[1]);

  it("lists the static pages and every shop character exactly once", () => {
    const expected = [
      `${SITE_URL}/`,
      `${SITE_URL}/shop`,
      `${SITE_URL}/about`,
      `${SITE_URL}/policies`,
      `${SITE_URL}/privacy`,
      ...SHOP_CHARACTERS.map((c) => `${SITE_URL}/shop/${c}`),
    ];
    expect(locs.toSorted()).toEqual(expected.toSorted());
    expect(SHOP_CHARACTERS).toHaveLength(36);
  });

  it("only lists URLs whose head is indexable and self-canonical", () => {
    for (const loc of locs.filter((l) => l?.includes("/shop/"))) {
      const id = loc?.split("/").pop() ?? "";
      expect(canonicalOf(shopCharacterHead(id))).toBe(loc);
    }
  });
});
