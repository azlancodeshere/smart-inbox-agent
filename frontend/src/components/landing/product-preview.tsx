import { Check } from "lucide-react";
import { DashboardPreview } from "./dashboard-preview";
import { SectionHeading } from "./section-heading";

const highlights = [
  "Inbox overview",
  "Email classification",
  "Priority indicators",
  "AI-generated response",
  "Processing status",
];

export function ProductPreview() {
  return (
    <section id="product" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/4 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-blue-600/[0.1] blur-[140px]" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Product preview"
          title={
            <>
              One screen for your{" "}
              <span className="bg-gradient-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent">
                entire email pipeline
              </span>
            </>
          }
          description="See what the AI decided, why it decided it, and what happens next — without opening a single message."
        />

        <ul className="mx-auto mt-9 flex max-w-3xl flex-wrap justify-center gap-2.5">
          {highlights.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors duration-300 hover:border-blue-500/30 hover:text-white sm:text-sm"
            >
              <Check className="h-3.5 w-3.5 text-blue-400" />
              {item}
            </li>
          ))}
        </ul>

        <div className="relative mt-12">
          {/* glow + corner accents */}
          <div className="pointer-events-none absolute -inset-8 rounded-[2.5rem] bg-gradient-to-tr from-blue-600/15 via-transparent to-blue-600/15 blur-3xl" />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-px -top-px h-16 w-16 rounded-tl-2xl border-l-2 border-t-2 border-blue-500/40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-px -right-px h-16 w-16 rounded-br-2xl border-b-2 border-r-2 border-blue-500/40"
          />

          <div className="relative">
            <DashboardPreview variant="full" />
          </div>
        </div>
      </div>
    </section>
  );
}
