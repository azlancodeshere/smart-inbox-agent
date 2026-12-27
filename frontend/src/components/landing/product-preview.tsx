import { Check } from "lucide-react";
import { DashboardPreview } from "./dashboard-preview";
import { SectionHeading } from "./section-heading";

const highlights = [
  "Inbox overview",
  "Priority & categories",
  "Star & delete",
  "Editable reply drafts",
  "WhatsApp delivery log",
];

export function ProductPreview() {
  return (
    <section id="product" className="scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The workspace"
          title={
            <>
              One screen for your{" "}
              <span className="font-serif italic font-normal text-[#C85A3F]">
                entire email pipeline.
              </span>
            </>
          }
          description="See what the AI decided, why it decided it, and what happens next — without opening a single message."
        />

        <ul className="mx-auto mt-9 flex max-w-3xl flex-wrap justify-center gap-2.5">
          {highlights.map((item) => (
            <li key={item} className="ink-pill">
              <Check className="h-3 w-3 text-[#C85A3F]" strokeWidth={3} />
              {item}
            </li>
          ))}
        </ul>

        <div className="relative mt-12">
          <div className="ink-card-dark p-2 sm:p-3">
            <DashboardPreview variant="full" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-3 -right-3 h-14 w-14 border-b-4 border-r-4 border-rust"
          />
        </div>
      </div>
    </section>
  );
}
