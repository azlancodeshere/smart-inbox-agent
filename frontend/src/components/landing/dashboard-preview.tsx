import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Bot,
  Check,
  CheckCircle2,
  Clock3,
  Inbox,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";

type Variant = "compact" | "full";

/* ------------------------------------------------------------------ */
/* Mock data (frontend only — nothing is wired to a backend)          */
/* ------------------------------------------------------------------ */

const stats = [
  { label: "Emails received", value: "1,284", meta: "+12.8% this week", icon: Mail },
  { label: "AI processed", value: "1,096", meta: "85.3% of inbox", icon: Bot },
  { label: "High priority", value: "24", meta: "Needs attention", icon: Zap },
  { label: "Replies drafted", value: "532", meta: "Ready to review", icon: Sparkles },
];

const inbox = [
  {
    initials: "JD",
    name: "John Doe",
    subject: "Project collaboration inquiry",
    time: "2m",
    category: "Business inquiry",
    priority: "High",
    tone: "blue" as const,
    active: true,
  },
  {
    initials: "AL",
    name: "Amelia Lin",
    subject: "Re: Q4 invoice approval",
    time: "18m",
    category: "Finance",
    priority: "Medium",
    tone: "sky" as const,
    active: false,
  },
  {
    initials: "RT",
    name: "Ravi Teja",
    subject: "Newsletter · Product updates",
    time: "1h",
    category: "Low signal",
    priority: "Low",
    tone: "slate" as const,
    active: false,
  },
  {
    initials: "SM",
    name: "Sara Malik",
    subject: "API access request for staging",
    time: "3h",
    category: "Support",
    priority: "Medium",
    tone: "sky" as const,
    active: false,
  },
];

const pipeline = [
  { label: "Received", detail: "Inbound webhook", done: true },
  { label: "Classified", detail: "Business inquiry · high", done: true },
  { label: "Drafted", detail: "Reply generated", done: true },
  { label: "Notify", detail: "WhatsApp alert queued", done: false },
];

/* ------------------------------------------------------------------ */
/* Small building blocks                                              */
/* ------------------------------------------------------------------ */

function WindowChrome({ url }: { url: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
      <div className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center">
        <span className="truncate rounded-md border border-white/[0.06] bg-black/30 px-3 py-1 text-[11px] text-slate-500">
          {url}
        </span>
      </div>

      <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400 sm:flex">
        <span className="relative flex h-1.5 w-1.5">
          <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        Live
      </span>
    </div>
  );
}

function StatTile({ stat }: { stat: (typeof stats)[number] }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition-colors duration-300 hover:border-blue-500/25 hover:bg-white/[0.035]">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] leading-4 text-slate-500">{stat.label}</p>
        <stat.icon className="h-3.5 w-3.5 shrink-0 text-blue-400/80" />
      </div>
      <p className="mt-2 text-xl font-bold tracking-tight text-white">
        {stat.value}
      </p>
      <p className="mt-0.5 truncate text-[11px] text-slate-500">{stat.meta}</p>
    </div>
  );
}

function CategoryBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-blue-500/25 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
      <MessageSquare className="h-3 w-3" />
      {label}
    </span>
  );
}

