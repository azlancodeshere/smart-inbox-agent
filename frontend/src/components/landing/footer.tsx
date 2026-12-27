import Link from "next/link";
import { Logo } from "./logo";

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
      { label: "Preview", href: "#product" },
      { label: "Principles", href: "#security" },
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
    <footer className="border-t border-[#D5E6DC] bg-[#EEF5F0] text-ink">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo size="sm" />
            <p className="mt-4 text-sm leading-6 text-ink-soft">
              An AI mailroom that classifies, prioritizes, drafts and notifies —
              without living in your inbox.
            </p>
          </div>

          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="ink-label text-[#C85A3F]">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm font-medium text-ink transition-colors hover:text-[#C85A3F]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#D5E6DC] pt-6 sm:flex-row">
          <p className="ink-label text-ink-soft">
            © {year} EmailBot. All rights reserved.
          </p>
          <p className="ink-label text-ink-soft">
            Next.js · Prisma · PostgreSQL
          </p>
        </div>
      </div>
    </footer>
  );
}
