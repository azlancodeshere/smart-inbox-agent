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
    title: "Own your auth",
    description:
      "Sessions are signed with your own Auth.js secret and email/password credentials are hashed with bcrypt.",
  },
  {
    icon: EyeOff,
    title: "Scoped to your account",
    description:
      "Every email, draft, notification and activity entry is filtered by the signed-in user ID.",
  },
  {
    icon: RefreshCw,
    title: "Safe token refresh",
    description:
      "Gmail access tokens are refreshed via OAuth and stored on your account so re-consent is only needed when scopes change.",
  },
  {
    icon: ShieldCheck,
    title: "Clear data flow",
    description:
      "One PostgreSQL schema, explicit migrations and a readable API — receive, analyze, draft, notify.",
  },
];

export function Trust() {
  return (
    <section id="security" className="scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="ink-card-lime px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
          <SectionHeading
            eyebrow="Built with intent"
            align="left"
            title={
              <>
                Designed around{" "}
                <span className="font-serif italic font-normal text-[#C85A3F]">
                  four simple principles.
                </span>
              </>
            }
            description="The way EmailBot is built, expressed as design principles rather than certifications."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {principles.map((principle) => (
              <div
                key={principle.title}
                className="flex items-start gap-4 border border-[#D5E6DC] bg-surface p-5 shadow-[0_6px_18px_-10px_rgba(23,107,91,0.2)] sm:p-6"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#D5E6DC] bg-teal text-lime">
                  <principle.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-ink">{principle.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-ink-soft">
                    {principle.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 ink-label flex items-start gap-2 text-ink">
            <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Design goals, not third-party certifications or audited guarantees.
          </p>
        </div>
      </div>
    </section>
  );
}
