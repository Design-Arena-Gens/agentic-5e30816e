import { formatISO } from "date-fns";
import RSSParser from "rss-parser";
import { getDb } from "./db";
import {
  generateFromFeedItem,
  generateFromManualBrief,
} from "./content-generator";
import { computeNextRun } from "./scheduler";
import type { Deliverable, Plan, Source, SourceType } from "./types";

const parser = new RSSParser();

type SourceRow = {
  id: number;
  name: string;
  type: SourceType;
  url?: string | null;
  cadence: string;
  instructions?: string | null;
  created_at: string;
};

type PlanRow = {
  id: number;
  source_id: number;
  channel: "blog" | "newsletter";
  cadence: string;
  status: "active" | "paused";
  last_run: string | null;
  next_run: string | null;
  created_at: string;
  name: string;
  type: SourceType;
  url: string | null;
  source_cadence: string;
  instructions: string | null;
  source_created_at: string;
};

type DeliverableRow = {
  id: number;
  plan_id: number;
  channel: "blog" | "newsletter";
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  status: "scheduled" | "draft" | "published" | "failed";
  scheduled_for: string | null;
  published_at: string | null;
  metadata: string | null;
  created_at: string;
  plan_channel: "blog" | "newsletter";
  plan_cadence: string;
  plan_status: "active" | "paused";
  plan_created_at: string;
  last_run: string | null;
  next_run: string | null;
  source_id: number;
  name: string;
  type: SourceType;
  url: string | null;
  instructions: string | null;
  source_created_at: string;
};

type PlanDetailRow = {
  id: number;
  source_id: number;
  channel: "blog" | "newsletter";
  cadence: string;
  status: "active" | "paused";
  last_run: string | null;
  next_run: string | null;
  created_at: string;
  source_name: string;
  source_type: SourceType;
  source_url: string | null;
  source_instructions: string | null;
  source_cadence: string;
};

const mapSource = (row: SourceRow): Source => ({
  id: row.id,
  name: row.name,
  type: row.type,
  url: row.url ?? null,
  cadence: row.cadence,
  instructions: row.instructions ?? null,
  created_at: row.created_at,
});

const mapDeliverable = (row: DeliverableRow): Deliverable => ({
  id: row.id,
  plan_id: row.plan_id,
  channel: row.channel,
  title: row.title,
  slug: row.slug,
  summary: row.summary,
  body: row.body,
  status: row.status,
  scheduled_for: row.scheduled_for,
  published_at: row.published_at,
  metadata: row.metadata,
  created_at: row.created_at,
});

export const getSources = (): Source[] => {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM sources ORDER BY created_at DESC")
    .all() as SourceRow[];
  return rows.map(mapSource);
};

export const createSource = ({
  name,
  type,
  url,
  cadence,
  instructions,
}: {
  name: string;
  type: Source["type"];
  url?: string;
  cadence: string;
  instructions?: string;
}) => {
  const db = getDb();
  const stmt = db.prepare(
    `
    INSERT INTO sources (name, type, url, cadence, instructions)
    VALUES (@name, @type, @url, @cadence, @instructions)
  `,
  );
  const result = stmt.run({ name, type, url, cadence, instructions });
  return result.lastInsertRowid as number;
};

export const deleteSource = (id: number) => {
  const db = getDb();
  db.prepare("DELETE FROM sources WHERE id = ?").run(id);
};

