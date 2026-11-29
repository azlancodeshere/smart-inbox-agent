import Link from "next/link";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  href?: string;
};

const sizes = {
  sm: { box: "h-8 w-8 rounded-lg", icon: "h-4 w-4", text: "text-base" },
  md: { box: "h-10 w-10 rounded-xl", icon: "h-5 w-5", text: "text-xl" },
  lg: { box: "h-11 w-11 rounded-xl", icon: "h-5 w-5", text: "text-2xl" },
};

export function Logo({ size = "md", href = "/" }: LogoProps) {
  const s = sizes[size];

  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span
        className={`relative flex ${s.box} items-center justify-center bg-white shadow-[0_10px_30px_-12px_rgba(255,255,255,0.55)] ring-1 ring-white/20 transition-transform duration-300 group-hover:-translate-y-0.5`}
      >
        {/* subtle edge shading so the tile reads as a physical object */}
        <span className="absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/0 to-black/10" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`relative ${s.icon} text-[#070809]`}
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m3 7 8.4 5.6a1.5 1.5 0 0 0 1.7 0L21 7" />
          <path d="m17.5 2.5 1 1" />
        </svg>
      </span>

      <span className={`${s.text} font-bold tracking-tight text-white`}>
        Email
        <span className="text-blue-400 transition-colors duration-300 group-hover:text-sky-300">
          Bot
        </span>
      </span>
    </Link>
  );
}
