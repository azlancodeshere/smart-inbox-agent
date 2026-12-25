"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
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
  Loader2,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type {
  ActivityEvent,
  DashboardSettings,
  Email,
  MailStatus,
  Priority,
  Tone,
} from "./dashboard-data";
import {
  deleteEmail,
  fetchActivities,
  fetchEmails,
  fetchSettings,
  forwardToWhatsApp as forwardEmailToWhatsApp,
  markEmailRead,
  saveDraft,
  searchEmails,
  sendReply,
  starEmail,
  syncGmail,
  updateSettings,
} from "@/lib/email-api";

interface StatItem {
  label: string;
  value: string;
  meta: string;
  icon: "mail" | "bot" | "zap" | "sparkles";
  tone: "blue" | "violet" | "amber" | "sky";
}

type ViewKey = "inbox" | "replies" | "whatsapp" | "activity" | "settings";
type FilterKey = "All" | "Unread" | "High priority" | "Replied";

interface DashboardUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

const avatarTones: Record<Tone, string> = {
  blue: "bg-blue-100 text-blue-700 ring-blue-200",
  sky: "bg-sky-100 text-sky-700 ring-sky-200",
  violet: "bg-violet-100 text-violet-700 ring-violet-200",
  amber: "bg-amber-100 text-amber-700 ring-amber-200",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
};

const iconTones: Record<Tone, string> = {
  blue: "bg-blue-50 text-blue-600 ring-blue-200",
  sky: "bg-sky-50 text-sky-600 ring-sky-200",
  violet: "bg-violet-50 text-violet-600 ring-violet-200",
  amber: "bg-amber-50 text-amber-600 ring-amber-200",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
};

const statTones: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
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
    className: "border-amber-200 bg-amber-50 text-amber-700",
    icon: Zap,
  },
  medium: {
    label: "Medium",
    className: "border-orange-200 bg-orange-50 text-orange-700",
    icon: ActivityIcon,
  },
  low: {
    label: "Low",
    className: "border-slate-200 bg-slate-100 text-slate-600",
    icon: Clock3,
  },
};

