const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  closingDate: string;
};

async function read<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? ((await res.json()).data as T) : null;
  } catch {
    return null;
  }
}

export const getJobs = async () => (await read<Job[]>("/public/jobs")) ?? [];
export const getJob = (id: string) =>
  read<Job>(`/public/jobs/${encodeURIComponent(id)}`);
