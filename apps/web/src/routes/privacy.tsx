import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SITE_NAME, buildPageHead } from "../lib/seo";

const SUPPORT_EMAIL = "support@glowinghousenumbers.com";

const SECTIONS: readonly { body: ReactNode; heading: string }[] = [
  {
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Your name, email and US shipping address when you order.</li>
        <li>
          The print specs you choose: characters, finish, color, size and font.
        </li>
        <li>Your account name and email, if you create an account.</li>
        <li>
          Your cart, saved in your browser, and a checkout record so we can
          match a payment to your order.
        </li>
      </ul>
    ),
    heading: "What we collect",
  },
  {
    body: (
      <p>
        We use this information to make and ship your order, send order status
        emails and answer support requests. We don’t sell it.
      </p>
    ),
    heading: "How we use it",
  },
  {
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Stripe processes payments. We never see or store your card number.
        </li>
        <li>
          Shippo and USPS receive your name and address only to create shipping
          labels and tracking.
        </li>
        <li>Cloudflare Email sends our order status emails.</li>
      </ul>
    ),
    heading: "Who processes it",
  },
  {
    body: (
      <p>
        To see or delete the information we hold about you, email{" "}
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="text-[#A1FFAC] underline underline-offset-4"
        >
          {SUPPORT_EMAIL}
        </a>
        .
      </p>
    ),
    heading: "Access or deletion",
  },
];

const PrivacyComponent = () => (
  <main className="mx-auto max-w-5xl px-6 py-14 text-white">
    <h1 className="max-w-3xl text-4xl md:text-6xl font-semibold tracking-tight">
      Privacy
    </h1>
    <p className="mt-6 mb-14 max-w-2xl text-xl leading-relaxed text-neutral-300">
      What we collect when you order, who handles it, and how to ask us to
      remove it.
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

export const Route = createFileRoute("/privacy")({
  component: PrivacyComponent,
  head: () =>
    buildPageHead({
      description:
        "What Glowing House Numbers collects when you order, which processors handle it (Stripe, Shippo/USPS, Cloudflare Email), and how to request access or deletion.",
      path: "/privacy",
      title: `Privacy | ${SITE_NAME}`,
    }),
});
