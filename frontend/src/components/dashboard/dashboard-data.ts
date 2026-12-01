/**
 * Demo data for the dashboard.
 *
 * This is intentionally local to the frontend: the API does not expose email
 * endpoints yet. The shapes below mirror what a real `GET /api/emails`
 * response would look like, so swapping this out for a fetch later is easy.
 */

export type Priority = "high" | "medium" | "low";
export type MailStatus = "New" | "Reviewed" | "Replied" | "Forwarded";
export type StepState = "done" | "active" | "pending";
export type Tone = "blue" | "sky" | "violet" | "amber" | "slate";

export interface Sender {
  name: string;
  email: string;
  initials: string;
  tone: Tone;
}

export interface PipelineStep {
  label: string;
  detail: string;
  state: StepState;
}

export interface WhatsAppDelivery {
  recipient: string;
  status: "Delivered" | "Sent" | "Queued";
  time: string;
}

export interface Email {
  id: string;
  ref: string;
  sender: Sender;
  subject: string;
  snippet: string;
  body: string;
  time: string;
  received: string;
  category: string;
  priority: Priority;
  score: number;
  confidence: number;
  status: MailStatus;
  summary: string[];
  tags: string[];
  draft: string;
  alternatives: string[];
  whatsapp: WhatsAppDelivery | null;
  steps: PipelineStep[];
}

