import {
  getDeliverables,
  getPlans,
  getSources,
} from "@/lib/repository";
import { DeliverableList } from "@/components/dashboard/deliverable-list";
import { PlanForm } from "@/components/dashboard/plan-form";
import { PlanCard } from "@/components/dashboard/plan-card";
import { PublishButton } from "@/components/dashboard/publish-button";
import { SourceCard } from "@/components/dashboard/source-card";
import { SourceForm } from "@/components/dashboard/source-form";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const sources = getSources();
  const plans = getPlans();
  const deliverables = getDeliverables();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Agent Control
        </p>
        <h1 className="text-3xl font-semibold text-zinc-900">
          Automate your blog & newsletter
        </h1>
        <p className="max-w-2xl text-sm text-zinc-600">
          Capture your sources, wire up publishing lanes, and let the agent
          deliver ready-to-ship updates. Trigger runs on demand or leave it on
          autopilot.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SourceForm />
        <PlanForm sources={sources} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-900">
            Active automation
          </h2>
          <PublishButton />
        </div>
        {plans.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-500">
            No schedules yet. Build a plan and start shipping.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <PlanCard plan={plan} key={plan.id} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-zinc-900">
          Source library
        </h2>
        {sources.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-500">
            The agent needs inputs. Drop in a feed or instructions so it can
            write for you.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {sources.map((source) => (
              <SourceCard source={source} key={source.id} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-zinc-900">
          Content queue
        </h2>
        <DeliverableList deliverables={deliverables} />
      </section>
    </div>
  );
}
