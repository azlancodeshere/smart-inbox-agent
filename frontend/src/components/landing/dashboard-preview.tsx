import { ArrowUpRight, Check, MessageCircle, Sparkles, Star, Zap } from "lucide-react";

type Variant = "compact" | "full";

const stats = [
  { label: "Received", value: "1,284" },
  { label: "Analyzed", value: "1,096" },
  { label: "High priority", value: "24" },
  { label: "Drafts", value: "532" },
];

const inbox = [
  {
    initials: "JD",
    name: "John Doe",
    subject: "Project collaboration inquiry",
    time: "2m",
    priority: "HIGH",
    active: true,
  },
  {
    initials: "AL",
    name: "Amelia Lin",
    subject: "Re: Q4 invoice approval",
    time: "18m",
    priority: "HIGH",
    active: false,
  },
  {
    initials: "RT",
    name: "Ravi Teja",
    subject: "Newsletter · Product updates",
    time: "1h",
    priority: "LOW",
    active: false,
  },
  {
    initials: "SM",
    name: "Sara Malik",
    subject: "API access request for staging",
    time: "3h",
    priority: "MED",
    active: false,
  },
];

const steps = [
  { label: "Received", state: "DONE" },
  { label: "Summarized", state: "DONE" },
  { label: "Drafted", state: "DONE" },
  { label: "WhatsApp", state: "SENT" },
];

export function DashboardPreview({ variant }: { variant: Variant }) {
  const full = variant === "full";

  return (
    <div className="ink-card overflow-hidden text-ink">
      <div className="flex items-center justify-between border-b border-[#D5E6DC] bg-teal px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 bg-[#D9F2E6]" />
          <span className="ink-label">EMAILBOT / INBOX</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="ink-pill border-lime bg-[#D9F2E6] text-ink">● LIVE</span>
          {full && <span className="ink-label text-white/65">WORKSPACE 01</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-[#D5E6DC] sm:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`px-4 py-3 ${index !== 0 ? "border-l border-[#D5E6DC]" : ""}`}
          >
            <p className="ink-label text-ink-soft">{stat.label}</p>
            <p className="mt-1 font-mono text-xl font-bold tracking-tight">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className={`grid ${full ? "lg:grid-cols-[270px_1fr_260px]" : "sm:grid-cols-[220px_1fr]"}`}>
        <div className="border-b border-[#D5E6DC] bg-[#EEF5F0]/70 sm:border-b-0 sm:border-r-2">
          <div className="flex items-center justify-between border-b border-[#D5E6DC] px-3 py-2.5">
            <span className="ink-label">INBOX</span>
            <span className="ink-pill bg-teal text-white">{inbox.length}</span>
          </div>
          <div className="divide-y-2 divide-[#D5E6DC]">
            {inbox.map((item) => (
              <div
                key={item.name}
                className={`flex items-start gap-2.5 px-3 py-3 ${
                  item.active ? "bg-[#D9F2E6]" : "bg-transparent"
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#D5E6DC] bg-surface font-mono text-[10px] font-bold">
                  {item.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold">{item.name}</p>
                    <span className="font-mono text-[10px] text-ink-soft">{item.time}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-ink-soft">{item.subject}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`ink-pill ${
                        item.priority === "HIGH" ? "bg-[#D9664A] text-surface" : "bg-surface"
                      }`}
                    >
                      {item.priority}
                    </span>
                    {item.active && <Star className="h-3 w-3 fill-ink" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#D5E6DC] pb-3">
            <div>
              <h3 className="text-lg font-bold leading-tight tracking-tight">
                Project collaboration inquiry
              </h3>
              <p className="mt-1 font-mono text-[11px] text-ink-soft">
                JOHN DOE &lt;JOHN@ACME.CO&gt; · TODAY 09:41
              </p>
            </div>
            <span className="ink-pill bg-[#D9664A] text-surface">
              <Zap className="h-3 w-3" />
              8.7 / 10
            </span>
          </div>

          <p className="mt-3 border-l-4 border-[#D5E6DC] bg-[#EEF5F0]/50 p-3 text-xs leading-5 text-ink-soft">
            Hi there, we&apos;d love to explore working together on the new
            platform at Acme. Would you be open to a short call this week?
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="border border-[#D5E6DC] bg-surface p-3">
              <p className="ink-label text-[#C85A3F]">CLASSIFICATION</p>
              <p className="mt-1.5 text-sm font-bold">Business inquiry</p>
              <p className="mt-1 font-mono text-[10px] text-ink-soft">94% confidence</p>
            </div>
            <div className="border border-[#D5E6DC] bg-surface p-3">
              <p className="ink-label text-[#C85A3F]">AI SUMMARY</p>
              <ul className="mt-1.5 space-y-1 text-[11px] leading-4 text-ink-soft">
                <li className="flex gap-1.5">
                  <Check className="h-3 w-3 shrink-0 text-ink" /> Acme wants to collaborate
                </li>
                <li className="flex gap-1.5">
                  <Check className="h-3 w-3 shrink-0 text-ink" /> Intro call requested
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-4 border border-[#D5E6DC] bg-[#D9F2E6] p-3">
            <div className="flex items-center justify-between">
              <p className="ink-label inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                AI REPLY DRAFT
              </p>
              <span className="ink-label">PROFESSIONAL</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-ink">
              Hi John, thanks for reaching out — Thursday 10:00 or Friday 15:00
              works great for a 30-minute intro call.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="ink-btn ink-btn-ink px-3 py-1.5 text-[10px]">
                Approve &amp; send <ArrowUpRight className="h-3 w-3" />
              </span>
              <span className="ink-btn px-3 py-1.5 text-[10px]">Regenerate</span>
            </div>
          </div>
        </div>

        {full && (
          <div className="border-t border-[#D5E6DC] bg-[#EEF5F0]/70 p-4 lg:border-l-2 lg:border-t-0">
            <div className="flex items-center gap-2 border border-[#D5E6DC] bg-surface px-3 py-2">
              <MessageCircle className="h-4 w-4 text-[#C85A3F]" />
              <div className="min-w-0">
                <p className="ink-label text-ink-soft">WHATSAPP</p>
                <p className="font-mono text-xs font-bold">+1 (415) 555-0132</p>
              </div>
            </div>
            <p className="mt-4 ink-label text-[#C85A3F]">PIPELINE</p>
            <ol className="mt-2 space-y-2">
              {steps.map((step) => (
                <li
                  key={step.label}
                  className="flex items-center justify-between border-b border-[#D5E6DC]/20 pb-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="flex h-4 w-4 items-center justify-center bg-teal text-lime">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {step.label}
                  </span>
                  <span className="font-mono text-[10px] text-ink-soft">{step.state}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 ink-card p-3">
              <p className="ink-label text-[#C85A3F]">ACTIVITY</p>
              <ul className="mt-2 space-y-2 text-[11px] text-ink-soft">
                <li>↗ Summary forwarded · 2m</li>
                <li>✳ Reply drafted · 2m</li>
                <li>✓ Email summarized · 2m</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
