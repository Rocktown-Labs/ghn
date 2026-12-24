import { Link } from "@tanstack/react-router";

import { SHIPPING_FLAT_RATE, SHIPPING_THRESHOLD } from "../lib/shipping";
import {
  COLOR_OPTIONS,
  FONT_OPTIONS,
  SIZE_OPTIONS,
  SOLID_COLOR_OPTIONS,
  SOLID_SIZE_OPTIONS,
} from "../lib/store";

const HOW_IT_WORKS_STEPS = [
  {
    body: "Enter 1 to 5 numbers or letters (like 42, 102A, or SHED), then pick your finish, color, size, and font.",
    step: "01",
    title: "Type your address",
  },
  {
    body: "Drag the preview or click Front, Angle, and Side to see how each character sits off the wall.",
    step: "02",
    title: "Check the 3D preview",
  },
  {
    body: `Your total updates per character in real time. Add the full matching set in one click, with free US shipping at $${SHIPPING_THRESHOLD}+.`,
    step: "03",
    title: "Add your bundle to cart",
  },
] as const;

const sortByPrice = <T extends { readonly price: number }>(
  items: readonly T[]
): T[] => {
  const result: T[] = [];
  for (const item of items) {
    const idx = result.findIndex((existing) => item.price < existing.price);
    if (idx === -1) {
      result.push(item);
    } else {
      result.splice(idx, 0, item);
    }
  }
  return result;
};

const ORDERED_GLOW_SIZES = sortByPrice(SIZE_OPTIONS);
const ORDERED_SOLID_SIZES = sortByPrice(SOLID_SIZE_OPTIONS);

const BASIC_SOLID_COUNT = SOLID_COLOR_OPTIONS.filter(
  (c) => c.category === "Solids"
).length;
const MATTE_COUNT = SOLID_COLOR_OPTIONS.filter(
  (c) => c.category === "Mattes"
).length;
const METALLIC_COUNT = SOLID_COLOR_OPTIONS.filter(
  (c) => c.category === "Metallics"
).length;

const GLOW_PRICES = ORDERED_GLOW_SIZES.map((size) => size.price);
const SOLID_PRICES = ORDERED_SOLID_SIZES.map((size) => size.price);
const GLOW_MIN_PRICE = Math.min(...GLOW_PRICES).toFixed(2);
const GLOW_MAX_PRICE = Math.max(...GLOW_PRICES).toFixed(2);
const SOLID_MIN_PRICE = Math.min(...SOLID_PRICES).toFixed(2);
const SOLID_MAX_PRICE = Math.max(...SOLID_PRICES).toFixed(2);

const GLOW_COLOR_LIST = COLOR_OPTIONS.map((color) => color.name).join(", ");

