import { notFound } from "next/navigation";
import { formatDate, getPost, safeUrl } from "../../../../lib/public";
import { Prose } from "../../../../components/public/Prose";

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <a href="/blog" className="text-sm font-medium text-brand-600">
        ← All posts
      </a>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">{post.title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {formatDate(post.publishedAt)}
        {post.authorName && ` · ${post.authorName}`}
        {post.category && ` · ${post.category}`}
      </p>
      {safeUrl(post.coverUrl) && (
        <img
          src={post.coverUrl}
          alt=""
          className="mt-6 w-full rounded-xl object-cover"
        />
      )}
      <div className="mt-8">
        <Prose text={post.body} />
      </div>
    </article>
  );
}
import { pageMeta } from "../../../../lib/seo";
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getPost(params.slug);
  return p ? pageMeta(p.title, `/blog/${p.slug}`, p.excerpt, p.coverUrl) : {};
}