"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Activity as ActivityIcon,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Inbox,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Search,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  emails as seedEmails,
  initialActivity,
  stats,
  type ActivityEvent,
  type Email,
  type MailStatus,
  type Priority,
  type Tone,
} from "./dashboard-data";

type ViewKey = "inbox" | "replies" | "whatsapp" | "activity" | "settings";
type FilterKey = "All" | "Unread" | "High priority" | "Replied";

interface DashboardUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

const avatarTones: Record<Tone, string> = {
  blue: "bg-blue-500/25 text-blue-100 ring-blue-400/20",
  sky: "bg-sky-500/25 text-sky-100 ring-sky-400/20",
  violet: "bg-violet-500/25 text-violet-100 ring-violet-400/20",
  amber: "bg-amber-500/25 text-amber-100 ring-amber-400/20",
  slate: "bg-white/10 text-slate-300 ring-white/10",
};

const iconTones: Record<Tone, string> = {
  blue: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
  sky: "bg-sky-500/10 text-sky-400 ring-sky-500/20",
  violet: "bg-violet-500/10 text-violet-400 ring-violet-500/20",
  amber: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  slate: "bg-white/5 text-slate-400 ring-white/10",
};

const statTones: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-400",
  violet: "bg-violet-500/10 text-violet-400",
  amber: "bg-amber-500/10 text-amber-400",
  sky: "bg-sky-500/10 text-sky-400",
};

const statIcons: Record<string, LucideIcon> = {
  mail: Mail,
  bot: Bot,
  zap: Zap,
  sparkles: Sparkles,
};

const priorityMeta: Record<Priority, { label: string; className: string; icon: LucideIcon }> = {
  high: {
    label: "High",
    className: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    icon: Zap,
  },
  medium: {
    label: "Medium",
    className: "border-orange-500/25 bg-orange-500/10 text-orange-300",
    icon: ActivityIcon,
  },
  low: {
    label: "Low",
    className: "border-slate-500/25 bg-slate-500/10 text-slate-400",
    icon: Clock3,
  },
};

const statusClass: Record<MailStatus, string> = {
  New: "border-blue-500/25 bg-blue-500/10 text-blue-300",
  Reviewed: "border-white/10 bg-white/5 text-slate-400",
  Replied: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  Forwarded: "border-violet-500/25 bg-violet-500/10 text-violet-300",
};

const activityIcons: Record<ActivityEvent["icon"], LucideIcon> = {
  mail: Mail,
  sparkles: Sparkles,
  message: MessageCircle,
  send: Send,
  bot: Bot,
  check: CheckCircle2,
};

const replyTones = ["Professional", "Friendly", "Concise"];
const filters: FilterKey[] = ["All", "Unread", "High priority", "Replied"];

const viewTitles: Record<ViewKey, { title: string; subtitle: string }> = {
  inbox: { title: "Inbox overview", subtitle: "Today · all mailboxes" },
  replies: { title: "AI replies", subtitle: "Drafts waiting for your review" },
  whatsapp: { title: "WhatsApp alerts", subtitle: "Delivery log and connected number" },
  activity: { title: "Activity", subtitle: "Everything the assistant handled for you" },
  settings: { title: "Settings", subtitle: "Tune how your assistant works" },
};