export const emails: Email[] = [
  {
    id: "EB-2941",
    ref: "#EB-2941",
    sender: {
      name: "John Doe",
      email: "john@acme.co",
      initials: "JD",
      tone: "blue",
    },
    subject: "Project collaboration inquiry",
    snippet: "Hi there, we'd love to explore working together on the new platform...",
    body: "Hi there,\n\nI came across your work and wanted to reach out. We're kicking off a new platform project at Acme and I think there could be a great fit. Would you be open to a short call this week to talk through the scope and timeline?\n\nLooking forward to hearing from you.\n\nJohn",
    time: "2m",
    received: "Today, 09:41",
    category: "Business inquiry",
    priority: "high",
    score: 8.7,
    confidence: 94,
    status: "New",
    summary: [
      "Acme wants to explore a collaboration on a new platform project.",
      "John is asking for a short intro call this week to discuss scope and timeline.",
      "No deadline was given, but the request is time-sensitive.",
    ],
    tags: ["Sales", "Needs reply"],
    draft:
      "Hi John, thanks for reaching out — the collaboration sounds like a great fit. I've got Thursday 10:00 or Friday 15:00 free for a 30-minute intro call. I'll bring a scope outline and timeline so we can align quickly. Looking forward to it.",
    alternatives: [
      "Hi John, appreciate the note! Happy to explore this. Could you share a little more about the scope? I'm free Thursday 10:00 or Friday 15:00 for a quick call.",
      "Hi John, thanks for thinking of us. I'd love to hear more about the platform project — are you free for a 20-minute call later this week?",
    ],
    whatsapp: { recipient: "+1 (415) 555-0132", status: "Delivered", time: "09:42" },
    steps: [
      { label: "Received", detail: "Inbound webhook", state: "done" },
      { label: "Summarized", detail: "3 key points", state: "done" },
      { label: "Drafted", detail: "Reply generated", state: "done" },
      { label: "WhatsApp", detail: "Alert delivered", state: "done" },
    ],
  },
  {
    id: "EB-2940",
    ref: "#EB-2940",
    sender: {
      name: "Amelia Lin",
      email: "amelia@northstar.io",
      initials: "AL",
      tone: "sky",
    },
    subject: "Re: Q4 invoice approval",
    snippet: "Could you confirm the final amount before we process the payment...",
    body: "Hi,\n\nFollowing up on the Q4 invoice. Could you confirm the final amount before we process the payment? Finance needs the approval by end of day.\n\nThanks,\nAmelia",
    time: "18m",
    received: "Today, 09:25",
    category: "Finance",
    priority: "high",
    score: 9.2,
    confidence: 91,
    status: "Reviewed",
    summary: [
      "Amelia needs confirmation of the final Q4 invoice amount.",
      "Finance requires approval by end of day.",
      "Payment is blocked until the amount is confirmed.",
    ],
    tags: ["Finance", "Deadline today"],
    draft:
      "Hi Amelia, confirmed — the final amount is $24,500 including tax. You have my approval to process it today. Thanks for the follow-up!",
    alternatives: [
      "Hi Amelia, I've checked with the team and can approve $24,500. Please go ahead with payment today.",
    ],
    whatsapp: { recipient: "+1 (415) 555-0132", status: "Sent", time: "09:26" },
    steps: [
      { label: "Received", detail: "Inbound webhook", state: "done" },
      { label: "Summarized", detail: "3 key points", state: "done" },
      { label: "Drafted", detail: "Reply generated", state: "done" },
      { label: "WhatsApp", detail: "Alert sent", state: "active" },
    ],
  },
  {
    id: "EB-2939",
    ref: "#EB-2939",
    sender: {
      name: "Ravi Teja",
      email: "ravi@updates.devdigest.com",
      initials: "RT",
      tone: "slate",
    },
    subject: "Newsletter · Product updates this week",
    snippet: "This week: new integrations, a faster dashboard, and more...",
    body: "Hey there,\n\nHere's what's new this week: three new integrations, a much faster dashboard, and a handful of bug fixes. Read the full update on our blog.\n\n— The team",
    time: "1h",
    received: "Today, 08:47",
    category: "Low signal",
    priority: "low",
    score: 2.1,
    confidence: 97,
    status: "Reviewed",
    summary: [
      "Weekly product newsletter with integration and performance updates.",
      "No action requested from you.",
    ],
    tags: ["Newsletter"],
    draft:
      "Hi Ravi, thanks for the update — I enjoy reading these. Keep them coming!",
    alternatives: [],
    whatsapp: null,
    steps: [
      { label: "Received", detail: "Inbound webhook", state: "done" },
      { label: "Summarized", detail: "2 key points", state: "done" },
      { label: "Drafted", detail: "Skipped · low signal", state: "pending" },
      { label: "WhatsApp", detail: "Skipped · low signal", state: "pending" },
    ],
  },
  {
    id: "EB-2938",
    ref: "#EB-2938",
    sender: {
      name: "Sara Malik",
      email: "sara@vertexlabs.dev",
      initials: "SM",
      tone: "violet",
    },
    subject: "API access request for staging",
    snippet: "We're integrating with your API and need staging credentials...",
    body: "Hello,\n\nWe're integrating with your API next sprint and would like staging credentials for the sandbox environment. Could you point me to the right process?\n\nBest,\nSara",
    time: "3h",
    received: "Today, 06:58",
    category: "Support",
    priority: "medium",
    score: 5.6,
    confidence: 88,
    status: "New",
    summary: [
      "Sara needs staging API credentials for an integration next sprint.",
      "She is asking where to find the access request process.",
      "A link to the developer docs should unblock her.",
    ],
    tags: ["Support", "Needs reply"],
    draft:
      "Hi Sara, happy to help! You can request staging access from the developer portal under Settings → API keys. I've also attached our quickstart guide. Let me know if you hit any snags.",
    alternatives: [
      "Hi Sara, thanks for reaching out. Staging credentials are requested through the developer portal — I'll send you the link and quickstart guide.",
    ],
    whatsapp: { recipient: "+1 (415) 555-0132", status: "Queued", time: "07:00" },
    steps: [
      { label: "Received", detail: "Inbound webhook", state: "done" },
      { label: "Summarized", detail: "3 key points", state: "done" },
      { label: "Drafted", detail: "Reply generated", state: "done" },
      { label: "WhatsApp", detail: "Queued for delivery", state: "active" },
    ],
  },
  {
    id: "EB-2937",
    ref: "#EB-2937",
    sender: {
      name: "Marcus Bell",
      email: "marcus@brightpath.co",
      initials: "MB",
      tone: "amber",
    },
    subject: "Contract renewal — signature needed",
    snippet: "The renewal is ready for your signature. Please review by Friday.",
    body: "Hi,\n\nThe annual renewal contract is ready for your signature. Please review the attached document and sign by Friday so we can keep the account active without interruption.\n\nRegards,\nMarcus",
    time: "5h",
    received: "Today, 04:32",
    category: "Contracts",
    priority: "high",
    score: 8.1,
    confidence: 96,
    status: "Reviewed",
    summary: [
      "Annual renewal contract needs your signature.",
      "Friday deadline to avoid account interruption.",
      "Document is attached to the original email.",
    ],
    tags: ["Legal", "Deadline"],
    draft:
      "Hi Marcus, thanks for sending this over. I'm reviewing the contract today and will get the signed copy back to you before Friday.",
    alternatives: [
      "Hi Marcus, received — I'll review and sign the renewal by Friday. Thanks!",
    ],
    whatsapp: { recipient: "+1 (415) 555-0132", status: "Delivered", time: "04:33" },
    steps: [
      { label: "Received", detail: "Inbound webhook", state: "done" },
      { label: "Summarized", detail: "3 key points", state: "done" },
      { label: "Drafted", detail: "Reply generated", state: "done" },
      { label: "WhatsApp", detail: "Alert delivered", state: "done" },
    ],
  },
  {
    id: "EB-2936",
    ref: "#EB-2936",
    sender: {
      name: "Priya Shah",
      email: "priya@designcrew.studio",
      initials: "PS",
      tone: "blue",
    },
    subject: "Design assets for the launch",
    snippet: "Final assets are in the shared drive — let me know what you think!",
    body: "Hey!\n\nThe final launch assets are uploaded to the shared drive. I'd love your thoughts on the hero illustration before we publish.\n\nCheers,\nPriya",
    time: "Yesterday",
    received: "Yesterday, 17:20",
    category: "Design",
    priority: "medium",
    score: 4.8,
    confidence: 85,
    status: "Forwarded",
    summary: [
      "Priya uploaded the final launch assets to the shared drive.",
      "She wants feedback on the hero illustration before publishing.",
    ],
    tags: ["Design"],
    draft:
      "Hi Priya, just opened the assets — the hero looks great! I'll leave a couple of small notes in the file this afternoon.",
    alternatives: [],
    whatsapp: { recipient: "+1 (415) 555-0132", status: "Delivered", time: "17:21" },
    steps: [
      { label: "Received", detail: "Inbound webhook", state: "done" },
      { label: "Summarized", detail: "2 key points", state: "done" },
      { label: "Drafted", detail: "Reply generated", state: "done" },
      { label: "WhatsApp", detail: "Forwarded", state: "done" },
    ],
  },
];

