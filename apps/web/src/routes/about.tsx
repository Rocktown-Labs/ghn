import { createFileRoute, Link } from "@tanstack/react-router";

import { SITE_NAME, buildPageHead } from "../lib/seo";

const AboutComponent = () => (
  <main className="mx-auto max-w-5xl px-6 py-14 text-white">
    <h1 className="max-w-3xl text-4xl md:text-6xl font-semibold tracking-tight">
      About Glowing House Numbers
    </h1>
    <p className="mt-6 mb-14 max-w-2xl text-xl leading-relaxed text-neutral-300">
      We’re designing house numbers that stand away from the wall. In daylight,
      the gap casts a shadow around each character. After dark, we want the
      material itself to glow without wiring or batteries.
    </p>
    {[
      [
        "Why print each character?",
        "A narrow 1 and a wide W take up different amounts of space. Printing them individually lets us change the lettering, size and finish while keeping the wall visible between characters.",
      ],
      [
        "How the mount works",
        "Our design puts the screws behind each character. Spacers hold the back away from the wall so the front stays clean. We’re still testing the hardware and fit before we ship.",
      ],
      [
        "Where we are today",
        "The design tool is a preview. We’re working on printable models and checking how the finishes look outdoors. The glow you see on screen illustrates the effect we’re aiming for.",
      ],
      [
        "Material and glow care",
        "Every character is printed in Bambu Lab PLA, which starts to soften around 55–60°C (131–140°F). It does best on covered porches, shaded entries, mailboxes and in mild climates; avoid dark finishes in direct afternoon sun in extreme heat. UV Glow charges from daylight. Green and Blue glow brightest and longest, while Yellow, Orange and Pink glow softer and fade sooner.",
      ],
    ].map(([heading, body]) => (
      <section
        key={heading}
        className="grid gap-4 border-t border-white/15 py-8 md:grid-cols-3"
      >
        <h2 className="text-xl font-semibold">{heading}</h2>
        <p className="md:col-span-2 text-neutral-300 leading-7">{body}</p>
      </section>
    ))}
    <Link
      to="/"
      className="inline-block mt-6 text-[#A1FFAC] underline underline-offset-4"
    >
      Preview your address →
    </Link>
    <p className="mt-6 text-sm text-neutral-400">
      Lead times, shipping, returns and care are on our{" "}
      <Link
        to="/policies"
        className="text-[#A1FFAC] underline underline-offset-4"
      >
        policies page
      </Link>
      .
    </p>
  </main>
);

export const Route = createFileRoute("/about")({
  component: AboutComponent,
  head: () =>
    buildPageHead({
      description:
        "Why Glowing House Numbers 3D-prints each character on its own, how the stand-off mount is designed, and where testing stands today.",
      path: "/about",
      title: `About | ${SITE_NAME}`,
    }),
});
