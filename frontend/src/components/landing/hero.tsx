import Link from "next/link";
import { ArrowRight, Check, MessageCircle, Play, Sparkles, Zap } from "lucide-react";
import { DashboardPreview } from "./dashboard-preview";

const highlights = [
  { icon: Zap, label: "AI classification" },
  { icon: Sparkles, label: "Generated replies" },
  { icon: MessageCircle, label: "WhatsApp alerts" },
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Ambient background — aurora mesh, dotted field and light ring */}
      <div className="eb-hero-bg pointer-events-none absolute inset-0" aria-hidden>
        <div className="eb-aurora absolute" />
        <div className="eb-hero-ring absolute" />
        <div className="eb-grid absolute inset-0 opacity-60" />
        <div className="eb-hero-dots absolute inset-0" />
        <div className="eb-noise absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-[#07080A]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_1fr] lg:gap-12 xl:gap-16">
          {/* ---------------------------------------------------------- */}
          {/* Copy                                                       */}
          {/* ---------------------------------------------------------- */}
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1.5 pl-2 pr-3.5 text-xs font-medium text-slate-200 backdrop-blur">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-400">
                <Sparkles className="h-3 w-3 text-white" />
              </span>
              AI-powered email automation
            </div>

            <h1 className="mt-6 text-[2.6rem] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl xl:text-[4.25rem]">
              Your inbox,{" "}
              <span className="bg-gradient-to-r from-white via-sky-100 to-indigo-300 bg-clip-text text-transparent">
                handled intelligently.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              Meet your AI-powered email assistant. Analyze emails, prioritize
              what matters, generate smart replies, and automate your workflow.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#070809] shadow-[0_20px_50px_-25px_rgba(255,255,255,0.6)] ring-1 ring-inset ring-white/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200 sm:text-base"
              >
                Start automating
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <Link
                href="#workflow"
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur transition-all duration-200 hover:border-white/20 hover:bg-white/[0.06] sm:text-base"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white/5 transition group-hover:border-blue-400/50 group-hover:bg-blue-500/15">
                  <Play className="h-2.5 w-2.5 fill-current text-blue-300" />
                </span>
                See how it works
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              {highlights.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2 text-sm text-slate-400"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-500/15 ring-1 ring-blue-500/30">
                    <Check className="h-2.5 w-2.5 text-blue-400" />
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>

          {/* ---------------------------------------------------------- */}
          {/* Product visual                                              */}
          {/* ---------------------------------------------------------- */}
          <div className="relative">
            {/* glow plate */}
            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-blue-600/20 via-white/[0.04] to-sky-500/15 blur-3xl" />

            {/* floating chips */}
            <div className="eb-float absolute -left-3 top-10 z-10 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0B0C0F]/90 px-3 py-2 text-xs font-medium text-slate-200 shadow-2xl shadow-black/50 backdrop-blur-xl sm:flex lg:-left-8">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/15">
                <Zap className="h-3.5 w-3.5 text-blue-300" />
              </span>
              Priority detected · High
            </div>

            <div
              className="eb-float-slow absolute -bottom-5 right-2 z-10 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0B0C0F]/90 px-3 py-2 text-xs font-medium text-slate-200 shadow-2xl shadow-black/50 backdrop-blur-xl sm:flex lg:-right-6"
              style={{ animationDelay: "1.4s" }}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/15">
                <MessageCircle className="h-3.5 w-3.5 text-blue-300" />
              </span>
              WhatsApp notification sent
            </div>

            <div className="relative">
              <DashboardPreview variant="compact" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
