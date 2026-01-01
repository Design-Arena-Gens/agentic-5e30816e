"use client";

import Link from "next/link";
import type { Deliverable } from "@/lib/types";

export function DeliverableList({
  deliverables,
}: {
  deliverables: Deliverable[];
}) {
  if (deliverables.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-500">
        The agent has not queued any posts yet. Trigger an automation run to seed
        your publishing pipeline.
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {deliverables.map((deliverable) => (
        <article
          key={deliverable.id}
          className="rounded-xl border border-zinc-200 bg-white p-4"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {deliverable.channel} • {deliverable.status}
              </p>
              <h4 className="text-lg font-semibold text-zinc-900">
                {deliverable.title}
              </h4>
              <p className="text-sm text-zinc-600">
                Scheduled for{" "}
                {deliverable.scheduled_for
                  ? new Date(deliverable.scheduled_for).toLocaleString()
                  : "TBD"}
              </p>
              <p className="text-sm text-zinc-700">
                {deliverable.summary ?? "No summary provided yet."}
              </p>
            </div>
            <Link
              href={`/${deliverable.channel}/${deliverable.slug}`}
              className="text-sm font-semibold text-zinc-900 underline"
            >
              Preview
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
