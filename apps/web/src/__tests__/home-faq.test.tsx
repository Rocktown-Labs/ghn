import { describe, expect, it, mock } from "bun:test";

import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

mock.module("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => children,
}));

const { default: BundleInfo } = await import("../components/bundle-info");
const { HOME_FAQS, homeFaqJsonLd, serializeJsonLd } =
  await import("../lib/seo");

const visibleText = (html: string) =>
  html
    .replaceAll(/<[^>]+>/gu, " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll(/\s+/gu, " ")
    .replaceAll(" ,", ",")
    .replaceAll(" .", ".");

describe("homepage FAQ JSON-LD", () => {
  const text = visibleText(renderToStaticMarkup(<BundleInfo />));

  it("matches every question and answer shown on the homepage", () => {
    for (const { answer, question } of HOME_FAQS) {
      expect(text).toContain(question);
      expect(text).toContain(answer);
    }
  });

  it("serializes as an FAQPage with one entry per question", () => {
    const parsed = JSON.parse(serializeJsonLd(homeFaqJsonLd()));

    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity).toHaveLength(HOME_FAQS.length);
  });
});
