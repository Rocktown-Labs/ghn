# Product Marketing Context: Glowing House Numbers (GHN)

_Last updated: 2026-12-17_

> **Verification note:** Reconciled against the live GHN codebase (`apps/web/src/routes/index.tsx`, `about.tsx`, `cart.tsx`, `lib/store.tsx`, `apps/server/src/routes/store.ts`, `checkout.ts`, `packages/infra/alchemy.run.ts`, and `docs/store-launch.md`). Claims from the May 2026 draft that could not be verified in the repo are marked `[Needs confirmation]`.

---

## Product Overview

- **One-liner:** Custom 3D house numbers and letters you configure as a matched 1 to 5 character Launch Bundle (or individually in the shop), previewed in 3D on wall stand-off spacers before ordering.
- **What it does:** Glowing House Numbers (GHN) lets homeowners and builders configure custom address numbers and letters (`A` through `Z` and `0` through `9`) in an interactive 3D preview before adding them to cart. Buyers can choose between GHN's UV Glow line (five fluorescent colors designed to emit a self-illuminating glow after dark without wiring or batteries) and Envision3D non-glow finishes (14 solid, matte, and metallic silk PLA colors). On the homepage, visitors build a coordinated **Launch Bundle** of 1 to 5 characters in a single matching finish, color, size, and typeface; after the first 100 Launch Bundles sell out, `/` redirects to `/shop` for individual character ordering.
- **Product category:** Custom 3D House Numbers, Floating Address Signs, D2C Exterior Signage.
- **Product type:** Print-on-demand eCommerce (custom 3D-printed architectural characters).
- **Business model & Pricing (verified in `store.tsx` and `checkout.ts`):**
  - **Homepage Launch Bundle (limited to first 100 bundles via `BUNDLE_LIMIT`):** 1 to 5 alphanumeric characters in one matching line, finish/color, size, and typeface. Priced per character:
    - **GHN UV Glow (5 fluorescent colors):** Small (`2" × 3" × 1"`) **$9.99** / char, Medium (`4" × 3" × 1"`) **$14.99** / char, Large (`6" × 4" × 1"`) **$19.99** / char.
    - **Envision3D Non-Glow (14 colors across Basic Solid, Matte Finish, Metallic Silk):** Small (`2" × 3" × 1"`) **$7.99** / char, Medium (`4" × 3" × 1"`) **$11.99** / char, Large (`6" × 4" × 1"`) **$15.99** / char.
  - **Individual Characters (`/shop` and `/shop/$id`):** Same per-character pricing for buyers who need more than 5 characters or want to mix finishes, colors, or sizes.
  - **Shipping (`checkout.ts` and `cart.tsx`):** US shipping only at checkout (`US` address schema). **$4.99** flat rate under $50; **free US shipping on orders $50+**.
  - **Current product stage (`about.tsx` and `docs/store-launch.md`):** Checkout is gated (`LIVE_CHECKOUT` disabled by default) while printable glyph files, hardware/fit, and outdoor finish behavior are tested before shipping. `[Needs confirmation: exact included mounting hardware, spacer depth, paper drilling template, and production lead times before LIVE_CHECKOUT is enabled.]`

---

## Target Audience

- **Target buyers:** Modern homeowners, renovators, custom home builders, architects, and landscape designers looking for clean, stand-off exterior address characters.
- **Decision-makers:** Homeowners (B2C) and residential design/build leads specifying exterior fixtures.
- **Primary use case:** Displaying a crisp, legible house address (1 to 5 numbers or letters, such as `102A`, `42`, or `SHED`) that stands off the wall for architectural depth in daylight and high contrast or glow after dark.
- **Jobs to be done:**
  1. **Preview exact address proportions before buying:** See how narrow characters like `1` and wide characters like `W` look together in 3D before committing.
  2. **Add architectural depth without bulky plaques:** Mount individual characters off the wall so daylight casts clean shadows around each digit and the wall stays visible between characters.
  3. **Improve night legibility without electrical work:** Choose a passive UV Glow finish aimed at glowing after dark without running wires or batteries.
- **Use cases:**
  - Primary street addresses (e.g., `102A`, `42`) configured as a matched 1 to 5 character Launch Bundle.
  - Outbuildings, studios, gates, or multi-unit markers (e.g., `SHED`, `UNITB`) or longer 6+ character addresses ordered individually via `/shop`.

---

## Personas

_(Primarily B2C / single-buyer purchase; included lightly for residential trade buyers.)_

| Persona                 | Cares about                                                                             | Challenge                                                                                    | Value we promise                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Modern Homeowner**    | Curb appeal, night visibility for guests and delivery drivers, straightforward ordering | Flat hardware-store numbers look generic; hardwired backlit signs need an electrician        | Configure your exact 1 to 5 character address in 3D, pick a glow or matte/metallic finish, and order as one matched bundle |
| **Builder / Architect** | Clean stand-off geometry, consistent typography, predictable per-character pricing      | Custom metal numbers are slow to quote and hard to preview with specific letter/number mixes | Four architectural typefaces, three sizes, and an interactive angle/side 3D preview showing wall spacing                   |

