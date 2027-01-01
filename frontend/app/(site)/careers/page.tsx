import { Briefcase, FileText, MapPin, Search, Send } from "lucide-react";
import { getJobs } from "../../../lib/careers";
import { pageMeta } from "../../../lib/seo";

const PHOTO = "/images/hero-careers.jpg";

const STEPS = [
  { icon: Search, title: "Choose a role", text: "Read the job description." },
  {
    icon: FileText,
    title: "Prepare your resume",
    text: "Save it as a PDF, up to 4 MB.",
  },
  {
    icon: Send,
    title: "Send your application",
    text: "Fill in the form and give your consent.",
  },
];

export default async function CareersPage() {
  const jobs = await getJobs();
  return (
    <>
      <section
        className="bg-forest bg-cover bg-[center_30%] text-white" // CHANGED
        style={{
          backgroundImage: `linear-gradient(to right, rgba(27,52,36,0.9), rgba(27,52,36,0.35)), url('${PHOTO}')`, // CHANGED
        }}
      >
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <h1 className="text-4xl font-extrabold sm:text-5xl">Careers</h1>
          <p className="mt-4 text-lg text-slate-100">
            Explore our open positions and apply online.
          </p>
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-4xl px-5 py-16">
          <h2 className="mb-8 text-3xl font-bold text-ocean-900">
            Open positions ({jobs.length})
          </h2>

          {jobs.length === 0 && (
            <p className="rounded-xl bg-white p-6 text-slate-600">
              There are no open positions right now. Please check again later.
            </p>
          )}

          <div className="space-y-4">
            {jobs.map((job) => (
              <a
                key={job.id}
                href={`/careers/${job.id}`}
                className="flex flex-col gap-5 rounded-xl border-l-4 border-ocean-600 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="text-xl font-bold text-ocean-900">
                    {job.title}
                  </h3>
                  <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600">
                    {(job.department || job.type) && (
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="h-4 w-4 text-ocean-600" />
                        {[job.department, job.type].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    {job.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-ocean-600" />
                        {job.location}
                      </span>
                    )}
                  </p>
                </div>
                <span className="w-fit shrink-0 rounded-[10px] bg-ocean-600 px-5 py-2.5 font-bold text-white">
                  View and apply
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="mb-10 text-center text-3xl font-bold text-ocean-900">
            How to apply
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-xl bg-ocean-50 p-7 text-center"
              >
                <Icon className="mx-auto h-8 w-8 text-ocean-700" />
                <h3 className="mt-4 text-lg font-bold text-ocean-900">
                  {title}
                </h3>
                <p className="mt-2 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export const generateMetadata = () => pageMeta("Careers", "/careers");