function PriorityBadge({ level }: { level: "High" | "Medium" | "Low" }) {
  const tones = {
    High: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    Medium: "border-orange-500/25 bg-orange-500/10 text-orange-300",
    Low: "border-slate-500/25 bg-slate-500/10 text-slate-400",
  } as const;

  const icons = { High: Zap, Medium: Activity, Low: Clock3 } as const;
  const Icon = icons[level];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${tones[level]}`}
    >
      <Icon className="h-3 w-3" />
      {level} priority
    </span>
  );
}

function PanelLabel({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
      <Icon className="h-3.5 w-3.5 text-blue-400/80" />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Compact variant — used in the hero                                 */
/* ------------------------------------------------------------------ */

function CompactPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C0F]/95 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      <WindowChrome url="app.emailbot.dev/inbox" />

      {/* Title row */}
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20">
            <Inbox className="h-4 w-4 text-blue-400" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Inbox overview</p>
            <p className="text-[11px] text-slate-500">Today, all mailboxes</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-400">
          Last 7 days
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2.5 p-4 sm:p-5">
        {stats.map((stat) => (
          <StatTile key={stat.label} stat={stat} />
        ))}
      </div>

      {/* Recent email */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="flex items-center justify-between">
            <PanelLabel icon={Sparkles}>Recent email</PanelLabel>
            <span className="text-[11px] text-slate-500">2 min ago</span>
          </div>

          <div className="mt-3 flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/40 to-sky-500/30 text-xs font-bold text-blue-100 ring-1 ring-white/10">
              JD
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                John Doe
              </p>
              <p className="truncate text-xs text-slate-500">
                Project collaboration inquiry
              </p>
            </div>
            <span className="ml-auto shrink-0 text-[11px] text-slate-500">
              09:41
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <CategoryBadge label="Business inquiry" />
            <PriorityBadge level="High" />
          </div>

          {/* AI response */}
          <div className="mt-3 rounded-lg border border-blue-500/15 bg-gradient-to-b from-blue-500/[0.07] to-transparent p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI-generated response
              </div>
              <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                Draft
              </span>
            </div>
            <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-400">
              Hi John, thanks for reaching out — we’d love to explore the
              collaboration. I’ve pulled a few slots this week and can send
              an invite that works for you...
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-blue-600 to-blue-600 px-2 py-1 text-[11px] font-medium text-white">
                <Send className="h-3 w-3" /> Approve & send
              </span>
              <span className="text-[11px] text-slate-500">Regenerate</span>
            </div>
          </div>

          {/* Processing status */}
          <div className="mt-3 flex items-center justify-between rounded-lg border border-white/[0.06] bg-black/25 px-3 py-2.5">
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <Timer className="h-3.5 w-3.5 text-blue-400" />
              Worker processing in background
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Classified
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Full variant — product preview section                             */
/* ------------------------------------------------------------------ */

function FullPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C0F]/95 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.95)] backdrop-blur-xl">
      <WindowChrome url="app.emailbot.dev/dashboard" />

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-48 shrink-0 flex-col gap-1 border-r border-white/[0.06] bg-white/[0.015] p-3 md:flex">
          <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
            Workspace
          </p>
          {[
            { label: "Inbox", icon: Inbox, active: true, count: "128" },
            { label: "AI replies", icon: Sparkles, active: false, count: "532" },
            { label: "Notifications", icon: MessageSquare, active: false, count: "12" },
            { label: "Activity", icon: Activity, active: false, count: "" },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${
                item.active
                  ? "bg-blue-500/10 text-white ring-1 ring-blue-500/20"
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
              }`}
            >
              <span className="flex items-center gap-2">
                <item.icon
                  className={`h-4 w-4 ${item.active ? "text-blue-400" : ""}`}
                />
                {item.label}
              </span>
              {item.count && (
                <span className="text-[11px] text-slate-500">{item.count}</span>
              )}
            </div>
          ))}

          <div className="mt-auto rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
              <span className="relative flex h-1.5 w-1.5">
                <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Workers online
            </div>
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              BullMQ · 3 queues running
            </p>
          </div>
        </aside>

        {/* Main area */}
        <div className="min-w-0 flex-1">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 border-b border-white/[0.06] p-4 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatTile key={stat.label} stat={stat} />
            ))}
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
            {/* Inbox list */}
            <div className="border-b border-white/[0.06] p-4 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between">
                <PanelLabel icon={Inbox}>Inbox overview</PanelLabel>
                <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-400">
                  All
                </span>
              </div>

              <div className="eb-scroll mt-3 space-y-2">
                {inbox.map((mail) => (
                  <div
                    key={mail.name}
                    className={`cursor-default rounded-lg border p-3 transition duration-200 ${
                      mail.active
                        ? "border-blue-500/30 bg-blue-500/[0.07]"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.035]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1 ring-white/10 ${
                          mail.tone === "blue"
                            ? "bg-blue-500/30 text-blue-100"
                            : mail.tone === "sky"
                              ? "bg-sky-500/25 text-sky-100"
                              : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {mail.initials}
                      </span>
                      <p className="min-w-0 flex-1 truncate text-xs font-semibold text-white">
                        {mail.name}
                      </p>
                      <span className="shrink-0 text-[10px] text-slate-600">
                        {mail.time}
                      </span>
                    </div>

                    <p className="mt-1.5 truncate text-[11px] text-slate-400">
                      {mail.subject}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-slate-400">
                        {mail.category}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                          mail.priority === "High"
                            ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                            : mail.priority === "Medium"
                              ? "border-orange-500/25 bg-orange-500/10 text-orange-300"
                              : "border-slate-500/25 bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {mail.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detail pane */}
            <div className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    Project collaboration inquiry
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    John Doe · john@acme.co · to me
                  </p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-400">
                  #EB-2941
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <CategoryBadge label="Business inquiry" />
                <PriorityBadge level="High" />
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  <Bot className="h-3 w-3" />
                  AI processed
                </span>
              </div>

              {/* Classification + priority detail */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <PanelLabel icon={Sparkles}>Classification</PanelLabel>
                  <p className="mt-2 text-sm font-semibold text-white">
                    Business inquiry
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                    <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-blue-500 to-blue-500" />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    92% confidence
                  </p>
                </div>

                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <PanelLabel icon={Zap}>Priority score</PanelLabel>
                  <p className="mt-2 text-sm font-semibold text-white">
                    High · 8.7 / 10
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                    <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Reply suggested within 2h
                  </p>
                </div>
              </div>

              {/* AI response */}
              <div className="mt-3 rounded-lg border border-blue-500/15 bg-gradient-to-b from-blue-500/[0.07] to-transparent p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI-generated response
                  </div>
                  <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                    Draft · editable
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Hi John, thanks for the note — the collaboration sounds like a
                  great fit. I’ve got Thursday 10:00 or Friday 15:00 free
                  for a 30-minute intro call. I’ll bring the scope outline
                  and timeline so we can align quickly. Looking forward to it.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-blue-600 to-blue-600 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-md shadow-blue-600/20">
                    <Send className="h-3 w-3" /> Approve & send
                  </span>
                  <span className="rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-400">
                    Edit draft
                  </span>
                  <span className="rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-400">
                    Regenerate
                  </span>
                </div>
              </div>

              {/* Processing status */}
              <div className="mt-3 rounded-lg border border-white/[0.06] bg-black/25 p-3.5">
                <div className="flex items-center justify-between">
                  <PanelLabel icon={Activity}>Processing status</PanelLabel>
                  <span className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    3 of 4 steps complete
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {pipeline.map((step, i) => (
                    <div key={step.label} className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] ${
                            step.done
                              ? "bg-gradient-to-br from-blue-500 to-blue-500 text-white"
                              : "border border-amber-400/40 bg-amber-400/10 text-amber-300"
                          }`}
                        >
                          {step.done ? <Check className="h-2.5 w-2.5" /> : i + 1}
                        </span>
                        <span className="truncate text-[11px] font-medium text-slate-300">
                          {step.label}
                        </span>
                      </div>
                      <p className="mt-1 truncate pl-[22px] text-[10px] text-slate-600">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function DashboardPreview({ variant = "compact" }: { variant?: Variant }) {
  return variant === "full" ? <FullPreview /> : <CompactPreview />;
}
