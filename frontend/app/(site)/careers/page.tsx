import { getJobs } from "../../../lib/careers";
import { HeroBar, Empty } from "../../../components/public/ItemSections";

export default async function CareersPage() {
  const jobs = await getJobs();
  return (
    <>
      <HeroBar title="Careers" subtitle="Our open positions." />
      <section className="mx-auto max-w-4xl space-y-4 px-5 py-12">
        {jobs.length === 0 && <Empty />}
        {jobs.map((job) => (
          <a
            key={job.id}
            href={`/careers/${job.id}`}
            className="block rounded-xl border border-slate-200 p-5 hover:shadow-md"
          >
            <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
            <p className="text-sm text-slate-600">
              {[job.department, job.location, job.type]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </a>
        ))}
      </section>
    </>
  );
}
import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("Careers", "/careers");