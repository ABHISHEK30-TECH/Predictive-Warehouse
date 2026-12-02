import { Badge, Tone } from "./ui";
import { SupportCategory, SupportStatus } from "../types";

const STATUS_TONE: Record<SupportStatus, Tone> = {
  open: "amber",
  in_progress: "blue",
  resolved: "green",
};

export const SUPPORT_STATUS_LABEL: Record<SupportStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};

export const SUPPORT_CATEGORIES: SupportCategory[] = [
  "General",
  "Billing",
  "Technical",
  "Onboarding",
];

export function SupportStatusBadge({ status }: { status: SupportStatus }) {
  return (
    <Badge tone={STATUS_TONE[status]}>{SUPPORT_STATUS_LABEL[status]}</Badge>
  );
}