export function DashboardShell({ user }: { user: DashboardUser }) {
  const [view, setView] = useState<ViewKey>("inbox");
  const [data, setData] = useState<Email[]>(seedEmails);
  const [selectedId, setSelectedId] = useState(seedEmails[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(seedEmails.map((email) => [email.id, email.draft])),
  );
  const [draftIndex, setDraftIndex] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<FilterKey>("All");
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState<ActivityEvent[]>(initialActivity);
  const [toast, setToast] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [settings, setSettings] = useState({
    autoForward: true,
    autoDraft: true,
    digest: false,
    highOnly: true,
    phone: "+1 (415) 555-0132",
  });

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const displayed = data.filter((email) => {
    const matchesFilter =
      filter === "All"
        ? true
        : filter === "Unread"
          ? email.status === "New"
          : filter === "High priority"
            ? email.priority === "high"
            : email.status === "Replied";
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      `${email.subject} ${email.sender.name} ${email.category} ${email.snippet}`
        .toLowerCase()
        .includes(q);
    return matchesFilter && matchesQuery;
  });

  const selected =
    displayed.find((email) => email.id === selectedId) ?? displayed[0] ?? data[0];
  const selectedDraft = drafts[selected.id] ?? selected.draft;
  const variants = [selected.draft, ...selected.alternatives];

  const navItems: {
    key: ViewKey;
    label: string;
    icon: LucideIcon;
    count?: number;
  }[] = [
    {
      key: "inbox",
      label: "Inbox",
      icon: Inbox,
      count: data.filter((email) => email.status === "New").length,
    },
    {
      key: "replies",
      label: "AI replies",
      icon: Sparkles,
      count: data.filter((email) => email.status !== "Replied").length,
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      icon: MessageCircle,
      count: data.filter((email) => email.whatsapp).length,
    },
    { key: "activity", label: "Activity", icon: ActivityIcon },
    { key: "settings", label: "Settings", icon: SettingsIcon },
  ];

  function navigate(next: ViewKey) {
    setView(next);
    setMobileNav(false);
    setNotificationsOpen(false);
    setUserMenuOpen(false);
  }

  function pushActivity(event: Omit<ActivityEvent, "id" | "time">) {
    setActivity((current) =>
      [
        { ...event, id: `live-${Date.now()}`, time: "Just now" },
        ...current,
      ].slice(0, 14),
    );
  }

  function selectEmail(id: string) {
    setSelectedId(id);
    setData((current) =>
      current.map((email) =>
        email.id === id && email.status === "New"
          ? { ...email, status: "Reviewed" }
          : email,
      ),
    );
  }

  function approveReply(id: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    setData((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: "Replied" } : item,
      ),
    );
    pushActivity({
      icon: "send",
      title: "Reply sent",
      detail: `${email.sender.name} · ${drafts[id] ? "approved draft" : "AI draft"}`,
      tone: "blue",
    });
    setToast(`Reply sent to ${email.sender.name}`);
  }

  function chooseVariant(id: string, index: number, label?: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    const options = [email.draft, ...email.alternatives];
    if (index >= options.length) {
      setToast(`No ${label?.toLowerCase() ?? "alternate"} variant available`);
      return;
    }
    setDraftIndex((current) => ({ ...current, [id]: index }));
    setDrafts((current) => ({ ...current, [id]: options[index] }));
    if (label) setToast(`Tone set to ${label}`);
  }

  function regenerate(id: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    const options = [email.draft, ...email.alternatives];
    const current = draftIndex[id] ?? 0;
    const next = (current + 1) % options.length;
    chooseVariant(id, next);
    setToast("Fresh reply generated");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(selectedDraft);
      setToast("Reply copied to clipboard");
    } catch {
      setToast("Clipboard unavailable in this browser");
    }
  }

  function forwardToWhatsApp(id: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setData((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "Replied" ? "Replied" : "Forwarded",
              whatsapp: { recipient: settings.phone, status: "Sent", time },
            }
          : item,
      ),
    );
    pushActivity({
      icon: "message",
      title: "Summary forwarded",
      detail: `${email.subject} → ${settings.phone}`,
      tone: "violet",
    });
    setToast(`Summary sent to ${settings.phone}`);
  }

  return (
    <div className="relative flex min-h-screen bg-[#070809] text-slate-200">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div className="eb-grid absolute inset-0 opacity-40" />
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-blue-700/10 blur-[140px]" />
        <div className="absolute -right-40 top-1/3 h-[420px] w-[420px] rounded-full bg-violet-700/10 blur-[160px]" />
      </div>

      {/* -------------------------------------------------------------- */}
      {/* Sidebar                                                         */}
      {/* -------------------------------------------------------------- */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/[0.07] bg-[#090A0D]/90 px-3 py-5 backdrop-blur-xl lg:flex">
        <div className="px-2">
          <SidebarLogo />
        </div>

        <p className="px-3 pb-2 pt-8 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
          Workspace
        </p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(item.key)}
              aria-current={view === item.key ? "page" : undefined}
              className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition ${
                view === item.key
                  ? "bg-blue-500/10 text-white ring-1 ring-inset ring-blue-500/20"
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon
                  className={`h-4 w-4 ${view === item.key ? "text-blue-400" : ""}`}
                />
                {item.label}
              </span>
              {item.count ? (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    view === item.key
                      ? "bg-blue-500/15 text-blue-300"
                      : "bg-white/5 text-slate-500"
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
              <span className="relative flex h-1.5 w-1.5">
                <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Workers online
            </div>
            <p className="mt-1 text-[11px] text-slate-500">3 queues running</p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
            <Avatar user={user} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-200">
                {user.name ?? "Your account"}
              </p>
              <p className="truncate text-[10px] text-slate-500">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-md p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* -------------------------------------------------------------- */}
      {/* Mobile drawer                                                   */}
      {/* -------------------------------------------------------------- */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-white/10 bg-[#090A0D] px-3 py-5">
            <div className="flex items-center justify-between px-2">
              <SidebarLogo />
              <button
                type="button"
                onClick={() => setMobileNav(false)}
                aria-label="Close navigation"
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.key)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm transition ${
                    view === item.key
                      ? "bg-blue-500/10 text-white ring-1 ring-inset ring-blue-500/20"
                      : "text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.count ? (
                    <span className="text-[11px] text-slate-500">{item.count}</span>
                  ) : null}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="mt-auto rounded-lg border border-white/10 px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5"
            >
              Sign out
            </button>
          </aside>
        </div>
      )}

      {/* -------------------------------------------------------------- */}
      {/* Main column                                                     */}
      {/* -------------------------------------------------------------- */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/[0.07] bg-[#070809]/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
            className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {viewTitles[view].title}
            </p>
            <p className="hidden truncate text-[11px] text-slate-500 sm:block">
              {viewTitles[view].subtitle}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <label className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 md:flex">
              <Search className="h-3.5 w-3.5 text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search emails…"
                aria-label="Search emails"
                className="w-40 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600 xl:w-52"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-slate-500 hover:text-slate-200"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </label>

            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400 sm:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Live
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                className="relative rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-slate-400 transition hover:text-white"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 ring-2 ring-[#070809]" />
              </button>
              {notificationsOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() => setNotificationsOpen(false)}
                    className="fixed inset-0 z-30 cursor-default"
                  />
                  <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-white/10 bg-[#0D0F14] shadow-2xl shadow-black/60">
                    <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                      <p className="text-xs font-semibold text-white">Notifications</p>
                      <span className="text-[10px] text-slate-500">Recent</span>
                    </div>
                    <div className="eb-scroll max-h-80 divide-y divide-white/[0.05] overflow-y-auto">
                      {activity.slice(0, 5).map((event) => {
                        const Icon = activityIcons[event.icon];
                        return (
                          <div key={event.id} className="flex gap-3 px-4 py-3">
                            <span
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ${iconTones[event.tone]}`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-slate-200">
                                {event.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {event.detail}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-600">
                                {event.time}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
                aria-label="Account menu"
                aria-expanded={userMenuOpen}
                className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] p-1 pr-2 text-slate-300 transition hover:bg-white/[0.06]"
              >
                <Avatar user={user} size="xs" />
                <ChevronDown className="h-3 w-3 text-slate-500" />
              </button>
              {userMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    onClick={() => setUserMenuOpen(false)}
                    className="fixed inset-0 z-30 cursor-default"
                  />
                  <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-white/10 bg-[#0D0F14] p-1.5 shadow-2xl shadow-black/60">
                    <div className="px-2.5 py-2">
                      <p className="truncate text-xs font-medium text-white">
                        {user.name ?? "Your account"}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {user.email}
                      </p>
                    </div>
                    <div className="my-1 h-px bg-white/[0.06]" />
                    <button
                      type="button"
                      onClick={() => navigate("settings")}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-300 hover:bg-white/5"
                    >
                      <SettingsIcon className="h-3.5 w-3.5" /> Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-red-400 hover:bg-red-500/10"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1680px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {view === "inbox" && (
            <InboxView
              data={displayed}
              selected={selected}
              selectedDraft={selectedDraft}
              draftIndex={draftIndex[selected.id] ?? 0}
              variants={variants}
              filter={filter}
              onFilter={setFilter}
              query={query}
              onQuery={setQuery}
              onSelect={selectEmail}
              onApprove={approveReply}
              onRegenerate={regenerate}
              onTone={(index, label) => chooseVariant(selected.id, index, label)}
              onDraftChange={(value) =>
                setDrafts((current) => ({ ...current, [selected.id]: value }))
              }
              onCopy={copyDraft}
              onForward={forwardToWhatsApp}
              onOpenSettings={() => navigate("settings")}
              onOpenActivity={() => navigate("activity")}
              activity={activity}
              settingsPhone={settings.phone}
            />
          )}

          {view === "replies" && (
            <RepliesView
              data={data}
              drafts={drafts}
              onApprove={approveReply}
              onRegenerate={regenerate}
              onInspect={(id) => {
                setFilter("All");
                setQuery("");
                setSelectedId(id);
                setView("inbox");
              }}
            />
          )}

          {view === "whatsapp" && (
            <WhatsAppView
              data={data}
              phone={settings.phone}
              onForward={forwardToWhatsApp}
            />
          )}

          {view === "activity" && <ActivityView activity={activity} />}

          {view === "settings" && (
            <SettingsView
              settings={settings}
              onToggle={(key) =>
                setSettings((current) => ({ ...current, [key]: !current[key] }))
              }
              onPhone={(phone) =>
                setSettings((current) => ({ ...current, phone }))
              }
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-[#101418] px-4 py-3 text-sm text-slate-100 shadow-2xl shadow-black/60">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Shared pieces                                                         */
/* -------------------------------------------------------------------- */

function SidebarLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="EmailBot home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-blue-900/30">
        <Bot className="h-4.5 w-4.5 text-white" />
      </span>
      <span className="text-base font-bold tracking-tight text-white">
        Email<span className="text-blue-400">Bot</span>
      </span>
    </Link>
  );
}

function Avatar({
  user,
  size = "sm",
}: {
  user: DashboardUser;
  size?: "xs" | "sm";
}) {
  const dimensions = size === "xs" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs";
  if (user.image) {
    return (
      // Avatar URLs come from OAuth providers, so an optimized loader would
      // require remotePatterns for every possible host.
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={user.image}
        alt={user.name ?? "avatar"}
        className={`${dimensions} shrink-0 rounded-full object-cover ring-1 ring-white/15`}
      />
    );
  }
  return (
    <span
      className={`${dimensions} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-600 font-semibold text-white`}
    >
      {(user.name ?? user.email ?? "?").charAt(0).toUpperCase()}
    </span>
  );
}

function Panel({
  title,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon: LucideIcon;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-white/[0.07] bg-white/[0.025] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <Icon className="h-3.5 w-3.5 text-blue-400" />
          {title}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const meta = priorityMeta[priority];
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium ${meta.className}`}
    >
      <Icon className="h-3 w-3" />
      {meta.label} priority
    </span>
  );
}

function StatusBadge({ status }: { status: MailStatus }) {
  return (
    <span
      className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${statusClass[status]}`}
    >
      {status}
    </span>
  );
}

function ProgressBar({ value, tone }: { value: number; tone: "blue" | "amber" }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
      <div
        className={`h-full rounded-full ${
          tone === "blue"
            ? "bg-gradient-to-r from-blue-500 to-sky-400"
            : "bg-gradient-to-r from-amber-400 to-orange-500"
        }`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-blue-500" : "bg-white/10"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Inbox view                                                            */
/* -------------------------------------------------------------------- */

function InboxView({
  data,
  selected,
  selectedDraft,
  draftIndex,
  variants,
  filter,
  onFilter,
  query,
  onQuery,
  onSelect,
  onApprove,
  onRegenerate,
  onTone,
  onDraftChange,
  onCopy,
  onForward,
  onOpenSettings,
  onOpenActivity,
  activity,
  settingsPhone,
}: {
  data: Email[];
  selected: Email;
  selectedDraft: string;
  draftIndex: number;
  variants: string[];
  filter: FilterKey;
  onFilter: (filter: FilterKey) => void;
  query: string;
  onQuery: (value: string) => void;
  onSelect: (id: string) => void;
  onApprove: (id: string) => void;
  onRegenerate: (id: string) => void;
  onTone: (index: number, label: string) => void;
  onDraftChange: (value: string) => void;
  onCopy: () => void;
  onForward: (id: string) => void;
  onOpenSettings: () => void;
  onOpenActivity: () => void;
  activity: ActivityEvent[];
  settingsPhone: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Workspace / Inbox
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Inbox overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">Today · all mailboxes</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
            Last 7 days
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:opacity-90"
          >
            Configure automation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = statIcons[stat.icon];
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-blue-500/20"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] text-slate-500">{stat.label}</p>
                <span className={`rounded-lg p-1.5 ${statTones[stat.tone]}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-xl font-bold tracking-tight text-white">
                {stat.value}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                {stat.meta}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_280px] 2xl:grid-cols-[340px_minmax(0,1fr)_300px]">
        {/* Inbox list */}
        <Panel
          title="Inbox"
          icon={Inbox}
          action={
            <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-slate-400">
              {data.length}
            </span>
          }
          className="overflow-hidden"
        >
          <div className="eb-scroll space-y-1.5 overflow-x-hidden p-2.5 xl:max-h-[720px] xl:overflow-y-auto">
            <label className="mb-1 flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
              <Search className="h-3.5 w-3.5 text-slate-600" />
              <input
                value={query}
                onChange={(event) => onQuery(event.target.value)}
                placeholder="Filter this list…"
                aria-label="Filter inbox"
                className="min-w-0 flex-1 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600 xl:hidden"
              />
              <span className="hidden text-[11px] text-slate-600 xl:block">
                {query ? `Results for “${query}”` : "Sorted by newest"}
              </span>
            </label>

            <div className="flex flex-wrap gap-1 px-0.5 pb-1">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onFilter(item)}
                  className={`rounded-md px-2 py-1 text-[10px] font-medium transition ${
                    filter === item
                      ? "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/20"
                      : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {data.length === 0 && (
              <p className="px-3 py-10 text-center text-xs text-slate-500">
                No emails match this view.
              </p>
            )}

            {data.map((email) => {
              const active = email.id === selected.id;
              return (
                <button
                  key={email.id}
                  type="button"
                  onClick={() => onSelect(email.id)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    active
                      ? "border-blue-500/30 bg-blue-500/[0.07]"
                      : "border-transparent hover:border-white/10 hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1 ${avatarTones[email.sender.tone]}`}
                    >
                      {email.sender.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">
                        {email.sender.name}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {email.category}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-[10px] text-slate-600">{email.time}</span>
                      {email.status === "New" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                      )}
                    </div>
                  </div>
                  <p className="mt-2 truncate text-[11px] text-slate-300">
                    {email.subject}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-600">
                    {email.snippet}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <PriorityBadge priority={email.priority} />
                    <StatusBadge status={email.status} />
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        {/* Detail pane */}
        <div className="min-w-0 space-y-4">
          <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-white sm:text-lg">
                  {selected.subject}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {selected.sender.name} · {selected.sender.email} · to me
                </p>
                <p className="mt-0.5 text-[10px] text-slate-600">
                  Received {selected.received}
                </p>
              </div>
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] text-slate-400">
                {selected.ref}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md border border-blue-500/25 bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-300">
                <MessageCircle className="h-3 w-3" />
                {selected.category}
              </span>
              <PriorityBadge priority={selected.priority} />
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                <Bot className="h-3 w-3" />
                AI processed
              </span>
              <StatusBadge status={selected.status} />
            </div>

            <div className="mt-4 whitespace-pre-line rounded-xl border border-white/[0.06] bg-black/20 p-3.5 text-xs leading-6 text-slate-400">
              {selected.body}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  Classification
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {selected.category}
                </p>
                <div className="mt-2">
                  <ProgressBar value={selected.confidence} tone="blue" />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500">
                  {selected.confidence}% confidence
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  Priority score
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {selected.score.toFixed(1)} / 10
                </p>
                <div className="mt-2">
                  <ProgressBar value={selected.score * 10} tone="amber" />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500">
                  {selected.priority === "high"
                    ? "Reply suggested within 2h"
                    : "Standard response window"}
                </p>
              </div>
            </div>
          </section>

          <Panel
            title="AI summary"
            icon={Sparkles}
            action={
              <span className="text-[10px] text-slate-600">
                {selected.summary.length} key points
              </span>
            }
          >
            <ul className="space-y-2.5 p-4">
              {selected.summary.map((point) => (
                <li key={point} className="flex gap-2.5 text-xs leading-5 text-slate-300">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1.5 border-t border-white/[0.06] px-4 py-3">
              {selected.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Panel>

          <Panel
            title="AI-generated response"
            icon={Bot}
            action={
              <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                Draft · editable
              </span>
            }
          >
            <div className="bg-gradient-to-b from-blue-500/[0.06] to-transparent p-4">
              <textarea
                value={selectedDraft}
                onChange={(event) => onDraftChange(event.target.value)}
                rows={5}
                aria-label="Edit AI reply"
                className="w-full resize-y rounded-lg border border-white/[0.08] bg-black/25 p-3 text-xs leading-6 text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-blue-500/40"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[10px] text-slate-600">Tone</span>
                {replyTones.map((tone, index) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => onTone(index, tone)}
                    className={`rounded-md px-2 py-1 text-[10px] transition ${
                      draftIndex === index
                        ? "bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-500/25"
                        : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                    }`}
                  >
                    {tone}
                  </button>
                ))}
                <span className="ml-auto text-[10px] text-slate-600">
                  {variants.length} variant{variants.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApprove(selected.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:opacity-90"
                >
                  <Send className="h-3.5 w-3.5" />
                  Approve & send
                </button>
                <button
                  type="button"
                  onClick={() => onRegenerate(selected.id)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5"
                >
                  Regenerate
                </button>
                <button
                  type="button"
                  onClick={onCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            </div>
          </Panel>

          <Panel
            title="Processing pipeline"
            icon={ActivityIcon}
            action={
              <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                {selected.steps.filter((step) => step.state === "done").length} of{" "}
                {selected.steps.length} complete
              </span>
            }
          >
            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
              {selected.steps.map((step, index) => (
                <div key={step.label} className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] ${
                        step.state === "done"
                          ? "bg-gradient-to-br from-blue-500 to-violet-500 text-white"
                          : step.state === "active"
                            ? "border border-amber-400/40 bg-amber-400/10 text-amber-300"
                            : "border border-white/10 bg-white/5 text-slate-600"
                      }`}
                    >
                      {step.state === "done" ? <Check className="h-2.5 w-2.5" /> : index + 1}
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
          </Panel>
        </div>

        {/* Right rail */}
        <div className="space-y-4">
          <Panel
            title="WhatsApp"
            icon={MessageCircle}
            action={
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open WhatsApp settings"
                className="text-[10px] text-blue-400 hover:text-blue-300"
              >
                Settings
              </button>
            }
          >
            <div className="p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Connected
              </div>
              <p className="mt-1 text-xs text-slate-300">{settingsPhone}</p>

              <div className="mt-4 rounded-lg border border-white/[0.06] bg-black/20 p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-600">
                  This email
                </p>
                {selected.whatsapp ? (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {selected.whatsapp.status}
                    </span>
                    <span className="text-[10px] text-slate-600">
                      {selected.whatsapp.time}
                    </span>
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Not forwarded yet
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onForward(selected.id)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-violet-500/25 bg-violet-500/10 px-3 py-2.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Forward summary
              </button>
              <p className="mt-2 text-[10px] leading-4 text-slate-600">
                High-priority emails are forwarded automatically when enabled.
              </p>
            </div>
          </Panel>

          <Panel
            title="Recent activity"
            icon={ActivityIcon}
            action={
              <button
                type="button"
                onClick={onOpenActivity}
                className="text-[10px] text-blue-400 hover:text-blue-300"
              >
                View all
              </button>
            }
          >
            <div className="divide-y divide-white/[0.05]">
              {activity.slice(0, 4).map((event) => {
                const Icon = activityIcons[event.icon];
                return (
                  <div key={event.id} className="flex gap-2.5 px-4 py-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ring-1 ${iconTones[event.tone]}`}
                    >
                      <Icon className="h-3 w-3" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-slate-300">
                        {event.title}
                      </p>
                      <p className="text-[10px] text-slate-600">{event.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <div className="rounded-2xl border border-blue-500/15 bg-gradient-to-b from-blue-500/[0.07] to-transparent p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
              <ShieldCheck className="h-4 w-4" />
              You&apos;re in control
            </div>
            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              Nothing is sent without your approval. Review, edit, or regenerate
              every reply before it goes out.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* AI replies view                                                       */
/* -------------------------------------------------------------------- */

function RepliesView({
  data,
  drafts,
  onApprove,
  onRegenerate,
  onInspect,
}: {
  data: Email[];
  drafts: Record<string, string>;
  onApprove: (id: string) => void;
  onRegenerate: (id: string) => void;
  onInspect: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <Header title="AI replies" subtitle="Drafts waiting for your review" />
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {data.map((email) => {
          const isSent = email.status === "Replied";
          return (
            <section
              key={email.id}
              className="flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-1 ${avatarTones[email.sender.tone]}`}
                >
                  {email.sender.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {email.sender.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {email.subject}
                  </p>
                </div>
                <StatusBadge status={email.status} />
              </div>
              <p className="mt-3 line-clamp-4 rounded-lg border border-white/[0.06] bg-black/20 p-3 text-xs leading-5 text-slate-400">
                {drafts[email.id] ?? email.draft}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {isSent ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Sent
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onApprove(email.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90"
                    >
                      <Send className="h-3 w-3" /> Approve & send
                    </button>
                    <button
                      type="button"
                      onClick={() => onRegenerate(email.id)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-[11px] text-slate-300 hover:bg-white/5"
                    >
                      Regenerate
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onInspect(email.id)}
                  className="ml-auto text-[11px] text-blue-400 hover:text-blue-300"
                >
                  Open inbox →
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* WhatsApp view                                                         */
/* -------------------------------------------------------------------- */

function WhatsAppView({
  data,
  phone,
  onForward,
}: {
  data: Email[];
  phone: string;
  onForward: (id: string) => void;
}) {
  const deliveries = data.filter((email) => email.whatsapp);
  return (
    <div className="space-y-6">
      <Header title="WhatsApp alerts" subtitle="Delivery log and connected number" />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-emerald-500/15 bg-gradient-to-br from-emerald-500/[0.06] to-transparent p-5 lg:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Connected account
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-lg font-semibold text-white">{phone}</p>
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Active · sending enabled
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-lg text-xs leading-5 text-slate-400">
            AI summaries of high-priority emails are delivered here automatically.
            You can also forward any email manually from the inbox.
          </p>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Delivery stats
          </p>
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Messages sent today</span>
              <span className="font-semibold text-white">{deliveries.length}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Delivered</span>
              <span className="font-semibold text-emerald-400">
                {deliveries.filter((item) => item.whatsapp?.status === "Delivered").length}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Pending</span>
              <span className="font-semibold text-amber-400">
                {deliveries.filter((item) => item.whatsapp?.status !== "Delivered").length}
              </span>
            </div>
          </div>
        </section>
      </div>

      <Panel title="Delivery log" icon={Send}>
        <div className="eb-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Recipient</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {deliveries.map((email) => (
                <tr key={email.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="max-w-[240px] truncate font-medium text-slate-200">
                      {email.subject}
                    </p>
                    <p className="text-[10px] text-slate-600">{email.ref}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {email.whatsapp?.recipient}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] ${
                        email.whatsapp?.status === "Delivered"
                          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                          : email.whatsapp?.status === "Sent"
                            ? "border-blue-500/25 bg-blue-500/10 text-blue-300"
                            : "border-amber-500/25 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {email.whatsapp?.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{email.whatsapp?.time}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onForward(email.id)}
                      className="text-[11px] text-blue-400 hover:text-blue-300"
                    >
                      Resend
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Activity view                                                         */
/* -------------------------------------------------------------------- */

function ActivityView({ activity }: { activity: ActivityEvent[] }) {
  return (
    <div className="space-y-6">
      <Header title="Activity" subtitle="Everything the assistant handled for you" />
      <Panel title="Timeline" icon={ActivityIcon}>
        <ol className="eb-scroll max-h-[680px] space-y-0 overflow-y-auto p-4">
          {activity.map((event, index) => {
            const Icon = activityIcons[event.icon];
            return (
              <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
                {index !== activity.length - 1 && (
                  <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-white/[0.08]" />
                )}
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${iconTones[event.tone]}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-slate-200">{event.title}</p>
                    <span className="text-[10px] text-slate-600">{event.time}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">{event.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Settings view                                                         */
/* -------------------------------------------------------------------- */

function SettingsView({
  settings,
  onToggle,
  onPhone,
}: {
  settings: {
    autoForward: boolean;
    autoDraft: boolean;
    digest: boolean;
    highOnly: boolean;
    phone: string;
  };
  onToggle: (key: "autoForward" | "autoDraft" | "digest" | "highOnly") => void;
  onPhone: (phone: string) => void;
}) {
  return (
    <div className="space-y-6">
      <Header title="Settings" subtitle="Tune how your assistant works" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Automation rules" icon={Zap}>
          <div className="divide-y divide-white/[0.06] px-4">
            <Toggle
              checked={settings.autoForward}
              onChange={() => onToggle("autoForward")}
              label="Auto-forward to WhatsApp"
              description="Send AI summaries as soon as an email arrives."
            />
            <Toggle
              checked={settings.autoDraft}
              onChange={() => onToggle("autoDraft")}
              label="Auto-draft replies"
              description="Generate a reply for every classified email."
            />
            <Toggle
              checked={settings.highOnly}
              onChange={() => onToggle("highOnly")}
              label="High priority only"
              description="Limit notifications to emails that need attention."
            />
            <Toggle
              checked={settings.digest}
              onChange={() => onToggle("digest")}
              label="Daily digest"
              description="A WhatsApp summary each morning at 8:00 AM."
            />
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="WhatsApp number" icon={MessageCircle}>
            <div className="p-4">
              <label
                htmlFor="whatsapp-number"
                className="text-[11px] font-medium text-slate-400"
              >
                Delivery number
              </label>
              <input
                id="whatsapp-number"
                value={settings.phone}
                onChange={(event) => onPhone(event.target.value)}
                className="mt-2 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500/40"
              />
              <p className="mt-2 text-[11px] leading-5 text-slate-500">
                AI summaries and notification alerts are sent to this number.
              </p>
            </div>
          </Panel>

          <Panel title="Connection" icon={ShieldCheck}>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">WhatsApp</span>
                <span className="text-emerald-400">Connected</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Email account</span>
                <span className="text-emerald-400">Connected</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">AI worker</span>
                <span className="text-emerald-400">3 queues online</span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Workspace
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
