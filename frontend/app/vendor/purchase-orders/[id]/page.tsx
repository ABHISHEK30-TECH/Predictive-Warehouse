"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { api, getErrorMessage } from "../../../../services/api";
import { useFetch } from "../../../../hooks/useFetch";
import { VendorOrder } from "../../../../types";
import { formatDate, formatMoney } from "../../../../lib/format";
import {
  SupplierStatusBadge,
  warehouseStatusLabel,
} from "../../../../components/VendorBadges";
import {
  ErrorBanner,
  LoadingBlock,
  buttonClass,
} from "../../../../components/ui";

type Mode = "accept" | "reject" | "ship" | null;

const inputClass =
  "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white";

export default function VendorOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data, loading, error, reload } = useFetch<{ data: VendorOrder }>(
    `/vendor/purchase-orders/${id}`,
  );
  const order = data?.data;

  const [mode, setMode] = useState<Mode>(null);
  const [note, setNote] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [reason, setReason] = useState("");
  const [trackingRef, setTrackingRef] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const today = format(new Date(), "yyyy-MM-dd");

  const openMode = (next: Mode) => {
    setMode(next);
    setNote("");
    setDeliveryDate("");
    setReason("");
    setTrackingRef("");
    setActionError(null);
    setNotice(null);
  };

  const submit = async (action: "accept" | "reject" | "ship") => {
    setActionError(null);

    if (action === "reject" && reason.trim().length < 5) {
      setActionError("Please give a reason of at least 5 characters.");
      return;
    }

    const body: Record<string, string> = {};
    if (action === "reject") {
      body.reason = reason.trim();
    } else {
      if (note.trim()) body.note = note.trim();
      if (deliveryDate) body.expectedDeliveryDate = deliveryDate;
      if (action === "ship" && trackingRef.trim())
        body.trackingRef = trackingRef.trim();
    }

    setSaving(true);
    try {
      await api.post(`/vendor/purchase-orders/${id}/${action}`, body);
      setMode(null);
      setNotice(
        action === "accept"
          ? "You accepted this order. The warehouse team has been notified."
          : action === "reject"
            ? "You rejected this order. The warehouse team has been notified."
            : "The order is marked as shipped. The warehouse team has been notified.",
      );
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Link
        href="/vendor/purchase-orders"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to purchase orders
      </Link>

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !order && <LoadingBlock />}

      {order && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">
              {order.purchaseOrderNumber}
            </h1>
            <SupplierStatusBadge status={order.supplierStatus} />
            <span className="text-xs text-slate-500">
              {warehouseStatusLabel(order.status)}
            </span>
          </div>

          {notice && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Items */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
                    <th className="px-4 py-3 font-semibold">SKU</th>
                    <th className="px-4 py-3 font-semibold">Item</th>
                    <th className="px-4 py-3 font-semibold text-right">Qty</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Unit price
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, index) => (
                    <tr key={`${item.sku}-${index}`}>
                      <td className="px-4 py-3 font-mono text-slate-500">
                        {item.sku}
                      </td>
                      <td className="px-4 py-3 text-slate-800">{item.name}</td>
                      <td className="px-4 py-3 text-right text-slate-700">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700">
                        {formatMoney(item.unitPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {formatMoney(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200">
                    <td
                      colSpan={4}
                      className="px-4 py-3 text-right text-xs font-semibold text-slate-600"
                    >
                      Total
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">
                      {formatMoney(order.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Summary and actions */}
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
                <Row
                  label="Sent to you"
                  value={formatDate(order.submittedAt)}
                />
                <Row
                  label="Expected delivery"
                  value={formatDate(order.expectedDeliveryDate)}
                />
                <Row
                  label="Reference"
                  value={order.supplierSubmissionRef || "-"}
                />
                {order.supplierRespondedAt && (
                  <Row
                    label="You replied"
                    value={formatDate(order.supplierRespondedAt)}
                  />
                )}
                {order.shippedAt && (
                  <Row label="Shipped" value={formatDate(order.shippedAt)} />
                )}
                {order.trackingRef && (
                  <Row label="Tracking" value={order.trackingRef} />
                )}
                {order.vendorNote && (
                  <Row label="Your note" value={order.vendorNote} />
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h2 className="text-sm font-semibold text-slate-900 mb-3">
                  Your reply
                </h2>

                {actionError && <ErrorBanner message={actionError} />}

                {order.status === "CANCELLED" && (
                  <p className="text-xs text-slate-500">
                    The warehouse cancelled this order. No action is needed.
                  </p>
                )}

                {order.status === "RECEIVED" && (
                  <p className="text-xs text-slate-500">
                    The warehouse received the goods. This order is complete.
                  </p>
                )}

                {order.status === "PARTIALLY_RECEIVED" && (
                  <p className="text-xs text-slate-500">
                    The warehouse received part of this order.
                  </p>
                )}

                {order.status === "SUBMITTED" &&
                  order.supplierStatus === "REJECTED" && (
                    <p className="text-xs text-slate-500">
                      You rejected this order. The warehouse team decides what
                      happens next.
                    </p>
                  )}

                {order.status === "SUBMITTED" &&
                  order.supplierStatus === "SHIPPED" && (
                    <p className="text-xs text-slate-500">
                      This order is on its way. The warehouse will confirm when
                      it arrives.
                    </p>
                  )}

                {order.status === "SUBMITTED" &&
                  order.supplierStatus === "PENDING" &&
                  mode === null && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className={buttonClass("primary")}
                        onClick={() => openMode("accept")}
                      >
                        Accept order
                      </button>
                      <button
                        type="button"
                        className={buttonClass("danger")}
                        onClick={() => openMode("reject")}
                      >
                        Reject order
                      </button>
                    </div>
                  )}

                {order.status === "SUBMITTED" &&
                  order.supplierStatus === "ACCEPTED" &&
                  mode === null && (
                    <button
                      type="button"
                      className={buttonClass("primary")}
                      onClick={() => openMode("ship")}
                    >
                      Mark as shipped
                    </button>
                  )}

                {mode === "accept" && (
                  <div className="space-y-3">
                    <Field label="New expected delivery date (optional)">
                      <input
                        type="date"
                        min={today}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Note for the warehouse (optional)">
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <FormButtons
                      saving={saving}
                      label="Confirm accept"
                      onConfirm={() => submit("accept")}
                      onCancel={() => openMode(null)}
                    />
                  </div>
                )}

                {mode === "reject" && (
                  <div className="space-y-3">
                    <Field label="Reason (required)">
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <FormButtons
                      saving={saving}
                      label="Confirm reject"
                      danger
                      onConfirm={() => submit("reject")}
                      onCancel={() => openMode(null)}
                    />
                  </div>
                )}

                {mode === "ship" && (
                  <div className="space-y-3">
                    <Field label="Tracking number (optional)">
                      <input
                        type="text"
                        maxLength={80}
                        value={trackingRef}
                        onChange={(e) => setTrackingRef(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <Field label="New expected delivery date (optional)">
                      <input
                        type="date"
                        min={today}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Note for the warehouse (optional)">
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <FormButtons
                      saving={saving}
                      label="Confirm shipment"
                      onConfirm={() => submit("ship")}
                      onCancel={() => openMode(null)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-800 text-right break-words">{value}</span>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function FormButtons({
  saving,
  label,
  danger,
  onConfirm,
  onCancel,
}: {
  saving: boolean;
  label: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={saving}
        className={buttonClass(danger ? "danger" : "primary")}
        onClick={onConfirm}
      >
        {saving ? "Saving..." : label}
      </button>
      <button
        type="button"
        disabled={saving}
        className={buttonClass()}
        onClick={onCancel}
      >
        Cancel
      </button>
    </div>
  );
}