const BundleInfo = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-14 sm:mt-20 space-y-14 sm:space-y-20">
    {/* Section 1: What You Get */}
    <section className="border-t border-white/10 pt-14 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
          How the numbers sit on your wall
        </h2>
      </div>
      <div className="md:col-span-7 text-neutral-300 leading-relaxed">
        <p>
          Rear spacers lift each number or letter off the wall to cast a shadow
          in daylight.
        </p>
      </div>
    </section>

    {/* Section 2: Finishes, Sizes & Pricing */}
    <section className="border-t border-white/10 pt-14 space-y-8">
      <div className="max-w-2xl space-y-3">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Glow in the dark, or classic non-glow finishes
        </h2>
        <p className="text-neutral-300 leading-relaxed">
          Pricing is exact per character. US orders ${SHIPPING_THRESHOLD} and up
          ship free (${SHIPPING_FLAT_RATE.toFixed(2)} flat rate under $
          {SHIPPING_THRESHOLD}).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              UV Glow ({COLOR_OPTIONS.length} colors)
            </h3>
            <p className="text-sm text-neutral-400 mt-1">{GLOW_COLOR_LIST}</p>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed">
            3D-printed characters designed to glow after dark without wiring,
            solar panels, or batteries.
          </p>
          <ul className="space-y-2 pt-2 border-t border-white/10 text-sm text-neutral-200">
            {ORDERED_GLOW_SIZES.map((size) => (
              <li key={size.id} className="flex justify-between gap-2">
                <span className="text-neutral-400">
                  {size.name} ({size.dimensions})
                </span>
                <span className="font-semibold shrink-0">
                  ${size.price.toFixed(2)} per character
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Non-glow ({SOLID_COLOR_OPTIONS.length} colors)
            </h3>
            <p className="text-sm text-neutral-400 mt-1">
              Basic Solid ({BASIC_SOLID_COUNT}), Matte Finish ({MATTE_COUNT}),
              Metallic Silk ({METALLIC_COUNT})
            </p>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Crisp non-glow 3D-printed finishes in Bambu Lab PLA for clean
            contrast on any siding or masonry.
          </p>
          <ul className="space-y-2 pt-2 border-t border-white/10 text-sm text-neutral-200">
            {ORDERED_SOLID_SIZES.map((size) => (
              <li key={size.id} className="flex justify-between gap-2">
                <span className="text-neutral-400">
                  {size.name} ({size.dimensions})
                </span>
                <span className="font-semibold shrink-0">
                  ${size.price.toFixed(2)} per character
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {FONT_OPTIONS.map((fontOption) => (
          <div
            key={fontOption.id}
            className="bg-neutral-900/30 border border-white/10 rounded-xl p-4"
          >
            <div className="text-sm font-semibold text-white">
              {fontOption.name}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {fontOption.desc}
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Section 3: How It Works */}
    <section className="border-t border-white/10 pt-14 space-y-8">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
        Three quick steps
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {HOW_IT_WORKS_STEPS.map((item) => (
          <div
            key={item.step}
            className="bg-neutral-900/40 border border-white/10 rounded-2xl p-6 space-y-3"
          >
            <div className="text-xs font-mono font-bold text-neutral-400 tracking-widest">
              {item.step}
            </div>
            <h3 className="text-base font-semibold text-white">{item.title}</h3>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </section>

    {/* Section 4: Common Questions */}
    <section className="border-t border-white/10 pt-14 space-y-8">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
        Common questions
      </h2>
      <div className="divide-y divide-white/10 border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            How do the glow numbers work without wires?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            No wiring, batteries, or solar panels required. Our UV Glow line is
            designed so the 3D-printed material itself glows after dark. The
            on-screen 3D view is a preview while we finish outdoor glow and
            finish checks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            Which finishes glow?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            UV Glow comes in {COLOR_OPTIONS.length} fluorescent colors ($
            {GLOW_MIN_PRICE} to ${GLOW_MAX_PRICE} per character) made to glow
            after dark. Choose from {SOLID_COLOR_OPTIONS.length} non-glow Bambu
            Lab PLA finishes across Basic Solid, Matte Finish, and Metallic Silk
            (${SOLID_MIN_PRICE} to ${SOLID_MAX_PRICE} per character).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            What if my address has 6+ characters or I want mixed colors?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            The homepage bundle covers 1 to 5 matching characters in one style.
            For longer addresses, mixed finishes, mixed sizes, or single
            replacements, order individual characters in the{" "}
            <Link
              to="/shop"
              className="text-[#A1FFAC] underline underline-offset-4"
            >
              Shop
            </Link>{" "}
            at the exact same per-character pricing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            How do the numbers mount to the wall?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            Our design puts the hardware behind each character on stand-off
            spacers so the front face stays clean with no visible screw heads.
            As noted on our{" "}
            <Link
              to="/about"
              className="text-[#A1FFAC] underline underline-offset-4"
            >
              About page
            </Link>
            , we are finalizing hardware and fit testing before shipping.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            How much does shipping cost?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            Orders ship within the US. Standard shipping is a $
            {SHIPPING_FLAT_RATE.toFixed(2)} flat rate, and orders of $
            {SHIPPING_THRESHOLD} or more ship free.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            Where do they hold up best?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            Every character is printed in Bambu Lab PLA, which starts to soften
            around 55–60°C (131–140°F). They do best on covered porches, shaded
            entries, mailboxes and in mild climates. Avoid dark finishes in
            direct afternoon sun in extreme heat. Green and Blue glow brightest
            and longest; Yellow, Orange and Pink glow softer and fade sooner.
            See{" "}
            <Link
              to="/policies"
              className="text-[#A1FFAC] underline underline-offset-4"
            >
              shipping, returns and care
            </Link>{" "}
            for details.
          </p>
        </div>
      </div>

      <div>
        <Link
          to="/shop"
          className="text-sm text-[#A1FFAC] underline underline-offset-4"
        >
          Need 6+ characters or mixed finishes? Explore individual characters in
          the Shop →
        </Link>
      </div>
    </section>
  </div>
);

export default BundleInfo;
