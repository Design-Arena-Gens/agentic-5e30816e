"use client";

import { useTransition } from "react";
import {
  pausePlanAction,
  resumePlanAction,
  runPlanAction,
} from "@/app/dashboard/actions";
import type { Plan } from "@/lib/types";

export function PlanCard({ plan }: { plan: Plan }) {
  const [isPending, startTransition] = useTransition();
  const [isRunning, startRunTransition] = useTransition();

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            {plan.channel}
          </p>
          <h4 className="text-lg font-semibold text-zinc-900">
            {plan.source.name}
          </h4>
          <p className="text-sm text-zinc-600">
            Cadence: {plan.cadence} • Source: {plan.source.type.toUpperCase()}
          </p>
          <p className="text-xs text-zinc-500">
            Next run: {plan.next_run ? new Date(plan.next_run).toLocaleString() : "Not scheduled"}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <form
            action={(formData) => {
              startRunTransition(async () => {
                await runPlanAction(formData);
              });
            }}
          >
            <input type="hidden" name="id" value={plan.id} />
            <button
              type="submit"
              disabled={isRunning}
              className="rounded-lg border border-zinc-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-zinc-700 hover:border-black hover:text-black disabled:opacity-60"
            >
              {isRunning ? "Queuing…" : "Trigger now"}
            </button>
          </form>
          <form
            action={(formData) => {
              startTransition(async () => {
                if (plan.status === "active") {
                  await pausePlanAction(formData);
                } else {
                  await resumePlanAction(formData);
                }
              });
            }}
          >
            <input type="hidden" name="id" value={plan.id} />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg border border-zinc-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-zinc-500 hover:border-black hover:text-black disabled:opacity-60"
            >
              {plan.status === "active" ? "Pause" : "Resume"}
            </button>
          </form>
        </div>
      </div>
      {plan.source.instructions ? (
        <p className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
          {plan.source.instructions}
        </p>
      ) : null}
    </div>
  );
}
