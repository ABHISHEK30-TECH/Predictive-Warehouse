"use client";

import React, { useRef, useState } from "react";
import { api, getErrorMessage } from "../../services/api";

const inputClass =
  "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

// Uploads straight to Cloudinary with a signature from our backend
export function ImageField(props: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const upload = async (file: File) => {
    setBusy(true);
    setErr("");
    try {
      const s = (await api.post("/cms/media/sign")).data.data;
      if (file.size > s.maxBytes)
        throw new Error("The image is larger than 5 MB.");

      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", s.apiKey);
      fd.append("timestamp", String(s.timestamp));
      fd.append("folder", s.folder);
      fd.append("allowed_formats", s.allowedFormats);
      fd.append("signature", s.signature);

      const res = await fetch(s.uploadUrl, { method: "POST", body: fd });
      const up = await res.json();
      if (!res.ok) throw new Error(up?.error?.message || "The upload failed.");

      await api.post("/cms/media", {
        url: up.secure_url,
        publicId: up.public_id,
        width: up.width,
        height: up.height,
        format: up.format,
        bytes: up.bytes,
      });
      props.onChange(up.secure_url);
    } catch (e: any) {
      setErr(
        e?.response
          ? getErrorMessage(e, "The upload failed.")
          : e.message || "The upload failed.",
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <span className="text-xs font-medium text-slate-700">{props.label}</span>
      {props.value && (
        <img
          src={props.value}
          alt=""
          className="h-24 rounded-lg border border-slate-200 object-cover"
        />
      )}
      <input
        className={inputClass}
        placeholder="https://..."
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
      <div className="flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
        >
          {busy ? "Uploading..." : "Upload image"}
        </button>
        {props.value && (
          <button
            type="button"
            onClick={() => props.onChange("")}
            className="rounded-lg px-3 py-1.5 text-xs text-rose-700 hover:bg-rose-50"
          >
            Remove
          </button>
        )}
      </div>
      {err && <p className="text-xs text-rose-700">{err}</p>}
    </div>
  );
}
