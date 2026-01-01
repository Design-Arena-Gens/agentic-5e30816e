import { format } from "date-fns";
import slugify from "slugify";

interface FeedItem {
  title?: string;
  link?: string;
  isoDate?: string;
  pubDate?: string;
  summary?: string;
  contentSnippet?: string;
  content?: string;
}

interface GeneratedContent {
  title: string;
  slug: string;
  summary: string;
  body: string;
}

const sanitizeText = (value?: string | null) => {
  if (!value) return "";
  return value.replace(/\s+/g, " ").trim();
};

const pickExcerpt = (item: FeedItem) => {
  return (
    sanitizeText(item.summary) ||
    sanitizeText(item.contentSnippet) ||
    sanitizeText(item.content) ||
    "No summary available."
  );
};

export const generateFromFeedItem = (
  item: FeedItem,
  channel: "blog" | "newsletter",
) => {
  const title = sanitizeText(item.title) || "Untitled Insight";
  const slug = slugify(title, { lower: true, strict: true }) || `post-${Date.now()}`;
  const summary = pickExcerpt(item);
  const publishedDate = item.isoDate ?? item.pubDate;
  const formattedDate = publishedDate
    ? format(new Date(publishedDate), "MMMM d, yyyy")
    : format(new Date(), "MMMM d, yyyy");

  const intro =
    channel === "blog"
      ? `In today's update (${formattedDate}), we parse the most actionable insights from the latest source drop.`
      : `In this week's newsletter (${formattedDate}), we're curating the standout takeaways so your audience doesn't miss a beat.`;

  const body = `
${intro}

## Key Insight
${summary}

## Why it matters
- Highlights the signal within the noise so the team can act fast
- Connects the dots with related trends we're already tracking
- Surfaces a clear next step to drive the narrative forward

## Suggested next move
1. Share this update internally with a short Loom or Slack post
2. Tailor a snippet for social to tease the full story
3. Track performance and feed learnings back into the agent

${item.link ? `Read the source for deeper context: ${item.link}` : ""}
`.trim();

  const output: GeneratedContent = {
    title,
    slug,
    summary,
    body,
  };

  return output;
};

export const generateFromManualBrief = (
  brief: string,
  channel: "blog" | "newsletter",
) => {
  const sanitizedBrief = sanitizeText(brief);
  const titleBase =
    channel === "blog" ? "Agent Generated Blog" : "Agent Generated Newsletter";
  const firstSentence = sanitizedBrief.split(".")[0] ?? sanitizedBrief;
  const title = firstSentence.length > 12 ? firstSentence : `${titleBase} Update`;
  const slug =
    slugify(title, { lower: true, strict: true }) || `manual-${Date.now()}`;
  const summary = sanitizedBrief.slice(0, 280);

  const body = `
${channel === "blog" ? "## Executive Summary" : "## Opening Signal"}
${summary}

## Narrative
- ${sanitizedBrief}

## Call-to-action
- Share feedback so the agent can refine the tone and depth
- Drop in fresh assets or references before the next send
`.trim();

  return {
    title,
    slug,
    summary,
    body,
  } satisfies GeneratedContent;
};
