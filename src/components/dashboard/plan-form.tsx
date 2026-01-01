"use client";

import { useTransition } from "react";
import { createPlanAction } from "@/app/dashboard/actions";
import type { Source } from "@/lib/types";

const CADENCE_OPTIONS = ["Every day", "Every 3 days", "Every week"];

export function PlanForm({ sources }: { sources: Source[] }) {
  const [isPending, startTransition] = useTransition();

  if (sources.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
        Add a source first, then you can point automation to a channel.
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
      action={(formData) => {
        startTransition(async () => {
          await createPlanAction(formData);
        });
      }}
    >
      <h3 className="text-lg font-semibold text-zinc-900">
        Automate a publishing lane
      </h3>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-700">Source</span>
        <select
          name="sourceId"
          className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
        >
          {sources.map((source) => (
            <option value={source.id} key={source.id}>
              {source.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Channel</span>
          <select
            name="channel"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
          >
            <option value="blog">Blog</option>
            <option value="newsletter">Newsletter</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Cadence</span>
          <select
            name="cadence"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
          >
            {CADENCE_OPTIONS.map((option) => (
              <option value={option} key={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
      >
        {isPending ? "Scheduling…" : "Create automation"}
      </button>
    </form>
  );
}