export const getPlans = (): Plan[] => {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT p.*, s.id as source_id, s.name, s.type, s.url, s.cadence as source_cadence,
             s.instructions, s.created_at AS source_created_at
      FROM plans p
      JOIN sources s ON s.id = p.source_id
      ORDER BY p.created_at DESC
    `,
    )
    .all() as PlanRow[];

  return rows.map((row) => ({
    id: row.id,
    source_id: row.source_id,
    channel: row.channel,
    cadence: row.cadence,
    status: row.status,
    last_run: row.last_run,
    next_run: row.next_run,
    created_at: row.created_at,
    source: {
      id: row.source_id,
      name: row.name,
      type: row.type,
      url: row.url,
      cadence: row.source_cadence,
      instructions: row.instructions,
      created_at: row.source_created_at,
    },
  }));
};

export const createPlan = ({
  sourceId,
  channel,
  cadence,
}: {
  sourceId: number;
  channel: "blog" | "newsletter";
  cadence: string;
}) => {
  const db = getDb();
  const nextRun = computeNextRun(cadence);
  const stmt = db.prepare(
    `
    INSERT INTO plans (source_id, channel, cadence, next_run)
    VALUES (@sourceId, @channel, @cadence, @nextRun)
  `,
  );
  const result = stmt.run({
    sourceId,
    channel,
    cadence,
    nextRun,
  });
  return result.lastInsertRowid as number;
};

export const pausePlan = (planId: number) => {
  const db = getDb();
  db.prepare(`UPDATE plans SET status = 'paused' WHERE id = ?`).run(planId);
};

export const resumePlan = (planId: number) => {
  const db = getDb();
  const plan = db
    .prepare("SELECT cadence FROM plans WHERE id = ?")
    .get(planId) as { cadence: string } | undefined;
  const nextRun = computeNextRun(plan?.cadence ?? "1 day");
  db.prepare(
    `UPDATE plans SET status = 'active', next_run = @nextRun WHERE id = @planId`,
  ).run({ planId, nextRun });
};

export const getDeliverables = (channel?: "blog" | "newsletter") => {
  const db = getDb();
  const rows = channel
    ? db
        .prepare(
          `
          SELECT d.*, p.channel as plan_channel, p.cadence as plan_cadence,
                 p.last_run, p.next_run, p.status as plan_status,
                 p.created_at as plan_created_at,
                 s.id as source_id, s.name, s.type, s.url, s.instructions,
                 s.created_at as source_created_at
          FROM deliverables d
          JOIN plans p ON p.id = d.plan_id
          JOIN sources s ON s.id = p.source_id
          WHERE d.channel = @channel
          ORDER BY d.created_at DESC
        `,
        )
        .all({ channel })
    : db
        .prepare(
          `
          SELECT d.*, p.channel as plan_channel, p.cadence as plan_cadence,
                 p.last_run, p.next_run, p.status as plan_status,
                 p.created_at as plan_created_at,
                 s.id as source_id, s.name, s.type, s.url, s.instructions,
                 s.created_at as source_created_at
          FROM deliverables d
          JOIN plans p ON p.id = d.plan_id
          JOIN sources s ON s.id = p.source_id
          ORDER BY d.created_at DESC
        `,
        )
        .all();

  return (rows as DeliverableRow[]).map((row) => ({
    ...mapDeliverable(row),
    plan: {
      id: row.plan_id,
      source_id: row.source_id,
      channel: row.plan_channel,
      cadence: row.plan_cadence,
      status: row.plan_status,
      last_run: row.last_run,
      next_run: row.next_run,
      created_at: row.plan_created_at,
      source: {
        id: row.source_id,
        name: row.name,
        type: row.type,
        url: row.url,
        cadence: row.plan_cadence,
        instructions: row.instructions,
        created_at: row.source_created_at,
      },
    },
  }));
};

export const publishDueDeliverables = () => {
  const db = getDb();
  const now = formatISO(new Date());
  const due = db
    .prepare(
      `
      SELECT * FROM deliverables
      WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= @now
    `,
    )
    .all({ now }) as { id: number }[];

  const update = db.prepare(
    `
    UPDATE deliverables
    SET status = 'published', published_at = @now
    WHERE id = @id
  `,
  );

  const transaction = db.transaction((records: { id: number }[]) => {
    records.forEach((record) => {
      update.run({ id: record.id, now });
    });
  });

  transaction(due);
  return due.length;
};

const createDeliverableRecord = ({
  planId,
  channel,
  title,
  slug,
  summary,
  body,
  scheduledFor,
}: {
  planId: number;
  channel: "blog" | "newsletter";
  title: string;
  slug: string;
  summary: string;
  body: string;
  scheduledFor: string;
}) => {
  const db = getDb();
  const stmt = db.prepare(
    `
    INSERT INTO deliverables
      (plan_id, channel, title, slug, summary, body, status, scheduled_for)
    VALUES
      (@planId, @channel, @title, @slug, @summary, @body, 'scheduled', @scheduledFor)
  `,
  );
  const result = stmt.run({
    planId,
    channel,
    title,
    slug,
    summary,
    body,
    scheduledFor,
  });
  return result.lastInsertRowid as number;
};

const recordPlanRun = (planId: number, cadence: string) => {
  const db = getDb();
  const now = formatISO(new Date());
  const nextRun = computeNextRun(cadence);
  db.prepare(
    `
    UPDATE plans
    SET last_run = @now, next_run = @nextRun
    WHERE id = @planId
  `,
  ).run({ now, nextRun, planId });
};

export const runPlanAutomation = async (planId: number) => {
  const db = getDb();
  const plan = db
    .prepare(
      `
      SELECT p.*, s.name as source_name, s.type as source_type, s.url as source_url,
             s.instructions as source_instructions, s.cadence as source_cadence
      FROM plans p
      JOIN sources s ON s.id = p.source_id
      WHERE p.id = ?
    `,
    )
    .get(planId) as PlanDetailRow | undefined;

  if (!plan) {
    throw new Error("Plan not found");
  }

  type GeneratedSnippet = {
    title: string;
    slug: string;
    summary: string;
    body: string;
  };

  let generated: GeneratedSnippet[] = [];

  if (
    (plan.source_type === "rss" || plan.source_type === "youtube") &&
    plan.source_url
  ) {
    try {
      const feed = await parser.parseURL(plan.source_url);
      const item = feed.items?.[0];
      if (item) {
        generated = [generateFromFeedItem(item, plan.channel)];
      }
    } catch (error) {
      generated = [
        {
          title: "Feed fetch failed",
          slug: `feed-error-${Date.now()}`,
          summary:
            "The agent could not reach the RSS feed. Check the URL and availability.",
          body:
            `## Feed Error\nThe configured RSS feed at ${plan.source_url} could not be parsed.\n\n**Error:** ${(error as Error).message}`,
        },
      ];
    }
  } else if (plan.source_type === "manual") {
    generated = [
      generateFromManualBrief(
        plan.source_instructions ??
          "No instructions provided. The agent is using the default template.",
        plan.channel,
      ),
    ];
  } else if (plan.source_type === "webhook") {
    generated = [
      {
        title: "Awaiting webhook payload",
        slug: `webhook-awaiting-${Date.now()}`,
        summary:
          "The webhook-driven plan is queued. Trigger the webhook endpoint with fresh content.",
        body:
          "## Webhook pending\nNo webhook payload has been received yet. Connect your automation tool to POST new data to `/api/webhooks/ingest`.",
      },
    ];
  } else {
    generated = [
      {
        title: `Unsupported source: ${plan.source_type}`,
        slug: `unsupported-${Date.now()}`,
        summary: "The agent needs a manual brief or RSS feed to operate.",
        body:
          "## Missing data\nUpdate the source to RSS or Manual to let the agent run autonomously.",
      },
    ];
  }

  const scheduledFor = computeNextRun(plan.cadence);
  const ids = generated.map((item) =>
    createDeliverableRecord({
      planId: plan.id,
      channel: plan.channel,
      title: item.title,
      slug: item.slug,
      summary: item.summary,
      body: item.body,
      scheduledFor,
    }),
  );

  recordPlanRun(plan.id, plan.cadence);

  return ids;
};

export const getDeliverableBySlug = (slug: string, channel: "blog" | "newsletter") => {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT d.*, p.channel AS plan_channel, p.cadence AS plan_cadence,
             p.status AS plan_status, s.name, s.type
      FROM deliverables d
      JOIN plans p ON p.id = d.plan_id
      JOIN sources s ON s.id = p.source_id
      WHERE d.slug = @slug AND d.channel = @channel
    `,
    )
    .get({ slug, channel }) as DeliverableRow | undefined;
  return row ? mapDeliverable(row) : null;
};
