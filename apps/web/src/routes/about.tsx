import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  Layers,
  Cpu,
  ArrowRight,
  Database,
  Truck,
  Workflow,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  component: AboutComponent,
});

function AboutComponent() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24 px-6 pt-12">
      <div className="max-w-4xl mx-auto space-y-20">
        {/* HERO HEADER */}
        <section className="text-center space-y-6 select-none">
          <div className="inline-flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-full">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-bold tracking-widest text-neutral-400 uppercase">
              The Glowing House Numbers Story
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-none">
            From Workshop Filament <br />
            To Automated Print Farm
          </h1>
          <p className="text-neutral-400 max-w-xl mx-auto text-xs md:text-sm tracking-wide leading-relaxed">
            We merge architectural 3D printing with edge-based cloud logistics
            to build the ultimate custom print-on-demand address sign operation.
          </p>
        </section>

        {/* 1. MATERIAL & PRODUCTION PHYSICS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-[10px] font-extrabold tracking-widest uppercase text-neutral-500 block">
              01 / Polymer Craft
            </span>
            <h2 className="text-2xl font-black uppercase tracking-tight">
              High-Luminance Fluorescent Filaments
            </h2>
            <p className="text-xs leading-relaxed text-neutral-400">
              Traditional glow-in-the-dark plastics fade within minutes. Our
              custom polymer is engineered with highly concentrated fluorescent
              pigments that absorb ambient daytime UV radiation and release a
              steady, high-visibility luminance.
            </p>
            <p className="text-xs leading-relaxed text-neutral-400">
              Each sign is printed at a precise{" "}
              <strong>0.2mm layer resolution</strong>, creating micro-refractive
              grooves that scatter headlights, making the numbers visible in
              complete pitch darkness.
            </p>
          </div>
          <div className="bg-neutral-900/40 border border-neutral-900 rounded-3xl p-6 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-10 bg-emerald-400" />
            <Layers className="h-8 w-8 text-neutral-300" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider">
              The Float Mounting Spec
            </h3>
            <ul className="text-[11px] space-y-2 text-neutral-400 font-medium">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                Nozzle Temp: 220°C for perfect polymer fusion
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                Concealed studs: 2 or 3 steel mounting rods per character
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                Stand-off distance: 1/2-inch architectural shadow gap
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                Weather-proof PETG polymer substrate core
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                Custom full-scale drill alignment map included
              </li>
            </ul>
          </div>
        </section>

        {/* 2. THE EVENT-DRIVEN CLOUD LOGISTICS STACK */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2 select-none">
            <span className="text-[10px] font-extrabold tracking-widest uppercase text-neutral-500 block">
              02 / Architecture
            </span>
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Cloudflare Edge Stack & Shippo Event Hooks
            </h2>
            <p className="text-xs text-neutral-400 leading-relaxed">
              We use Cloudflare Workers and D1 database technology to make our
              operations responsive and resilient.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-neutral-900/30 border border-neutral-900/70 p-6 rounded-2xl space-y-3">
              <Cpu className="h-6 w-6 text-neutral-300" />
              <h3 className="font-extrabold text-xs uppercase text-white tracking-widest">
                Hono edge API
              </h3>
              <p className="text-[11px] leading-relaxed text-neutral-400">
                Our backend runs on a Hono API deployed on Cloudflare Workers
                globally. Endpoints handle customized bundle parameters,
                inventory status, and admin dashboards with low latency.
              </p>
            </div>
            <div className="bg-neutral-900/30 border border-neutral-900/70 p-6 rounded-2xl space-y-3">
              <Database className="h-6 w-6 text-neutral-300" />
              <h3 className="font-extrabold text-xs uppercase text-white tracking-widest">
                Drizzle & D1
              </h3>
              <p className="text-[11px] leading-relaxed text-neutral-400">
                Addresses and print configurations are saved securely inside D1
                SQLite databases. Drizzle ORM manages strict schemas, fast order
                additions, and tracking for abandoned carts.
              </p>
            </div>
            <div className="bg-neutral-900/30 border border-neutral-900/70 p-6 rounded-2xl space-y-3">
              <Truck className="h-6 w-6 text-neutral-300" />
              <h3 className="font-extrabold text-xs uppercase text-white tracking-widest">
                Shippo Label Loops
              </h3>
              <p className="text-[11px] leading-relaxed text-neutral-400">
                When an order completes payment via Stripe, a server-side event
                triggers the Shippo API to compute rates, generate shipping
                labels, and send customer emails.
              </p>
            </div>
          </div>
        </section>

        {/* 3. FUTURE SCALING ROADMAP: THE PRINT FARM */}
        <section className="bg-neutral-900/20 border border-neutral-900 rounded-3xl p-8 space-y-8">
          <div className="flex items-center gap-3">
            <Workflow className="h-8 w-8 text-neutral-400" />
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight">
                Farm Roadmap: Workshop to Automation
              </h2>
              <p className="text-[11px] text-neutral-500 font-bold uppercase tracking-widest">
                Scaling the print farm and employee fulfillment queues
              </p>
            </div>
          </div>

          <div className="relative border-l border-neutral-800 ml-4 space-y-8 text-left">
            <div className="relative pl-6">
              <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-white shadow-[0_0_8px_#FFF]" />
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white">
                Phase 1: Local Customizer & UI Studio
              </h4>
              <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                Deploy the TanStack Start studio with live 3D Three.js
                float-mounting customization. Establish the local printer
                calibrations and filament specs. (Current stage)
              </p>
            </div>
            <div className="relative pl-6">
              <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-neutral-800" />
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-neutral-500">
                Phase 2: D1 Printing Queue & Stripe Gates
              </h4>
              <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                Wire up Drizzle ORM and D1 SQLite tables. Establish Hono secure
                endpoints to receive Stripe checkout callbacks and write paid
                configurations into the active print job queues.
              </p>
            </div>
            <div className="relative pl-6">
              <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-neutral-800" />
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-neutral-500">
                Phase 3: Automated Shippo Logistics
              </h4>
              <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                Build the worker command dashboard. Print operators mark orders
                as completed, which immediately calls Shippo, prints the
                adhesive labels, and triggers tracking emails to users.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER CTA */}
        <section className="text-center select-none pt-4">
          <h3 className="font-black text-xl uppercase tracking-tight mb-4">
            Experience the 3D Customizer
          </h3>
          <Link to="/">
            <button className="bg-white hover:bg-neutral-200 text-black font-extrabold text-xs uppercase tracking-widest px-6 py-4 rounded-xl flex items-center gap-2 mx-auto cursor-pointer transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]">
              Open 3D Design Studio <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </section>
      </div>
    </div>
  );
}
