import {
  formatDate,
  getPosts,
  safeUrl,
  PostSummary,
} from "../../../lib/public";
import { Empty } from "../../../components/public/ItemSections";
import { pageMeta } from "../../../lib/seo";

const PHOTO = "/images/hero-blog.jpg";

function Card({ p }: { p: PostSummary }) {
  return (
    <a
      href={`/blog/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {safeUrl(p.coverUrl) && (
        <img src={p.coverUrl} alt="" className="h-48 w-full object-cover" />
      )}
      <div className="flex flex-1 flex-col p-6">
        {p.category && (
          <span className="w-fit rounded-full bg-ocean-50 px-3 py-1 text-xs font-bold uppercase text-ocean-700">
            {p.category}
          </span>
        )}
        <h2 className="mt-3 text-xl font-bold text-ocean-900 group-hover:text-ocean-600">
          {p.title}
        </h2>
        {p.excerpt && <p className="mt-3 text-slate-600">{p.excerpt}</p>}
        <p className="mt-4 text-sm text-slate-500">
          {formatDate(p.publishedAt)}
        </p>
        <span className="mt-auto pt-4 font-semibold text-ocean-600">
          Read article →
        </span>
      </div>
    </a>
  );
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const current = Math.max(1, Math.floor(Number(searchParams.page)) || 1);
  const { posts, pages } = await getPosts(current);

  return (
    <>
      <section
        className="bg-forest bg-cover bg-[center_30%] text-white" // CHANGED
        style={{
          backgroundImage: `linear-gradient(to right, rgba(27,52,36,0.9), rgba(27,52,36,0.35)), url('${PHOTO}')`, // CHANGED
        }}
      >
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <h1 className="text-4xl font-extrabold sm:text-5xl">
            Blog and insights
          </h1>
          <p className="mt-4 text-lg text-slate-100">
            Practical ideas on inventory, planning and suppliers.
          </p>
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-16">
          {posts.length === 0 && <Empty />}

          {/* CHANGED: all posts are equal cards, three in a row */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Card key={p.id} p={p} />
            ))}
          </div>

          {pages > 1 && (
            <div className="mt-10 flex justify-center gap-6 font-semibold text-ocean-600">
              {current > 1 && <a href={`/blog?page=${current - 1}`}>← Newer</a>}
              {current < pages && (
                <a href={`/blog?page=${current + 1}`}>Older →</a>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export const generateMetadata = () => pageMeta("Blog and insights", "/blog");
