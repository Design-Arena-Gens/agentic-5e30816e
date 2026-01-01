"use client";

import { useState, useTransition } from "react";
import { createSourceAction } from "@/app/dashboard/actions";

const SOURCE_OPTIONS = [
  { value: "rss", label: "RSS feed" },
  { value: "manual", label: "Manual brief" },
  { value: "youtube", label: "YouTube playlist" },
  { value: "webhook", label: "Webhook" },
];

const CADENCE_OPTIONS = [
  "Every day",
  "Every 2 days",
  "Every week",
  "Every 2 weeks",
];

export function SourceForm() {
  const [type, setType] = useState<string>("rss");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          try {
            await createSourceAction(formData);
          } catch (err) {
            setError((err as Error).message);
          }
        });
      }}
    >
      <h3 className="text-lg font-semibold text-zinc-900">
        Capture a new data source
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Name</span>
          <input
            required
            name="name"
            placeholder="Weekly industry digest"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Cadence</span>
          <select
            name="cadence"
            defaultValue={CADENCE_OPTIONS[0]}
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
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-700">Source type</span>
        <select
          name="type"
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
        >
          {SOURCE_OPTIONS.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      {type === "rss" || type === "youtube" ? (
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Feed URL</span>
          <input
            name="url"
            required={type === "rss" || type === "youtube"}
            placeholder="https://example.com/feed.xml"
            className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
          />
        </label>
      ) : null}
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-700">
          Agent instructions (optional)
        </span>
        <textarea
          name="instructions"
          placeholder="Tell the agent how to transform raw notes into publish-ready stories."
          rows={3}
          className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-black"
        />
      </label>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
      >
        {isPending ? "Saving…" : "Save source"}
      </button>
    </form>
  );
}