const statusClass: Record<MailStatus, string> = {
  New: "border-blue-200 bg-blue-50 text-blue-700",
  Reviewed: "border-slate-200 bg-slate-100 text-slate-600",
  Replied: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Forwarded: "border-violet-200 bg-violet-50 text-violet-700",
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
  const [data, setData] = useState<Email[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [draftReplyIds, setDraftReplyIds] = useState<Record<string, string | null>>({});
  const [draftTones, setDraftTones] = useState<Record<string, string>>({});
  const [draftIndex, setDraftIndex] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<FilterKey>("All");
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [settings, setSettings] = useState<DashboardSettings>({
    autoForward: true,
    autoDraft: true,
    digest: false,
    highOnly: true,
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const lastQuery = useRef("");
  const lastSavedPhone = useRef<string | null>(null);

  const showError = useCallback((err: unknown, fallback: string) => {
    setToast(err instanceof Error ? err.message : fallback);
  }, []);

  const applyEmails = useCallback((emails: Email[]) => {
    setData(emails);
    setDrafts(Object.fromEntries(emails.map((email) => [email.id, email.draft])));
    setDraftReplyIds(Object.fromEntries(emails.map((email) => [email.id, email.draftReplyId])));
    setDraftTones(Object.fromEntries(emails.map((email) => [email.id, email.replyTone])));
    setSelectedId((current) =>
      current && emails.some((email) => email.id === current)
        ? current
        : (emails[0]?.id ?? null),
    );
  }, []);

  const refreshData = useCallback(async () => {
    const [emails, acts] = await Promise.all([fetchEmails(), fetchActivities()]);
    applyEmails(emails);
    setActivity(acts);
  }, [applyEmails]);

  const loadAll = useCallback(async () => {
    try {
      const [emails, savedSettings, acts] = await Promise.all([
        fetchEmails(),
        fetchSettings(),
        fetchActivities(),
      ]);
      applyEmails(emails);
      setSettings(savedSettings);
      lastSavedPhone.current = savedSettings.phone;
      setActivity(acts);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [applyEmails]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchEmails(), fetchSettings(), fetchActivities()])
      .then(([emails, savedSettings, acts]) => {
        if (!active) return;
        applyEmails(emails);
        setSettings(savedSettings);
        lastSavedPhone.current = savedSettings.phone;
        setActivity(acts);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load dashboard");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyEmails]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const q = query.trim();
    if (q === lastQuery.current) return;
    lastQuery.current = q;
    const timeout = window.setTimeout(async () => {
      try {
        applyEmails(q ? await searchEmails(q) : await fetchEmails());
      } catch (err) {
        showError(err, "Failed to load emails");
      }
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [query, applyEmails, showError]);

  useEffect(() => {
    const phone = settings.phone.trim();
    if (lastSavedPhone.current === null || phone === lastSavedPhone.current) return;
    const timeout = window.setTimeout(async () => {
      try {
        const saved = await updateSettings({ phone });
        lastSavedPhone.current = saved.phone;
      } catch (err) {
        showError(err, "Failed to save WhatsApp number");
      }
    }, 600);
    return () => window.clearTimeout(timeout);
  }, [settings.phone, showError]);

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
    displayed.find((email) => email.id === selectedId) ?? displayed[0] ?? data[0] ?? null;
  const selectedDraft = selected ? (drafts[selected.id] ?? selected.draft) : "";
  const variants = selected ? [selectedDraft, ...selected.alternatives] : [];

  const stats: StatItem[] = [
    {
      label: "Emails received",
      value: String(data.length),
      meta: "From your Gmail inbox",
      icon: "mail",
      tone: "blue",
    },
    {
      label: "AI processed",
      value: String(data.filter((email) => email.category !== "Uncategorized").length),
      meta: "Classified & summarized",
      icon: "bot",
      tone: "violet",
    },
    {
      label: "High priority",
      value: String(data.filter((email) => email.priority === "high").length),
      meta: "Needs attention",
      icon: "zap",
      tone: "amber",
    },
    {
      label: "Replies drafted",
      value: String(data.filter((email) => email.draft).length),
      meta: "Ready to review",
      icon: "sparkles",
      tone: "sky",
    },
  ];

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

  async function selectEmail(id: string) {
    setSelectedId(id);
    const email = data.find((item) => item.id === id);
    if (email?.status === "New") {
      setData((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status: "Reviewed" } : item,
        ),
      );
      try {
        await markEmailRead(id);
      } catch (err) {
        showError(err, "Failed to mark email as read");
        void refreshData().catch(() => {});
      }
    }
  }

  async function persistDraft(id: string, content: string, tone?: string) {
    const text = content.trim();
    if (!text) return;
    try {
      const replyId = await saveDraft(
        id,
        text,
        tone ?? draftTones[id] ?? "PROFESSIONAL",
        draftReplyIds[id] ?? null,
      );
      setDraftReplyIds((current) => ({ ...current, [id]: replyId }));
    } catch (err) {
      showError(err, "Failed to save draft");
    }
  }

  async function approveReply(id: string) {
    const email = data.find((item) => item.id === id);
    const content = (drafts[id] ?? email?.draft ?? "").trim();
    if (!email || !content) {
      setToast("Write a reply before sending");
      return;
    }
    try {
      await sendReply(
        id,
        content,
        draftTones[id] ?? "PROFESSIONAL",
        draftReplyIds[id] ?? null,
      );
      await refreshData();
      setToast(`Reply sent to ${email.sender.name}`);
    } catch (err) {
      showError(err, "Failed to send reply");
    }
  }

  async function chooseVariant(id: string, index: number, label?: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    const options = [drafts[id] ?? email.draft, ...email.alternatives];
    if (index >= options.length) {
      setToast(`No ${label?.toLowerCase() ?? "alternate"} variant available`);
      return;
    }
    const nextTone = ["PROFESSIONAL", "FRIENDLY", "CONCISE"][index] ?? "PROFESSIONAL";
    setDraftIndex((current) => ({ ...current, [id]: index }));
    setDrafts((current) => ({ ...current, [id]: options[index] }));
    setDraftTones((current) => ({ ...current, [id]: nextTone }));
    await persistDraft(id, options[index], nextTone);
    if (label) setToast(`Tone set to ${label}`);
  }

  async function regenerate(id: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    const options = [drafts[id] ?? email.draft, ...email.alternatives];
    const current = draftIndex[id] ?? 0;
    const next = (current + 1) % options.length;
    await chooseVariant(id, next);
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

  async function forwardToWhatsApp(id: string) {
    const email = data.find((item) => item.id === id);
    if (!email) return;
    try {
      await forwardEmailToWhatsApp(id, settings.phone, email.summary.join("\n"));
      await refreshData();
      setToast(`Summary sent to ${settings.phone}`);
    } catch (err) {
      showError(err, "Failed to forward summary");
    }
  }

  async function toggleStar(id: string) {
    try {
      const starred = await starEmail(id);
      setData((current) =>
        current.map((item) => (item.id === id ? { ...item, starred } : item)),
      );
    } catch (err) {
      showError(err, "Failed to update star");
    }
  }

  async function removeEmail(id: string) {
    try {
      await deleteEmail(id);
      setData((current) => current.filter((item) => item.id !== id));
      setSelectedId((current) => (current === id ? null : current));
      setToast("Email deleted");
    } catch (err) {
      showError(err, "Failed to delete email");
    }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      const result = await syncGmail();
      await loadAll();
      setToast(`Gmail synced · ${result.synced} email${result.synced === 1 ? "" : "s"}`);
    } catch (err) {
      showError(err, "Gmail sync failed");
    } finally {
      setSyncing(false);
    }
  }

  async function onToggle(key: "autoForward" | "autoDraft" | "digest" | "highOnly") {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    try {
      const saved = await updateSettings({ [key]: next[key] });
      setSettings(saved);
      lastSavedPhone.current = saved.phone;
    } catch (err) {
      setSettings(settings);
      showError(err, "Failed to save settings");
    }
  }

  return (
    <div className="relative flex min-h-screen bg-[#F6F7F9] text-slate-800">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div className="eb-grid-light absolute inset-0 opacity-70" />
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-blue-200/40 blur-[140px]" />
        <div className="absolute -right-40 top-1/3 h-[420px] w-[420px] rounded-full bg-violet-200/40 blur-[160px]" />
      </div>

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white/90 px-3 py-5 backdrop-blur-xl lg:flex">
        <div className="px-2">
          <SidebarLogo />
        </div>

        <p className="px-3 pb-2 pt-8 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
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
                  ? "bg-blue-50 text-slate-900 ring-1 ring-inset ring-blue-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon
                  className={`h-4 w-4 ${view === item.key ? "text-blue-600" : ""}`}
                />
                {item.label}
              </span>
              {item.count ? (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    view === item.key
                      ? "bg-blue-100 text-blue-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
              <span className="relative flex h-1.5 w-1.5">
                <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Workers online
            </div>
            <p className="mt-1 text-[11px] text-slate-500">3 queues running</p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <Avatar user={user} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-800">
                {user.name ?? "Your account"}
              </p>
              <p className="truncate text-[10px] text-slate-500">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-slate-200 bg-white px-3 py-5">
            <div className="flex items-center justify-between px-2">
              <SidebarLogo />
              <button
                type="button"
                onClick={() => setMobileNav(false)}
                aria-label="Close navigation"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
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
                      ? "bg-blue-50 text-slate-900 ring-1 ring-inset ring-blue-200"
                      : "text-slate-600 hover:bg-slate-100"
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
              className="mt-auto rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100"
            >
              Sign out
            </button>
          </aside>
        </div>
      )}

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {viewTitles[view].title}
            </p>
            <p className="hidden truncate text-[11px] text-slate-500 sm:block">
              {viewTitles[view].subtitle}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <label className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
              <Search className="h-3.5 w-3.5 text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search emails…"
                aria-label="Search emails"
                className="w-40 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400 xl:w-52"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-slate-500 hover:text-slate-900"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </label>

            <button
              type="button"
              onClick={() => void handleSync()}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
            >
              {syncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Sync Gmail</span>
            </button>

            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-600 sm:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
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
                className="relative rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600 transition hover:text-slate-900"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 ring-2 ring-white" />
              </button>
              {notificationsOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() => setNotificationsOpen(false)}
                    className="fixed inset-0 z-30 cursor-default"
                  />
                  <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-400/20">
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <p className="text-xs font-semibold text-slate-900">Notifications</p>
                      <span className="text-[10px] text-slate-500">Recent</span>
                    </div>
                    <div className="eb-scroll max-h-80 divide-y divide-slate-200 overflow-y-auto">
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
                              <p className="truncate text-xs font-medium text-slate-800">
                                {event.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {event.detail}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-500">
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
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1 pr-2 text-slate-700 transition hover:bg-slate-200"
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
                  <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl shadow-slate-400/20">
                    <div className="px-2.5 py-2">
                      <p className="truncate text-xs font-medium text-slate-900">
                        {user.name ?? "Your account"}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {user.email}
                      </p>
                    </div>
                    <div className="my-1 h-px bg-slate-200" />
                    <button
                      type="button"
                      onClick={() => navigate("settings")}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                    >
                      <SettingsIcon className="h-3.5 w-3.5" /> Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-red-600 hover:bg-red-50"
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
          {loading ? (
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <p className="text-sm">Loading your inbox…</p>
            </div>
          ) : loadError ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-center">
              <p className="text-sm font-semibold text-slate-900">Could not load your inbox</p>
              <p className="mt-2 text-xs text-slate-500">{loadError}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void loadAll();
                }}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          ) : !selected ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <Inbox className="mx-auto h-8 w-8 text-blue-600" />
              <h1 className="mt-4 text-xl font-bold text-slate-900">Your inbox is empty</h1>
              <p className="mt-2 text-sm text-slate-500">
                Connect your Google account and sync Gmail to bring your emails in.
              </p>
              <button
                type="button"
                onClick={() => void handleSync()}
                disabled={syncing}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
              >
                {syncing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Sync Gmail
              </button>
            </div>
          ) : (
            <>
              {view === "inbox" && (
                <InboxView
                  data={displayed}
                  selected={selected}
                  selectedDraft={selectedDraft}
                  stats={stats}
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
                  onDraftBlur={(value) => void persistDraft(selected.id, value)}
                  onStar={toggleStar}
                  onDelete={removeEmail}
                  onCopy={copyDraft}
                  onForward={forwardToWhatsApp}
                  onOpenSettings={() => navigate("settings")}
                  onOpenActivity={() => navigate("activity")}
                  activity={activity}
                  settingsPhone={settings.phone || "Not configured"}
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
                  phone={settings.phone || "Not configured"}
                  onForward={forwardToWhatsApp}
                />
              )}

              {view === "activity" && <ActivityView activity={activity} />}

              {view === "settings" && (
                <SettingsView
                  settings={settings}
                  onToggle={(key) => void onToggle(key)}
                  onPhone={(phone) =>
                    setSettings((current) => ({ ...current, phone }))
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-2xl shadow-slate-400/20">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {toast}
        </div>
      )}
    </div>
  );
}

function SidebarLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="EmailBot home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-blue-200/50">
        <Bot className="h-4.5 w-4.5 text-white" />
      </span>
      <span className="text-base font-bold tracking-tight text-slate-900">
        Email<span className="text-blue-600">Bot</span>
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
  const pixels = size === "xs" ? 28 : 36;
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt={user.name ?? "avatar"}
        width={pixels}
        height={pixels}
        unoptimized
        className={`${dimensions} shrink-0 rounded-full object-cover ring-1 ring-slate-200`}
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
      className={`rounded-2xl border border-slate-200 bg-white ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          <Icon className="h-3.5 w-3.5 text-blue-600" />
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
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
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
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-blue-500" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ring-1 ring-slate-300 transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function InboxView({
  data,
  selected,
  selectedDraft,
  stats,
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
  onDraftBlur,
  onStar,
  onDelete,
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
  stats: StatItem[];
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
  onDraftBlur: (value: string) => void;
  onStar: (id: string) => void;
  onDelete: (id: string) => void;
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
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Inbox overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">Today · all mailboxes</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Last 7 days
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-200/50 transition hover:opacity-90"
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
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] text-slate-500">{stat.label}</p>
                <span className={`rounded-lg p-1.5 ${statTones[stat.tone]}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-xl font-bold tracking-tight text-slate-900">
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
        <Panel
          title="Inbox"
          icon={Inbox}
          action={
            <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
              {data.length}
            </span>
          }
          className="overflow-hidden"
        >
          <div className="eb-scroll space-y-1.5 overflow-x-hidden p-2.5 xl:max-h-[720px] xl:overflow-y-auto">
            <label className="mb-1 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
              <Search className="h-3.5 w-3.5 text-slate-500" />
              <input
                value={query}
                onChange={(event) => onQuery(event.target.value)}
                placeholder="Filter this list…"
                aria-label="Filter inbox"
                className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400 xl:hidden"
              />
              <span className="hidden text-[11px] text-slate-500 xl:block">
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
                      ? "bg-blue-100 text-blue-700 ring-1 ring-inset ring-blue-200"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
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
                      ? "border-blue-300 bg-blue-50"
                      : "border-transparent hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1 ${avatarTones[email.sender.tone]}`}
                    >
                      {email.sender.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {email.sender.name}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {email.category}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-[10px] text-slate-500">{email.time}</span>
                      {email.status === "New" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                      )}
                      {email.starred && (
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      )}
                    </div>
                  </div>
                  <p className="mt-2 truncate text-[11px] text-slate-700">
                    {email.subject}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-500">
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

        <div className="min-w-0 space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                  {selected.subject}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {selected.sender.name} · {selected.sender.email} · to me
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Received {selected.received}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] text-slate-600">
                  {selected.ref}
                </span>
                <button
                  type="button"
                  onClick={() => onStar(selected.id)}
                  aria-label={selected.starred ? "Unstar email" : "Star email"}
                  title={selected.starred ? "Unstar" : "Star"}
                  className="rounded-md border border-slate-200 bg-slate-50 p-1.5 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${selected.starred ? "fill-amber-400 text-amber-500" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(selected.id)}
                  aria-label="Delete email"
                  title="Delete email"
                  className="rounded-md border border-slate-200 bg-slate-50 p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                <MessageCircle className="h-3 w-3" />
                {selected.category}
              </span>
              <PriorityBadge priority={selected.priority} />
              {selected.category !== "Uncategorized" && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  <Bot className="h-3 w-3" />
                  AI processed
                </span>
              )}
              <StatusBadge status={selected.status} />
            </div>

            <div className="mt-4 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-6 text-slate-600">
              {selected.body}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  Classification
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {selected.category}
                </p>
                <div className="mt-2">
                  <ProgressBar value={selected.confidence} tone="blue" />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500">
                  {selected.confidence}% confidence
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <Zap className="h-3.5 w-3.5 text-amber-600" />
                  Priority score
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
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
              <span className="text-[10px] text-slate-500">
                {selected.summary.length} key points
              </span>
            }
          >
            <ul className="space-y-2.5 p-4">
              {selected.summary.map((point) => (
                <li key={point} className="flex gap-2.5 text-xs leading-5 text-slate-700">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1.5 border-t border-slate-200 px-4 py-3">
              {selected.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-600"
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
              <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                Draft · editable
              </span>
            }
          >
            <div className="bg-gradient-to-b from-blue-50 to-transparent p-4">
              <textarea
                value={selectedDraft}
                onChange={(event) => onDraftChange(event.target.value)}
                onBlur={(event) => onDraftBlur(event.target.value)}
                rows={5}
                aria-label="Edit AI reply"
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[10px] text-slate-500">Tone</span>
                {replyTones.map((tone, index) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => onTone(index, tone)}
                    className={`rounded-md px-2 py-1 text-[10px] transition ${
                      draftIndex === index
                        ? "bg-violet-100 text-violet-700 ring-1 ring-inset ring-violet-200"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    }`}
                  >
                    {tone}
                  </button>
                ))}
                <span className="ml-auto text-[10px] text-slate-500">
                  {variants.length} variant{variants.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApprove(selected.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-200/50 transition hover:opacity-90"
                >
                  <Send className="h-3.5 w-3.5" />
                  Approve & send
                </button>
                <button
                  type="button"
                  onClick={() => onRegenerate(selected.id)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-100"
                >
                  Regenerate
                </button>
                <button
                  type="button"
                  onClick={onCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-100"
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
              <span className="flex items-center gap-1 text-[10px] text-emerald-600">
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
                            ? "border border-amber-300 bg-amber-50 text-amber-700"
                            : "border border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      {step.state === "done" ? <Check className="h-2.5 w-2.5" /> : index + 1}
                    </span>
                    <span className="truncate text-[11px] font-medium text-slate-700">
                      {step.label}
                    </span>
                  </div>
                  <p className="mt-1 truncate pl-[22px] text-[10px] text-slate-500">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel
            title="WhatsApp"
            icon={MessageCircle}
            action={
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open WhatsApp settings"
                className="text-[10px] text-blue-600 hover:text-blue-700"
              >
                Settings
              </button>
            }
          >
            <div className="p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="eb-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                Connected
              </div>
              <p className="mt-1 text-xs text-slate-700">{settingsPhone}</p>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  This email
                </p>
                {selected.whatsapp ? (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {selected.whatsapp.status}
                    </span>
                    <span className="text-[10px] text-slate-500">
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
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2.5 text-xs font-medium text-violet-700 transition hover:bg-violet-100"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Forward summary
              </button>
              <p className="mt-2 text-[10px] leading-4 text-slate-500">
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
                className="text-[10px] text-blue-600 hover:text-blue-700"
              >
                View all
              </button>
            }
          >
            <div className="divide-y divide-slate-200">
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
                      <p className="truncate text-[11px] font-medium text-slate-700">
                        {event.title}
                      </p>
                      <p className="text-[10px] text-slate-500">{event.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <div className="rounded-2xl border border-blue-200 bg-gradient-to-b from-blue-50 to-transparent p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <ShieldCheck className="h-4 w-4" />
              You&apos;re in control
            </div>
            <p className="mt-2 text-[11px] leading-5 text-slate-600">
              Nothing is sent without your approval. Review, edit, or regenerate
              every reply before it goes out.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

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
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-1 ${avatarTones[email.sender.tone]}`}
                >
                  {email.sender.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {email.sender.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {email.subject}
                  </p>
                </div>
                <StatusBadge status={email.status} />
              </div>
              <p className="mt-3 line-clamp-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                {drafts[email.id] ?? email.draft}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {isSent ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600">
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
                      className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] text-slate-700 hover:bg-slate-100"
                    >
                      Regenerate
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onInspect(email.id)}
                  className="ml-auto text-[11px] text-blue-600 hover:text-blue-700"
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
        <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-transparent p-5 lg:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Connected account
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 ring-1 ring-emerald-200">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-lg font-semibold text-slate-900">{phone}</p>
              <p className="flex items-center gap-1.5 text-xs text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Active · sending enabled
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-lg text-xs leading-5 text-slate-600">
            AI summaries of high-priority emails are delivered here automatically.
            You can also forward any email manually from the inbox.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Delivery stats
          </p>
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Messages sent today</span>
              <span className="font-semibold text-slate-900">{deliveries.length}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Delivered</span>
              <span className="font-semibold text-emerald-600">
                {deliveries.filter((item) => item.whatsapp?.status === "Delivered").length}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Pending</span>
              <span className="font-semibold text-amber-600">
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
              <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Recipient</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {deliveries.map((email) => (
                <tr key={email.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="max-w-[240px] truncate font-medium text-slate-800">
                      {email.subject}
                    </p>
                    <p className="text-[10px] text-slate-500">{email.ref}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {email.whatsapp?.recipient}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] ${
                        email.whatsapp?.status === "Delivered"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : email.whatsapp?.status === "Sent"
                            ? "border-blue-200 bg-blue-50 text-blue-700"
                            : "border-amber-200 bg-amber-50 text-amber-700"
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
                      className="text-[11px] text-blue-600 hover:text-blue-700"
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
                  <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-slate-100" />
                )}
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${iconTones[event.tone]}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-slate-800">{event.title}</p>
                    <span className="text-[10px] text-slate-500">{event.time}</span>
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

function SettingsView({
  settings,
  onToggle,
  onPhone,
}: {
  settings: DashboardSettings;
  onToggle: (key: "autoForward" | "autoDraft" | "digest" | "highOnly") => void;
  onPhone: (phone: string) => void;
}) {
  return (
    <div className="space-y-6">
      <Header title="Settings" subtitle="Tune how your assistant works" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Automation rules" icon={Zap}>
          <div className="divide-y divide-slate-200 px-4">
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
                className="text-[11px] font-medium text-slate-600"
              >
                Delivery number
              </label>
              <input
                id="whatsapp-number"
                value={settings.phone}
                onChange={(event) => onPhone(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-400"
              />
              <p className="mt-2 text-[11px] leading-5 text-slate-500">
                AI summaries and notification alerts are sent to this number.
              </p>
            </div>
          </Panel>

          <Panel title="Connection" icon={ShieldCheck}>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">WhatsApp</span>
                <span className={settings.phone ? "text-emerald-600" : "text-amber-600"}>
                  {settings.phone ? "Configured" : "Not configured"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">Email account</span>
                <span className="text-emerald-600">Connected</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">Gmail sync</span>
                <span className="text-emerald-600">Ready</span>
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
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
