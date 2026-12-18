import { Link } from "@tanstack/react-router";

import { SHIPPING_FLAT_RATE, SHIPPING_THRESHOLD } from "../lib/shipping";
import {
  COLOR_OPTIONS,
  FONT_OPTIONS,
  SIZES,
  SOLID_COLOR_OPTIONS,
  SOLID_SIZES,
} from "../lib/store";

const HOW_IT_WORKS_STEPS = [
  {
    body: "Type 1 to 5 numbers or letters (such as 42, 102A, or SHED), then pick your finish line, color, size, and typeface.",
    step: "01",
    title: "Enter your address characters",
  },
  {
    body: "Drag the 3D model or click Front, Angle, and Side to see how the rear spacers hold each character off the wall.",
    step: "02",
    title: "Inspect wall spacing in 3D",
  },
  {
    body: `Your bundle total updates live per character. Add the full set to cart with one click, with free US shipping on orders $${SHIPPING_THRESHOLD}+.`,
    step: "03",
    title: "Add your matched Launch Bundle",
  },
] as const;

const ORDERED_GLOW_SIZES = [SIZES.small, SIZES.medium, SIZES.large] as const;
const ORDERED_SOLID_SIZES = [
  SOLID_SIZES.small,
  SOLID_SIZES.medium,
  SOLID_SIZES.large,
] as const;

const TOTAL_COLOR_COUNT = COLOR_OPTIONS.length + SOLID_COLOR_OPTIONS.length;
const BASIC_SOLID_COUNT = SOLID_COLOR_OPTIONS.filter(
  (c) => c.category === "Solids"
).length;
const MATTE_COUNT = SOLID_COLOR_OPTIONS.filter(
  (c) => c.category === "Mattes"
).length;
const METALLIC_COUNT = SOLID_COLOR_OPTIONS.filter(
  (c) => c.category === "Metallics"
).length;

const GLOW_MIN_PRICE = ORDERED_GLOW_SIZES[0]?.price.toFixed(2);
const GLOW_MAX_PRICE = ORDERED_GLOW_SIZES.at(-1)?.price.toFixed(2);
const SOLID_MIN_PRICE = ORDERED_SOLID_SIZES[0]?.price.toFixed(2);
const SOLID_MAX_PRICE = ORDERED_SOLID_SIZES.at(-1)?.price.toFixed(2);

