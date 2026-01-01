"use client";

import { useTransition } from "react";
import { publishDueAction } from "@/app/dashboard/actions";

export function PublishButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={() => {
        startTransition(async () => {
          await publishDueAction();
        });
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-800 transition hover:border-black hover:text-black disabled:opacity-60"
      >
        {isPending ? "Publishing…" : "Publish due content"}
      </button>
    </form>
  );
}
