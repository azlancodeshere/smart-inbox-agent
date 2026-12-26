import { Bell, Brain, Mail, ServerCog } from "lucide-react";
import type { LucideIcon } from "lucide-react";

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
    title: "Sync",
    description: "Connect Google once and pull your recent Gmail messages into EmailBot.",
    meta: "Gmail API · OAuth",
    icon: Mail,
  },
  {
    number: "02",
    title: "Understand",
    description: "Intent, category, priority score and a short summary land on every email.",
    meta: "Category · priority",
    icon: Brain,
  },
  {
    number: "03",
    title: "Draft",
    description: "Pick a tone, edit the reply, and send it when you're happy with it.",
    meta: "Editable drafts",
    icon: ServerCog,
  },
  {
    number: "04",
    title: "Notify",
    description: "Forward summaries to WhatsApp and watch everything in the activity log.",
    meta: "WhatsApp · activity",
    icon: Bell,
  },
];

export function Workflow() {
  return (
    <section
      id="workflow"
      className="scroll-mt-24 border-y-2 border-ink bg-ink py-24 text-paper sm:py-28"
    >
      <div className="ink-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="relative">
          <p className="ink-label inline-flex items-center gap-2 text-lime">
            <span className="inline-block h-2.5 w-2.5 bg-lime" />
            The pipeline
          </p>
          <h2 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.03] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            From inbox to action in{" "}
            <span className="font-serif italic font-normal text-lime">four steps.</span>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-paper/70 sm:text-lg">
            A clear, inspectable flow: mail comes in, gets understood, is drafted
            for your approval, and only the important things reach your phone.
          </p>
        </div>

        <div className="mt-14 grid border-2 border-paper/30 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article
              key={step.number}
              className={`flex flex-col p-6 transition-colors duration-150 hover:bg-paper/10 ${
                index !== steps.length - 1 ? "lg:border-r-2 lg:border-paper/30" : ""
              } ${index < 2 ? "border-b-2 border-paper/30 sm:border-b-0" : ""} ${
                index === 0 ? "sm:border-r-2 sm:border-paper/30" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center border-2 border-lime bg-lime text-ink">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-4xl font-bold leading-none text-paper/20">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-7 text-2xl font-bold tracking-tight text-paper">
                {step.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-paper/70">
                {step.description}
              </p>
              <p className="mt-6 border-t border-paper/25 pt-3 ink-label text-lime">
                {step.meta}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
