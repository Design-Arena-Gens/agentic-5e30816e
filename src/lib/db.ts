import DatabaseConstructor from "better-sqlite3";
import { formatISO, subDays } from "date-fns";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

type DbInstance = DatabaseConstructor.Database;

declare global {
  var __AGENT_DB__: DbInstance | undefined;
}

const ensureDirectory = (target: string) => {
  if (fs.existsSync(target)) return;
  fs.mkdirSync(target, { recursive: true });
};

const resolveDbPath = () => {
  const primaryDir = path.join(process.cwd(), "data");
  try {
    ensureDirectory(primaryDir);
    const primaryPath = path.join(primaryDir, "agent.sqlite");
    const testHandle = fs.openSync(primaryPath, "a");
    fs.closeSync(testHandle);
    return primaryPath;
  } catch {
    const fallbackDir = path.join(os.tmpdir(), "agentic-content");
    ensureDirectory(fallbackDir);
    return path.join(fallbackDir, "agent.sqlite");
  }
};

const initializeDb = () => {
  const dbPath = resolveDbPath();
  const db = new DatabaseConstructor(dbPath);

  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      url TEXT,
      cadence TEXT NOT NULL,
      instructions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER NOT NULL,
      channel TEXT NOT NULL,
      cadence TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      last_run DATETIME,
      next_run DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deliverables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_id INTEGER NOT NULL,
      channel TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      summary TEXT,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'scheduled',
      scheduled_for DATETIME,
      published_at DATETIME,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
    );
  `);

  seedDatabase(db);

  return db;
};

function seedDatabase(db: DbInstance) {
  const sourceCount = db
    .prepare("SELECT COUNT(*) AS count FROM sources")
    .get() as { count: number };

  if (sourceCount.count > 0) {
    return;
  }

  const now = new Date();
  const publishedAt = formatISO(subDays(now, 2));
  const scheduledFor = formatISO(subDays(now, 1));

  const source = db
    .prepare(
      `
      INSERT INTO sources (name, type, cadence, instructions)
      VALUES (@name, @type, @cadence, @instructions)
    `,
    )
    .run({
      name: "Sample industry feed",
      type: "manual",
      cadence: "Every week",
      instructions:
        "Summarize key shifts in our market and end with action items for leadership.",
    });

  const plan = db
    .prepare(
      `
      INSERT INTO plans (source_id, channel, cadence, status, last_run, next_run)
      VALUES (@sourceId, @channel, @cadence, 'active', @lastRun, @nextRun)
    `,
    )
    .run({
      sourceId: source.lastInsertRowid,
      channel: "blog",
      cadence: "Every week",
      lastRun: publishedAt,
      nextRun: formatISO(now),
    });

  db.prepare(
    `
    INSERT INTO deliverables (plan_id, channel, title, slug, summary, body, status, scheduled_for, published_at)
    VALUES
    (@planId, 'blog', @title, @slug, @summary, @body, 'published', @scheduledFor, @publishedAt)
  `,
  ).run({
    planId: plan.lastInsertRowid,
    title: "Agentic weekly signal report",
    slug: "agentic-weekly-signal-report",
    summary:
      "A sample drop that demonstrates how the agent frames insights into a narrative you can ship immediately.",
    body: `## What happened
The autonomous content agent scanned the latest industry chatter and surfaced three trends worth noting for the GTM team.

## Key takeaways
- Marketplaces are leaning into curated drops to combat noise.
- Operators are asking for faster publishing cadences from marketing.
- AI copilots are moving from novelty to workflow-critical.

## Next moves
1. Pitch a behind-the-scenes blog with product revealing how we ship weekly.
2. Line up a customer spotlight inspired by the curated drops trend.
3. Feed this digest into the newsletter so subscribers see momentum.`,
    scheduledFor,
    publishedAt,
  });
};

export const getDb = () => {
  if (!global.__AGENT_DB__) {
    global.__AGENT_DB__ = initializeDb();
  }
  return global.__AGENT_DB__;
};
