import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import { getDeliverableBySlug } from "@/lib/repository";

interface NewsletterParams {
  params: {
    slug: string;
  };
}

export default function NewsletterDetailPage({ params }: NewsletterParams) {
  const { slug } = params;
  const deliverable = getDeliverableBySlug(slug, "newsletter");

  if (!deliverable || deliverable.status !== "published") {
    notFound();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
        {deliverable.published_at
          ? new Date(deliverable.published_at).toLocaleString()
          : "Scheduled drop"}
      </p>
      <h1 className="text-4xl font-semibold text-zinc-900">
        {deliverable.title}
      </h1>
      <div className="prose prose-zinc max-w-none rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <ReactMarkdown>{deliverable.body}</ReactMarkdown>
      </div>
    </div>
  );
}
