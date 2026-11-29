import { EyeOff, Fingerprint, RefreshCw, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "./section-heading";

type Principle = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const principles: Principle[] = [
  {
    icon: Fingerprint,
    title: "Secure authentication",
    description:
      "Sessions and credentials are handled through established auth flows rather than ad-hoc mechanisms.",
  },
  {
    icon: EyeOff,
    title: "Controlled processing",
    description:
      "Emails are read only by the workflows they belong to, keeping each step scoped and auditable.",
  },
  {
    icon: RefreshCw,
    title: "Reliable background jobs",
    description:
      "Work is queued and retried by workers, so a slow or failed step never silently loses an email.",
  },
  {
    icon: ShieldCheck,
    title: "Secure email workflow",
    description:
      "Data moves through defined stages — receive, analyze, process, notify — instead of loose hand-offs.",
  },
];

export function Trust() {
  return (
    <section id="security" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01] px-6 py-14 sm:px-10 sm:py-16 lg:px-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]" />

          <div className="relative">
            <SectionHeading
              eyebrow="Security & trust"
              align="left"
              accent="text-blue-400"
              title={
                <>
                  Designed around{" "}
                  <span className="bg-gradient-to-r from-white to-blue-300 bg-clip-text text-transparent">
                    four simple principles
                  </span>
                </>
              }
              description="The way EmailBot is built, expressed as design principles rather than certifications."
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {principles.map((principle) => (
                <div
                  key={principle.title}
                  className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] backdrop-blur transition-all duration-300 hover:border-white/20 hover:bg-white/[0.04] sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-slate-300 ring-1 ring-inset ring-white/10 transition duration-300 group-hover:bg-blue-500/15 group-hover:text-blue-300 group-hover:ring-blue-500/40">
                      <principle.icon className="h-5 w-5" />
                    </span>

                    <div>
                      <h3 className="text-sm font-semibold text-white sm:text-base">
                        {principle.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-slate-400">
                        {principle.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 flex items-start gap-2 text-xs leading-5 text-slate-500">
              <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              These are the design goals EmailBot is being built against — not
              third-party certifications or audited guarantees.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
