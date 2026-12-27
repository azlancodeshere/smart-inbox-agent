import { BrainCircuit, MessageCircle, Sparkles, Workflow } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

type Feature = {
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
};

const features: Feature[] = [
  {
    number: "01",
    icon: BrainCircuit,
    title: "Email intelligence",
    description:
      "Every incoming message is categorized, summarized and scored so urgent requests never get buried.",
    tag: "Classification · priority",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "Reply drafts",
    description:
      "Context-aware drafts in selectable tones, editable in place and ready to approve in one click.",
    tag: "Professional · friendly · concise",
  },
  {
    number: "03",
    icon: Workflow,
    title: "Live automation",
    description:
      "Automation rules, starred mail and activity logs are stored in PostgreSQL and stay in sync.",
    tag: "Prisma · PostgreSQL",
  },
  {
    number: "04",
    icon: MessageCircle,
    title: "WhatsApp alerts",
    description:
      "Forward important summaries straight to your phone, with a full delivery log in the dashboard.",
    tag: "Instant delivery",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title={
            <>
              Everything your inbox needs,{" "}
              <span className="font-serif italic font-normal text-[#C85A3F]">
                nothing it doesn&apos;t.
              </span>
            </>
          }
          description="Four sharp tools that turn an overwhelming inbox into a calm, deliberate workflow."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="ink-card flex flex-col p-6 transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center border border-[#D5E6DC] bg-[#D9F2E6]">
                  <feature.icon className="h-5 w-5 text-ink" />
                </span>
                <span className="font-mono text-2xl font-bold text-white-2">
                  {feature.number}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold tracking-tight text-ink">
                {feature.title}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-6 text-ink-soft">
                {feature.description}
              </p>
              <div className="mt-6 border-t border-[#D5E6DC] pt-3 ink-label text-[#C85A3F]">
                {feature.tag}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
