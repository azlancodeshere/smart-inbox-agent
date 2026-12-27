import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const isCenter = align === "center";

  return (
    <div className={isCenter ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <p className="ink-label inline-flex items-center gap-2 text-[#C85A3F]">
        <span className="inline-block h-2.5 w-2.5 bg-[#D9664A]" />
        {eyebrow}
      </p>
      <h2 className="mt-4 text-4xl font-bold leading-[1.03] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-5 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
