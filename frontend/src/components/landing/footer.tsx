import Link from "next/link";
import { Logo } from "./logo";

/**
 * Prerendered once at build time (Next 16 forbids reading the clock while
 * statically rendering), so the footer stays static but never goes stale.
 */
async function getYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

const groups = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Workflow", href: "#workflow" },
      { label: "Technology", href: "#technology" },
      { label: "Security", href: "#security" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Login", href: "/login" },
      { label: "Sign up", href: "/signup" },
    ],
  },
];

export async function Footer() {
  const year = await getYear();
  return (
    <footer className="border-t border-white/[0.06] bg-[#050608]">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo size="sm" />
            <p className="mt-4 text-sm leading-6 text-slate-500">
              AI-powered email automation — classify, prioritize, reply and
              get notified without living in your inbox.
            </p>
          </div>

          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {year} EmailBot. All rights reserved.
          </p>
          <p className="text-xs text-slate-600">
            Built with Next.js, Prisma, Redis & BullMQ.
          </p>
        </div>
      </div>
    </footer>
  );
}
