import { Badge, Tone } from "./ui";
import { POStatus, SupplierResponseStatus } from "../types";

const SUPPLIER_TONE: Record<SupplierResponseStatus, Tone> = {
  PENDING: "amber",
  ACCEPTED: "blue",
  SHIPPED: "green",
  REJECTED: "red",
};

const SUPPLIER_LABEL: Record<SupplierResponseStatus, string> = {
  PENDING: "Awaiting my reply",
  ACCEPTED: "Accepted",
  SHIPPED: "Shipped",
  REJECTED: "Rejected",
};

export function SupplierStatusBadge({
  status,
}: {
  status: SupplierResponseStatus;
}) {
  return <Badge tone={SUPPLIER_TONE[status]}>{SUPPLIER_LABEL[status]}</Badge>;
}

const WAREHOUSE_LABEL: Partial<Record<POStatus, string>> = {
  SUBMITTED: "Sent to you",
  PARTIALLY_RECEIVED: "Partly received",
  RECEIVED: "Received by the warehouse",
  CANCELLED: "Cancelled by the warehouse",
};

export function warehouseStatusLabel(status: POStatus): string {
  return WAREHOUSE_LABEL[status] ?? status;
}