export const stats = [
  {
    label: "Emails received",
    value: "1,284",
    meta: "+12.8% this week",
    icon: "mail" as const,
    tone: "blue" as const,
  },
  {
    label: "AI processed",
    value: "1,096",
    meta: "85.3% of inbox",
    icon: "bot" as const,
    tone: "violet" as const,
  },
  {
    label: "High priority",
    value: "24",
    meta: "Needs attention",
    icon: "zap" as const,
    tone: "amber" as const,
  },
  {
    label: "Replies drafted",
    value: "532",
    meta: "Ready to review",
    icon: "sparkles" as const,
    tone: "sky" as const,
  },
];

export interface ActivityEvent {
  id: string;
  icon: "mail" | "sparkles" | "message" | "send" | "bot" | "check";
  title: string;
  detail: string;
  time: string;
  tone: Tone;
}

export const initialActivity: ActivityEvent[] = [
  {
    id: "a1",
    icon: "message",
    title: "WhatsApp summary delivered",
    detail: "Project collaboration inquiry → +1 (415) 555-0132",
    time: "2m ago",
    tone: "violet",
  },
  {
    id: "a2",
    icon: "sparkles",
    title: "Reply drafted",
    detail: "AI generated a reply for John Doe",
    time: "2m ago",
    tone: "blue",
  },
  {
    id: "a3",
    icon: "check",
    title: "Email summarized",
    detail: "3 key points extracted from 4 emails",
    time: "18m ago",
    tone: "sky",
  },
  {
    id: "a4",
    icon: "send",
    title: "Reply sent",
    detail: "Q4 invoice approval → Amelia Lin",
    time: "42m ago",
    tone: "amber",
  },
  {
    id: "a5",
    icon: "bot",
    title: "Worker completed run",
    detail: "6 emails processed in 1.2s",
    time: "1h ago",
    tone: "blue",
  },
];
