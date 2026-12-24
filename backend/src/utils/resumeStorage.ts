import crypto from "crypto";
import { getCloudinaryConfig, signParams } from "./cloudinary.js";

function config() {
  const cfg = getCloudinaryConfig();
  if (!cfg) throw new Error("File storage is not configured");
  return cfg;
}

async function post(
  action: "upload" | "destroy",
  publicId: string,
  file?: Buffer,
) {
  const cfg = config();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { public_id: publicId, timestamp, type: "private" };
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, String(v));
  form.append("api_key", cfg.apiKey);
  form.append("signature", signParams(params, cfg.apiSecret));
  if (file) form.append("file", new Blob([new Uint8Array(file)]), "resume.pdf");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cfg.cloudName}/raw/${action}`,
    { method: "POST", body: form, signal: AbortSignal.timeout(20000) },
  );
  const json: any = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || "File storage failed");
  return json;
}

export async function saveResume(file: Buffer): Promise<string> {
  const publicId = `resumes/${crypto.randomUUID()}.pdf`;
  await post("upload", publicId, file);
  return publicId;
}

export async function deleteResume(publicId: string): Promise<void> {
  const json = await post("destroy", publicId);
  if (json.result !== "ok" && json.result !== "not found") {
    throw new Error("Could not delete the resume file");
  }
}

// A link for HR that stops working after 5 minutes
export function resumeLink(publicId: string): string {
  const cfg = config();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    expires_at: timestamp + 300,
    public_id: publicId,
    timestamp,
    type: "private",
  };
  const query = new URLSearchParams({
    ...params,
    expires_at: String(params.expires_at),
    timestamp: String(timestamp),
    api_key: cfg.apiKey,
    signature: signParams(params, cfg.apiSecret),
  });
  return `https://api.cloudinary.com/v1_1/${cfg.cloudName}/raw/download?${query}`;
}
