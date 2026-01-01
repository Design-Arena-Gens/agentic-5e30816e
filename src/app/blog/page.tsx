import Link from "next/link";
import { getDeliverables } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default function BlogPage() {
  const posts = getDeliverables("blog").filter(
    (deliverable) => deliverable.status === "published",
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
          Agent-authored blog
        </p>
        <h1 className="text-4xl font-semibold text-zinc-900">
          Latest signal reports
        </h1>
        <p className="text-sm text-zinc-600">
          Every post is produced automatically from your connected sources and
          queued through the publishing agent.
        </p>
      </header>
      <div className="grid gap-6">
        {posts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
            No published posts yet. Trigger the automation from the dashboard to
            generate your first drop.
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
                {new Date(post.published_at ?? "").toLocaleDateString()}
              </p>
              <h2 className="mt-4 text-2xl font-semibold text-zinc-900">
                {post.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-600">{post.summary}</p>
              <Link
                href={`/blog/${post.slug}`}
                className="mt-4 inline-flex text-sm font-semibold text-zinc-900 underline"
              >
                Read post →
              </Link>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