---

## Problems & Pain Points

- **Core problem:** Standard house numbers either sit flat against the siding with little visual depth or stay invisible after dark unless lit by a dedicated porch or landscape fixture.
- **Why alternatives fall short:**
  - **Flat adhesive or face-screwed numbers:** Show exposed screw heads and sit flush against the wall with no shadow line.
  - **Wired backlit numbers:** Require electrical runs, transformers, or an electrician.
  - **Single-plaque signs:** Cover up siding or masonry behind a bulky backing plate instead of letting the wall show between characters.
  - **Static product listings:** Force buyers to guess how their specific digit and letter combination will look together before checkout.
- **What it costs them:** Poor visibility for guests, delivery drivers, and emergency responders at night, plus wasted time ordering mismatched or poorly proportioned digits.
- **Emotional tension:** Frustration with missed evening deliveries and dated hardware; pride in keeping the home exterior clean and deliberate.

---

## Competitive Landscape

- **Direct:** Custom metal house-number makers (such as Modern House Numbers `[Needs confirmation: current competitor pricing benchmark; May 2026 doc cited $24.50+ and $40-$80 per digit]`): strong material longevity, but typically lack passive glow options and live multi-character 3D wall-spacing previews.
- **Secondary:** Solar-lit address plaques and LED backlit numbers: solve night visibility, but add batteries, solar panels, wiring, or visible backing plates.
- **Indirect:** Big-box hardware store numbers or painted curb stencils: inexpensive and immediate, but limited finishes, flat mounting, and generic typography.

---

## Differentiation

- **Key differentiators:**
  1. **Interactive 3D Address Configurator (`ThreeNumberCustomizer`):** Type your exact 1 to 5 characters, switch between 4 typefaces, 3 sizes, and 19 colors across two finish lines, and drag or click `Front`, `Angle`, and `Side` views to inspect stand-off wall spacing.
  2. **100-Bundle Launch Run:** Homepage ordering focuses on a limited run of the first 100 complete 1 to 5 character Launch Bundles in one unified finish, size, and typeface. Once 100 sell out, `/` automatically shifts to individual ordering at `/shop`.
  3. **Two Clear Product Lines:**
     - **GHN UV Glow (5 fluorescent colors):** Designed for passive glow after dark with no wiring or batteries.
     - **Envision3D Non-Glow (14 PLA Basic, Matte, and Metallic Silk colors):** Lower-cost architectural finishes for high-contrast daylight and shaded facades.
  4. **Concealed Rear-Mount Design Intent (`about.tsx`):** Designed to mount from behind on spacers so the front face stays clean without exposed screw heads. `[Needs confirmation: final included hardware spec and installation method.]`
- **How we do it differently:** Individual 3D-printed characters tailored to each glyph's width, previewed together in real time and ordered either as a matched homepage Launch Bundle or piece-by-piece in `/shop`.
- **Why that's better:** Buyers see their actual address combination (for example `102A` with narrow `1` and wide `A`) and exact bundle price before adding to cart, with free US shipping kicking in at $50.

---

## Objections

| Objection                                                             | Verified Honest Response                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **"How do I know my address digits and letters will look balanced?"** | Type up to 5 numbers or letters right on the homepage to preview your exact combination in 3D, switch typefaces, and rotate between Front, Angle, and Side views.                                                                                                                        |
| **"What is the difference between the Launch Bundle and Shop?"**      | The Launch Bundle lets you build 1 to 5 matching characters in one click on the homepage, capped at the first 100 bundles. If you need 6+ characters or want to mix colors, sizes, or finishes, order individual characters in `/shop`.                                                  |
| **"Do I need wiring or batteries for the UV Glow line?"**             | No wiring or batteries are needed. GHN's UV Glow line is designed for the material itself to glow after dark, though the on-screen 3D canvas is a preview and final outdoor glow/finish checks are still underway before shipping.                                                       |
| **"What are the non-glow colors made from, and what do they cost?"**  | Envision3D finishes use Bambu Lab PLA (Basic, Matte, and Metallic Silk) across 14 colors starting at $7.99 per Small character, $11.99 Medium, and $15.99 Large. `[Needs confirmation: material spec for the GHN UV Glow line. May 2026 doc claimed PETG, which is unverified in code.]` |
| **"How much is shipping?"**                                           | Standard US shipping is $4.99, and orders of $50 or more ship free.                                                                                                                                                                                                                      |
| **"Are these ready to ship today?"**                                  | `[Pre-launch / remove or update when LIVE_CHECKOUT opens]` We are currently finishing hardware, fit, and outdoor finish testing before enabling live orders.                                                                                                                             |

- **Anti-persona:** Buyers who want traditional cast-iron, hand-carved wood, or flush-mounted vintage plaques, or anyone outside the US (checkout currently validates US shipping addresses only).

---

## Switching Dynamics

