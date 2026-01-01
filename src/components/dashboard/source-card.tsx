"use client";

import { useTransition } from "react";
import { deleteSourceAction } from "@/app/dashboard/actions";
import type { Source } from "@/lib/types";

export function SourceCard({ source }: { source: Source }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="text-base font-semibold text-zinc-900">
            {source.name}
          </h4>
          <p className="text-sm text-zinc-600">
            {source.type.toUpperCase()} • {source.cadence}
          </p>
        </div>
        <form
          action={(formData) => {
            startTransition(async () => {
              await deleteSourceAction(formData);
            });
          }}
        >
          <input type="hidden" name="id" value={source.id} />
          <button
            type="submit"
            disabled={isPending}
            className="text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-60"
          >
            Remove
          </button>
        </form>
      </div>
      {source.instructions ? (
        <p className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
          {source.instructions}
        </p>
      ) : null}
      {source.url ? (
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-zinc-900 underline"
        >
          {source.url}
        </a>
      ) : null}
    </div>
  );
}
