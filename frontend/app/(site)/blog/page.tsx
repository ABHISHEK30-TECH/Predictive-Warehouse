import { formatDate, getPosts, safeUrl } from "../../../lib/public";
import { HeroBar, Empty } from "../../../components/public/ItemSections";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const current = Math.max(1, Math.floor(Number(searchParams.page)) || 1);
  const { posts, pages } = await getPosts(current);

  return (
    <>
      <HeroBar title="Blog and insights" subtitle="News and ideas from us." />
      <section className="mx-auto max-w-6xl px-5 py-12">
        {posts.length === 0 ? (
          <Empty />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <a
                key={p.id}
                href={`/blog/${p.slug}`}
                className="overflow-hidden rounded-xl border border-slate-200 hover:shadow-md"
              >
                {safeUrl(p.coverUrl) && (
                  <img
                    src={p.coverUrl}
                    alt=""
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="p-5">
                  <p className="text-xs text-slate-500">
                    {formatDate(p.publishedAt)}
                    {p.category && ` · ${p.category}`}
                  </p>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    {p.title}
                  </h2>
                  {p.excerpt && (
                    <p className="mt-2 text-slate-600">{p.excerpt}</p>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}

        {pages > 1 && (
          <div className="mt-10 flex justify-center gap-6 font-medium">
            {current > 1 && <a href={`/blog?page=${current - 1}`}>← Newer</a>}
            {current < pages && (
              <a href={`/blog?page=${current + 1}`}>Older →</a>
            )}
          </div>
        )}
      </section>
    </>
  );
}
import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("Blog and insights", "/blog");