- **Push:** Hard-to-read house numbers at dusk or night; flat numbers with exposed screws or bulky backing plates.
- **Pull:** Seeing your exact address in 3D with floating wall spacing, matching finishes across all digits, and passive UV Glow options with no wiring.
- **Habit:** Leaving old builder-grade numbers on the house or picking mismatched digits off a hardware-store rack.
- **Anxiety:** Wondering whether 3D-printed finishes hold up outdoors, how bright the passive glow looks in real life, and how the rear mounting works on brick, wood, or stucco.

---

## Customer Language

- **How they describe the problem (hypothesized/placeholder until verified with real buyer interviews):** `[Needs confirmation from real customer feedback: e.g., "Drivers miss our house after dark" / "I want floating numbers without running low-voltage wire."]`
- **How they describe us:** `[Needs confirmation from post-launch customer reviews]`
- **Words to use:** Launch Bundle, custom address bundle, floating wall spacing, stand-off spacers, UV Glow, Envision3D finishes (Basic Solid, Matte Finish, Metallic Silk), 3D preview, Modern Sans, Classic Serif, Bold Stencil, Elegant Script, free US shipping at $50+.
- **Words to avoid:** Guaranteed waterproof/freezeproof ratings (until tested), PETG (unless confirmed for UV Glow), included drill bits/templates (until confirmed), "streamline," "optimize," "innovative," exclamation-heavy hype, AI contrast reveals ("it's not X, it's Y").

### Verified Glossary

| Term                     | Meaning in GHN                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Launch Bundle**        | Homepage offer for 1 to 5 matching characters in one finish, color, size, and typeface; capped at 100 total bundles (`BUNDLE_LIMIT`). |
| **UV Glow (GHN line)**   | Five fluorescent glow colors (Green, Yellow, Pink, Blue, Orange) at $9.99 / $14.99 / $19.99 per character.                            |
| **Envision3D**           | Fourteen non-glow Bambu Lab PLA finishes (Basic Solid, Matte Finish, Metallic Silk) at $7.99 / $11.99 / $15.99 per character.         |
| **Individual (`/shop`)** | Single-character ordering for 6+ character addresses or mixed colors, sizes, and finishes.                                            |

---

## Brand Voice

- **Tone:** Architectural, calm, direct, honest. Inspired by Dwell and ArchDaily without sounding stiff or inflated.
- **Style:** Plain words, short sentences, specific dimensions and prices, transparent about pre-launch testing and preview limits. Skip eyebrow badges and do not display the bundle limit cap on the storefront homepage; lead directly with the Launch Bundle and clear copy about 3D-printed glow-in-the-dark house numbers.
- **Personality:** Clean, grounded, practical, design-forward.

---

## Proof Points

- **Verified product facts:**
  - Interactive 3D WebGL preview (`Front`, `Angle`, `Side` + drag rotation) with live spacer geometry.
  - 19 total colors (5 UV Glow + 14 Envision3D), 3 sizes (`2" × 3" × 1"`, `4" × 3" × 1"`, `6" × 4" × 1"`), 4 typefaces.
  - Limited Launch Run of 100 bundles enforced in backend (`BUNDLE_LIMIT=100`).
  - Transparent shipping: $4.99 US flat rate, free at $50+.
- **Testimonials / Customer Metrics:** `[None verified yet; collect after first Launch Bundle shipments.]`

---

## Goals

- **Business goal:** Launch cleanly with the first 100 custom Launch Bundles once physical glyph qualification, hardware/fit testing, outdoor finish checks, and store policies are finalized (`docs/store-launch.md`).
- **Primary conversion action:** Configure a 1 to 5 character Launch Bundle in the 3D customizer and add it to cart (and complete Stripe checkout once `LIVE_CHECKOUT` is enabled).
- **Secondary conversion action:** Route buyers needing 6+ characters or mixed styles to `/shop` for individual characters.

---

## Flagged Unverified Claims from May 2026 Draft (`[Needs confirmation]`)

Do **not** publish these on `glowinghousenumbers.com` unless Cameron verifies them:

1. **Polymer / durability specs:** "industrial-grade, UV-stabilized, weather-proof PETG polymers," "80°C/176°F" heat tolerance, "sub-zero winter freeze" resistance (`store.tsx` specifies Bambu Lab PLA for Envision3D; `about.tsx` says outdoor finish checks are still underway).
2. **Included mounting hardware & dimensions:** Exact `1/2"` stand-off distance, "concealed stainless steel mounting studs and stand-off spacers included in every bundle," and epoxy installation instructions (`about.tsx` says hardware and fit are still being tested).
3. **Drilling template & bit size:** "full-scale paper alignment drilling template included" and `11/64"` drill bit specification.
4. **Glow performance:** "absorbs ambient UV rays even on cloudy days," "intense neon under-glow halo," or specific hours of afterglow (`about.tsx` notes the on-screen glow illustrates the effect being aimed for).
5. **Pricing / production claims:** "1/5th the cost of steel," "$40-$80 per digit" competitor pricing, and "sliced, printed, tapped, and packed locally in our edge print farm."
