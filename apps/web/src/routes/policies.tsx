import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SITE_NAME, buildPageHead } from "../lib/seo";
import { SHIPPING_FLAT_RATE, SHIPPING_THRESHOLD } from "../lib/shipping";

const SUPPORT_EMAIL = "support@glowinghousenumbers.com";

const SupportLink = () => (
  <a
    href={`mailto:${SUPPORT_EMAIL}`}
    className="text-[#A1FFAC] underline underline-offset-4"
  >
    {SUPPORT_EMAIL}
  </a>
);

const SECTIONS: readonly { body: ReactNode; heading: string }[] = [
  {
    body: (
      <p>
        Every order is printed to order. Allow 3–5 business days for us to print
        and pack it before it ships with USPS Ground Advantage, then 2–5
        business days in transit.
      </p>
    ),
    heading: "Lead time",
  },
  {
    body: (
      <p>
        We ship to all 50 US states. Orders under ${SHIPPING_THRESHOLD} pay a $
        {SHIPPING_FLAT_RATE.toFixed(2)} flat rate, and orders of $
        {SHIPPING_THRESHOLD} or more ship free. We email your tracking number
        when the shipping label is created.
      </p>
    ),
    heading: "US shipping",
  },
  {
    body: (
      <p>
        Applicable sales tax, where required, is shown at checkout before you
        pay.
      </p>
    ),
    heading: "Sales tax",
  },
  {
    body: (
      <>
        <p>
          Each order is made to your specs, so we can’t accept returns for a
          change of mind or for digits entered incorrectly once printing has
          started.
        </p>
        <p>
          To cancel, email <SupportLink /> before printing begins.
        </p>
        <p>
          If your order arrives damaged, defective or misprinted, email us
          within 14 days of delivery with a photo and we’ll send a free
          replacement or a full refund.
        </p>
      </>
    ),
    heading: "Custom orders, cancellations and damage",
  },
  {
    body: (
      <>
        <p>
          Every character is printed in Bambu Lab PLA, which starts to soften
          around 55–60°C (131–140°F). They do best on covered porches, shaded
          entries, mailboxes and in mild climates. Avoid dark finishes in
          direct, unshaded afternoon sun in extreme heat.
        </p>
        <p>
          UV Glow is strontium aluminate PLA. Daylight or UV light charges it,
          with no wires or batteries. Green and Blue glow brightest and longest;
          Yellow, Orange and Pink glow softer and fade sooner.
        </p>
      </>
    ),
    heading: "Material and glow care",
  },
  {
    body: (
      <>
        <p>
          Email <SupportLink /> with your order number for any question.
        </p>
        <address className="not-italic">
          Glowing House Numbers
          <br />
          13 Cloverdale Blvd
          <br />
          Searcy, AR 72143
        </address>
      </>
    ),
    heading: "Support and return address",
  },
];

const PoliciesComponent = () => (
  <main className="mx-auto max-w-5xl px-6 py-14 text-white">
    <h1 className="max-w-3xl text-4xl md:text-6xl font-semibold tracking-tight">
      Shipping, returns and care
    </h1>
    <p className="mt-6 mb-14 max-w-2xl text-xl leading-relaxed text-neutral-300">
      How long orders take, what shipping costs, and what to do if something
      arrives wrong.
    </p>
    {SECTIONS.map(({ body, heading }) => (
      <section
        key={heading}
        className="grid gap-4 border-t border-white/15 py-8 md:grid-cols-3"
      >
        <h2 className="text-xl font-semibold">{heading}</h2>
        <div className="md:col-span-2 space-y-4 text-neutral-300 leading-7">
          {body}
        </div>
      </section>
    ))}
  </main>
);

export const Route = createFileRoute("/policies")({
  component: PoliciesComponent,
  head: () =>
    buildPageHead({
      description: `Lead times, US shipping ($${SHIPPING_FLAT_RATE.toFixed(2)} flat rate, free at $${SHIPPING_THRESHOLD}+), custom-order returns, damage replacements and PLA care for Glowing House Numbers.`,
      path: "/policies",
      title: `Shipping, Returns & Care | ${SITE_NAME}`,
    }),
});
