import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

export function CTA() {
  return (
    <section className="border-t border-[#D5E6DC] bg-gradient-to-b from-[#EAF6EE] to-[#F6FAF4] py-24 sm:py-28">
      <div className="ink-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative mx-auto w-full max-w-4xl px-5 text-center sm:px-6">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-teal shadow-[0_12px_28px_-14px_rgba(23,107,91,0.3)]">
          <Sparkles className="h-6 w-6" />
        </span>

        <h2 className="mt-7 text-4xl font-bold leading-[1.02] tracking-tight text-ink sm:text-6xl">
          Ready to make your{" "}
          <span className="font-serif italic font-normal text-teal">
            inbox smarter?
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg">
          Let EmailBot handle the repetitive email work so you can spend your
          attention on the messages that actually matter.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup" className="ink-btn ink-btn-lime px-7 py-4 text-sm">
            Get started with EmailBot
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="ink-btn bg-white px-7 py-4 text-sm">
            I already have an account
          </Link>
        </div>
      </div>
    </section>
  );
}
