import { BrainCircuit, MessageCircle, Sparkles, Workflow } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
};

const features: Feature[] = [
  {
    icon: BrainCircuit,
    title: "AI Email Intelligence",
    description:
      "Every incoming message is understood, categorized and scored so nothing important slips through.",
    tag: "Classification · priority",
  },
  {
    icon: Sparkles,
    title: "Smart Reply Generation",
    description:
      "Context-aware drafts written in your tone, ready to review and send in a single click.",
    tag: "Drafts on demand",
  },
  {
    icon: Workflow,
    title: "Background Automation",
    description:
      "Queued workers handle the heavy lifting asynchronously — reliable, retry-safe and observable.",
    tag: "Redis · BullMQ workers",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Notifications",
    description:
      "Time-sensitive emails and processing updates pushed straight to the channel you already check.",
    tag: "Real-time alerts",
  },
];

export function Features() {
  return (
    <section id="features" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Features"
          title={
            <>
              Everything your inbox needs,{" "}
              <span className="bg-gradient-to-r from-white to-blue-300 bg-clip-text text-transparent">
                nothing it doesn’t
              </span>
            </>
          }
          description="Four focused capabilities that turn an overwhelming inbox into a calm, automated workflow."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.04] hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_30px_60px_-35px_rgba(59,130,246,0.55)]"
            >
              {/* hover spotlight */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-blue-600/25 to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

              <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.07] text-slate-300 ring-1 ring-inset ring-white/10 transition-all duration-300 group-hover:bg-blue-500/15 group-hover:text-blue-300 group-hover:ring-blue-500/40">
                <feature.icon className="h-5 w-5" />
              </div>

              <h3 className="relative mt-5 text-base font-semibold text-white">
                {feature.title}
              </h3>

              <p className="relative mt-2.5 text-sm leading-6 text-slate-400">
                {feature.description}
              </p>

              <div className="relative mt-5 flex items-center gap-2 border-t border-white/[0.08] pt-4 text-[11px] font-medium uppercase tracking-wider text-slate-500 transition-colors duration-300 group-hover:text-blue-300">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {feature.tag}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
