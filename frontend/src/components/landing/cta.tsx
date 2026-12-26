import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

export function CTA() {
  return (
    <section className="border-t-2 border-ink bg-ink py-24 text-paper sm:py-28">
      <div className="ink-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto w-full max-w-4xl px-5 text-center sm:px-6">
        <span className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-lime bg-lime text-ink shadow-[4px_4px_0_var(--rust)]">
          <Zap className="h-6 w-6" />
        </span>

        <h2 className="mt-7 text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
          Ready to make your{" "}
          <span className="font-serif italic font-normal text-lime">
            inbox smarter?
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-paper/70 sm:text-lg">
          Let EmailBot handle the repetitive email work so you can spend your
          attention on the messages that actually matter.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup" className="ink-btn ink-btn-lime px-7 py-4 text-sm">
            Get started with EmailBot
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="ink-btn border-paper bg-ink text-paper shadow-[3px_3px_0_var(--lime)] px-7 py-4 text-sm"
          >
            I already have an account
          </Link>
        </div>
      </div>
    </section>
  );
}
