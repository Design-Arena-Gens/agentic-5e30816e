import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <nav className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
            AG
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500">
              Agentic
            </span>
            <span className="text-sm font-medium text-zinc-900">
              Autonomous Publisher
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm font-medium text-zinc-700">
          <Link href="/blog" className="hover:text-black">
            Blog
          </Link>
          <Link href="/newsletter" className="hover:text-black">
            Newsletter
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full bg-black px-4 py-2 text-white hover:bg-zinc-800"
          >
            Launch Agent
          </Link>
        </div>
      </nav>
      <main className="flex flex-1 flex-col gap-16 px-6 py-12">
        <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
            Publish without lifting a finger
          </p>
          <h1 className="text-4xl font-semibold text-zinc-900 md:text-5xl">
            Your autonomous agent for blogs & newsletters
          </h1>
          <p className="text-lg text-zinc-600 md:text-xl">
            Feed it raw intel, audio notes, or RSS links. Agentic synthesizes
            the signal, schedules delivery, and keeps your owned channels fresh.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 md:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Spin up the agent
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center justify-center rounded-full border border-zinc-200 px-6 py-3 text-sm font-semibold text-zinc-800 transition hover:border-black hover:text-black"
            >
              See live posts
            </Link>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-5xl gap-6 rounded-3xl bg-white p-8 shadow-sm md:grid-cols-3">
          {[
            {
              title: "Capture sources",
              description:
                "Drop in RSS feeds, podcast notes, or manual briefs. The agent keeps a persistent library.",
            },
            {
              title: "Schedule once",
              description:
                "Wire a source to blog or newsletter cadences. Set it and let the automation take over.",
            },
            {
              title: "Ship continuously",
              description:
                "Every run produces ready-to-publish entries with summaries, narratives, and CTAs.",
            },
          ].map((item) => (
            <div key={item.title} className="flex flex-col gap-2 text-left">
              <h3 className="text-lg font-semibold text-zinc-900">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-600">{item.description}</p>
            </div>
          ))}
        </section>

        <section className="mx-auto grid w-full max-w-5xl gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
              Blog
            </p>
            <h2 className="mt-4 text-2xl font-semibold text-zinc-900">
              Long-form posts, generated week over week
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              The agent enriches your feed highlights with context, calls to
              action, and next steps the team can ship.
            </p>
            <Link
              href="/blog"
              className="mt-6 inline-flex items-center text-sm font-semibold text-zinc-900 underline"
            >
              Explore the feed →
            </Link>
          </div>
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500">
              Newsletter
            </p>
            <h2 className="mt-4 text-2xl font-semibold text-zinc-900">
              Inbox-ready campaigns with zero drafting
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Ship weekly signals that summarize the latest insights and point
              readers to deeper dives.
            </p>
            <Link
              href="/newsletter"
              className="mt-6 inline-flex items-center text-sm font-semibold text-zinc-900 underline"
            >
              Read the archive →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