const LaunchBundleInfo = () => (
  <div className="max-w-7xl mx-auto px-6 mt-20 space-y-20">
    {/* Section A: What the Launch Bundle Is */}
    <section className="border-t border-white/10 pt-14 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
          One matched address set, made to order
        </h2>
      </div>
      <div className="md:col-span-7 space-y-4 text-neutral-300 leading-relaxed">
        <p>
          The Launch Bundle lets you configure and order a complete 1 to 5
          character address in one matching finish, color, size, and typeface.
          Every 3D-printed character is made to order so narrow digits like 1
          and wide letters like A or W share the same finish and depth.
        </p>
        <p>
          Pick glow-in-the-dark UV Glow finishes for visibility after dark
          without wiring or batteries, or Envision3D non-glow finishes in solid,
          matte, and metallic PLA. Each character stands away from the wall on
          rear spacers so the front face stays clean.
        </p>
      </div>
    </section>

    {/* Section B: Finishes, Sizing & Per-Character Pricing */}
    <section className="border-t border-white/10 pt-14 space-y-8">
      <div className="max-w-2xl space-y-3">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Two material lines, {TOTAL_COLOR_COUNT} colors, {FONT_OPTIONS.length}{" "}
          typefaces
        </h2>
        <p className="text-neutral-300 leading-relaxed">
          Every bundle price is exact per character. Orders of $
          {SHIPPING_THRESHOLD} or more ship free within the US ($
          {SHIPPING_FLAT_RATE.toFixed(2)} flat rate under ${SHIPPING_THRESHOLD}
          ).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              UV Glow (GHN Line)
            </h3>
            <p className="text-sm text-neutral-400 mt-1">
              {COLOR_OPTIONS.length} fluorescent glow colors
            </p>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Designed so the material itself glows after dark without wiring or
            batteries. Available in Fluorescent Green, Yellow, Pink, Blue, and
            Orange.
          </p>
          <ul className="space-y-2 pt-2 border-t border-white/10 text-sm text-neutral-200">
            {ORDERED_GLOW_SIZES.map((size) => (
              <li key={size.id} className="flex justify-between">
                <span className="text-neutral-400">
                  {size.name} ({size.dimensions})
                </span>
                <span className="font-semibold">
                  ${size.price.toFixed(2)} per character
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Envision3D Non-Glow Finishes
            </h3>
            <p className="text-sm text-neutral-400 mt-1">
              {SOLID_COLOR_OPTIONS.length} Bambu Lab PLA colors across 3 styles
            </p>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Crisp non-glow finishes printed in Bambu Lab PLA: Basic Solid (
            {BASIC_SOLID_COUNT} colors), Matte Finish ({MATTE_COUNT} colors),
            and Metallic Silk ({METALLIC_COUNT} colors).
          </p>
          <ul className="space-y-2 pt-2 border-t border-white/10 text-sm text-neutral-200">
            {ORDERED_SOLID_SIZES.map((size) => (
              <li key={size.id} className="flex justify-between">
                <span className="text-neutral-400">
                  {size.name} ({size.dimensions})
                </span>
                <span className="font-semibold">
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

    {/* Section C: How It Works */}
    <section className="border-t border-white/10 pt-14 space-y-8">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
        From 3D preview to front wall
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

    {/* Section D: Launch Bundle vs. Individual Shop */}
    <section className="border-t border-white/10 pt-14 space-y-6">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
        Launch Bundle or individual characters
      </h2>
      <div className="overflow-x-auto border border-white/10 rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-900/70 text-neutral-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-5 py-4 font-semibold">Option</th>
              <th className="px-5 py-4 font-semibold">Best for</th>
              <th className="px-5 py-4 font-semibold">
                Characters &amp; Styling
              </th>
              <th className="px-5 py-4 font-semibold">Where to order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-neutral-300">
            <tr>
              <td className="px-5 py-4 font-semibold text-white">
                Launch Bundle
              </td>
              <td className="px-5 py-4">
                Standard street addresses in one unified look
              </td>
              <td className="px-5 py-4">
                1 to 5 numbers or letters in one matching finish, color, size,
                and typeface
              </td>
              <td className="px-5 py-4">Homepage configurator</td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-semibold text-white">
                Individual Characters
              </td>
              <td className="px-5 py-4">
                6+ character addresses, mixed colors or sizes, or single
                replacements
              </td>
              <td className="px-5 py-4">
                Configure any single letter or number (0-9, A-Z) one at a time
                at the same per-character pricing
              </td>
              <td className="px-5 py-4">Individual Shop (/shop)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div>
        <Link
          to="/shop"
          className="text-sm text-[#A1FFAC] underline underline-offset-4"
        >
          Explore individual characters in the Shop →
        </Link>
      </div>
    </section>

    {/* Section E: Questions */}
    <section className="border-t border-white/10 pt-14 space-y-8">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
        What to know before ordering
      </h2>
      <div className="divide-y divide-white/10 border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            How do the numbers mount to the wall?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            Our design places the mounting hardware behind each character on
            stand-off spacers so the front face stays clean with no exposed
            screw heads. As noted on our{" "}
            <Link
              to="/about"
              className="text-[#A1FFAC] underline underline-offset-4"
            >
              About page
            </Link>
            , we are still testing the mounting hardware and fit before we ship.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            Does UV Glow require wiring, solar panels, or batteries?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            No wiring or batteries are needed. The UV Glow line is designed for
            the material itself to glow after dark. The on-screen 3D canvas is a
            preview to illustrate that effect while we finish checking how each
            finish behaves outdoors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            What is the difference between UV Glow and Envision3D finishes?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            UV Glow (GHN) offers {COLOR_OPTIONS.length} fluorescent colors ($
            {GLOW_MIN_PRICE} to ${GLOW_MAX_PRICE} per character) designed to
            glow after dark. Envision3D offers {SOLID_COLOR_OPTIONS.length}{" "}
            non-glow colors across Basic Solid, Matte Finish, and Metallic Silk
            in Bambu Lab PLA (${SOLID_MIN_PRICE} to ${SOLID_MAX_PRICE} per
            character).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            What if my address has more than 5 characters, or I want mixed
            colors?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            The Launch Bundle supports 1 to 5 matching characters. For longer
            addresses or mixed finishes, colors, and sizes, build each character
            individually in the{" "}
            <Link
              to="/shop"
              className="text-[#A1FFAC] underline underline-offset-4"
            >
              Shop
            </Link>{" "}
            at the exact same per-character rates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-6">
          <h3 className="md:col-span-5 text-base font-semibold text-white">
            How much does shipping cost, and where do you ship?
          </h3>
          <p className="md:col-span-7 text-sm text-neutral-300 leading-relaxed">
            Orders ship within the US. Standard shipping is a $
            {SHIPPING_FLAT_RATE.toFixed(2)} flat rate, and orders of $
            {SHIPPING_THRESHOLD} or more ship free.
          </p>
        </div>
      </div>
    </section>
  </div>
);

export default LaunchBundleInfo;
