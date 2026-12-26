import Link from "next/link";
import { ArrowUpRight, Check, MessageCircle, Zap } from "lucide-react";
import { DashboardPreview } from "./dashboard-preview";

const highlights = [
  "AI classification",
  "Generated replies",
  "WhatsApp alerts",
  "Gmail sync",
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b-2 border-ink">
      <div className="ink-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div className="ink-noise pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute -right-28 -top-28 h-[440px] w-[440px] rounded-full border-2 border-ink bg-lime/35"
        aria-hidden
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div>
            <div className="ink-pill w-fit bg-lime">
              <span className="inline-block h-2 w-2 bg-ink" />
              Now with live Gmail sync
            </div>

            <h1 className="mt-7 text-[3rem] font-bold leading-[0.98] tracking-tight text-ink sm:text-6xl xl:text-[4.6rem]">
              Your inbox,
              <br />
              <span className="font-serif italic font-normal text-rust">handled</span>
              <span className="ml-2 inline-block bg-ink px-3 py-0.5 text-paper">
                for you.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-7 text-ink-soft sm:text-lg">
              An AI mailroom that reads every message, scores what matters,
              drafts the reply and pings you on WhatsApp. No more inbox
              triage. Just the decisions worth making.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/signup" className="ink-btn ink-btn-lime px-6 py-3.5 text-sm">
                Start automating
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="#workflow" className="ink-btn px-6 py-3.5 text-sm">
                See the pipeline
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t-2 border-ink pt-6">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-2 ink-label text-ink">
                  <span className="flex h-4 w-4 items-center justify-center bg-ink text-lime">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="eb-float absolute -left-2 -top-5 z-10 hidden ink-pill bg-rust text-surface sm:inline-flex lg:-left-6">
              <Zap className="h-3 w-3" />
              Priority: high
            </div>
            <div
              className="eb-float-slow absolute -bottom-5 -right-1 z-10 hidden ink-pill bg-lime sm:inline-flex lg:-right-5"
              style={{ animationDelay: "1.2s" }}
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp delivered
            </div>
            <div className="relative">
              <DashboardPreview variant="compact" />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border-t-2 border-ink bg-ink text-paper">
        <div className="ink-marquee-track py-3">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-8 px-4 ink-label">
              <span>GMAIL SYNC</span>
              <span className="text-lime">✳</span>
              <span>AI PRIORITY SCORING</span>
              <span className="text-lime">✳</span>
              <span>REPLY DRAFTS</span>
              <span className="text-lime">✳</span>
              <span>WHATSAPP ALERTS</span>
              <span className="text-lime">✳</span>
              <span>ACTIVITY LOG</span>
              <span className="text-lime">✳</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
