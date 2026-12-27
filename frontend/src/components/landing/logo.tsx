import Link from "next/link";
import { Mail } from "lucide-react";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  href?: string;
};

const sizes = {
  sm: { box: "h-8 w-8", icon: "h-4 w-4", text: "text-base" },
  md: { box: "h-10 w-10", icon: "h-5 w-5", text: "text-xl" },
  lg: { box: "h-12 w-12", icon: "h-6 w-6", text: "text-2xl" },
};

export function Logo({ size = "md", href = "/" }: LogoProps) {
  const s = sizes[size];

  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span
        className={`relative flex ${s.box} items-center justify-center border border-[#D5E6DC] bg-teal shadow-[3px_3px_0_0_var(--rust)] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5`}
      >
        <Mail className={`${s.icon} text-lime`} strokeWidth={2.4} aria-hidden />
      </span>
      <span className={`${s.text} font-bold tracking-tight text-ink`}>
        EMAIL<span className="text-[#C85A3F]">BOT</span>
      </span>
    </Link>
  );
}
