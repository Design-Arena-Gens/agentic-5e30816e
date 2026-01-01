import Link from "next/link";
import { getDeliverables } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default function NewsletterPage() {
  const drops = getDeliverables("newsletter").filter(
    (deliverable) => deliverable.status === "published",
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
          Inbox automation
        </p>
        <h1 className="text-4xl font-semibold text-zinc-900">
          Newsletter archive
        </h1>
        <p className="text-sm text-zinc-600">
          Fresh campaigns produced automatically from the same agentic pipeline.
        </p>
      </header>
      <div className="grid gap-6">
        {drops.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
            No newsletters published yet. Let the automation run and content will
            appear here.
          </div>
        ) : (
          drops.map((drop) => (
            <article
              key={drop.id}
              className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
                {new Date(drop.published_at ?? "").toLocaleDateString()}
              </p>
              <h2 className="mt-4 text-2xl font-semibold text-zinc-900">
                {drop.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-600">{drop.summary}</p>
              <Link
                href={`/newsletter/${drop.slug}`}
                className="mt-4 inline-flex text-sm font-semibold text-zinc-900 underline"
              >
                View campaign →
              </Link>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
