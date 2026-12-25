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
  starred: boolean;
  draftReplyId: string | null;
  replyTone: string;
}

export interface ActivityEvent {
  id: string;
  icon: "mail" | "sparkles" | "message" | "send" | "bot" | "check";
  title: string;
  detail: string;
  time: string;
  tone: Tone;
}

export interface DashboardSettings {
  autoForward: boolean;
  autoDraft: boolean;
  digest: boolean;
  highOnly: boolean;
  phone: string;
}
