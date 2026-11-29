import { Bell, Brain, Mail, ServerCog } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

type Step = {
  number: string;
  title: string;
  description: string;
  meta: string;
  icon: LucideIcon;
};

const steps: Step[] = [
  {
    number: "01",
    title: "Receive",
    description: "EmailBot receives every new email the moment it lands.",
    meta: "Inbound capture",
    icon: Mail,
  },
  {
    number: "02",
    title: "Analyze",
    description:
      "AI reads intent, assigns a category and scores how urgent it is.",
    meta: "Intent · category · priority",
    icon: Brain,
  },
  {
    number: "03",
    title: "Process",
    description:
      "Background workers build a response while you keep working.",
    meta: "Queue-backed workers",
    icon: ServerCog,
  },
  {
    number: "04",
    title: "Notify",
    description:
      "Important updates reach you instantly over WhatsApp.",
    meta: "Delivery alerts",
    icon: Bell,
  },
];

export function Workflow() {
  return (
    <section
      id="workflow"
      className="relative scroll-mt-24 overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-24 sm:py-28"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-[320px] w-[760px] -translate-x-1/2 rounded-full bg-blue-600/[0.08] blur-[120px]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          accent="text-blue-400"
          title={
            <>
              From inbox to action in{" "}
              <span className="bg-gradient-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent">
                four steps
              </span>
            </>
          }
          description="A continuous pipeline: emails flow in, get understood, are handled in the background, and you only hear about what matters."
        />

        <div className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* connecting line (visible between cards on large screens) */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-6 right-6 top-[46px] hidden h-px bg-gradient-to-r from-blue-500/50 via-blue-400/30 to-white/10 lg:block"
          />

          {steps.map((step) => (
            <article
              key={step.number}
              className="group relative z-10 rounded-2xl border border-white/[0.07] bg-[#0B0C0F] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/15"
            >
              <div className="flex items-start justify-between">
                <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 to-white/[0.06] ring-1 ring-inset ring-white/10 transition duration-300 group-hover:ring-blue-400/50">
                  <step.icon className="h-5 w-5 text-blue-300" />
                </span>

                <span className="text-3xl font-black leading-none tracking-tighter text-white/[0.07] transition-colors duration-300 group-hover:text-white/15">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-white">
                {step.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {step.description}
              </p>

              <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] font-medium uppercase tracking-wider text-slate-500 transition-colors duration-300 group-hover:text-blue-300">
                {step.meta}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
