export type SourceType = "rss" | "youtube" | "manual" | "webhook";

export interface Source {
  id: number;
  name: string;
  type: SourceType;
  url?: string | null;
  cadence: string;
  instructions?: string | null;
  created_at: string;
}

export interface Plan {
  id: number;
  source_id: number;
  channel: "blog" | "newsletter";
  cadence: string;
  status: "active" | "paused";
  last_run?: string | null;
  next_run?: string | null;
  created_at: string;
  source: Source;
}

export interface Deliverable {
  id: number;
  plan_id: number;
  channel: "blog" | "newsletter";
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  status: "scheduled" | "draft" | "published" | "failed";
  scheduled_for?: string | null;
  published_at?: string | null;
  metadata?: string | null;
  created_at: string;
  plan?: Plan;
}
