import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function CTA() {
  return (
    <section className="relative overflow-hidden border-t border-white/[0.06] py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="eb-grid absolute inset-0 opacity-70" />
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/[0.16] blur-[130px]" />
      </div>

      <div className="mx-auto w-full max-w-4xl px-5 text-center sm:px-6">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-[0_20px_45px_-18px_rgba(255,255,255,0.55)] ring-1 ring-inset ring-white/25">
          <Sparkles className="h-6 w-6 text-[#070809]" />
        </span>

        <h2 className="mt-7 text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
          Ready to make your{" "}
          <span className="bg-gradient-to-r from-white to-blue-300 bg-clip-text text-transparent">
            inbox smarter?
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
          Let EmailBot take care of repetitive email tasks so you can focus on
          what really matters.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/signup"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-semibold text-[#070809] shadow-[0_25px_60px_-25px_rgba(255,255,255,0.55)] ring-1 ring-inset ring-white/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200 sm:w-auto sm:text-base"
          >
            Get started with EmailBot
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>

          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-7 py-4 text-sm font-semibold text-slate-200 transition-all duration-200 hover:border-white/20 hover:bg-white/[0.06] sm:w-auto sm:text-base"
          >
            I already have an account
          </Link>
        </div>
      </div>
    </section>
  );
}
