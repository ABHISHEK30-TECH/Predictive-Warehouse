import { notFound } from "next/navigation";
import { getJob } from "../../../../lib/careers";
import { Prose } from "../../../../components/public/Prose";
import { ApplyForm } from "../../../../components/public/ApplyForm";

export default async function JobPage({ params }: { params: { id: string } }) {
  const job = await getJob(params.id);
  if (!job) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <a href="/careers" className="text-sm font-medium text-brand-600">
        ← All jobs
      </a>
      <h1 className="mt-4 text-3xl font-bold">{job.title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {[job.department, job.location, job.type].filter(Boolean).join(" · ")}
        {job.closingDate && ` · Apply by ${job.closingDate}`}
      </p>
      <div className="mt-8">
        <Prose text={job.description} />
      </div>
      <h2 className="mb-4 mt-10 text-2xl font-bold">Apply</h2>
      <ApplyForm jobId={job.id} />
    </article>
  );
}
import { pageMeta } from "../../../../lib/seo";
export async function generateMetadata({ params }: { params: { id: string } }) {
  const j = await getJob(params.id);
  return j ? pageMeta(j.title, `/careers/${j.id}`, j.description) : {};
}