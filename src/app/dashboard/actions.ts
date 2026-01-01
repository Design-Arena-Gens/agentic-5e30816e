"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createPlan,
  createSource,
  deleteSource,
  pausePlan,
  publishDueDeliverables,
  resumePlan,
  runPlanAutomation,
} from "@/lib/repository";

const createSourceSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["rss", "manual", "youtube", "webhook"]),
  url: z.string().url().optional(),
  cadence: z.string().min(2),
  instructions: z.string().optional(),
});

export const createSourceAction = async (formData: FormData) => {
  const parsed = createSourceSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    url: formData.get("url") || undefined,
    cadence: formData.get("cadence"),
    instructions: formData.get("instructions") || undefined,
  });

  if (!parsed.success) {
    throw new Error("Invalid source payload");
  }

  const payload = parsed.data;

  if ((payload.type === "rss" || payload.type === "youtube") && !payload.url) {
    throw new Error("URL required for this source type");
  }

  createSource({
    name: payload.name,
    type: payload.type,
    url: payload.url,
    cadence: payload.cadence,
    instructions: payload.instructions,
  });

  revalidatePath("/dashboard");
};

const createPlanSchema = z.object({
  sourceId: z
    .string()
    .transform((value) => Number(value))
    .refine((value) => !Number.isNaN(value)),
  channel: z.enum(["blog", "newsletter"]),
  cadence: z.string().min(2),
});

export const createPlanAction = async (formData: FormData) => {
  const parsed = createPlanSchema.safeParse({
    sourceId: formData.get("sourceId"),
    channel: formData.get("channel"),
    cadence: formData.get("cadence"),
  });
  if (!parsed.success) {
    throw new Error("Invalid plan payload");
  }

  createPlan(parsed.data);
  revalidatePath("/dashboard");
};

export const deleteSourceAction = async (formData: FormData) => {
  const id = Number(formData.get("id"));
  if (Number.isNaN(id)) {
    throw new Error("Invalid source id");
  }
  deleteSource(id);
  revalidatePath("/dashboard");
};

export const pausePlanAction = async (formData: FormData) => {
  const id = Number(formData.get("id"));
  if (Number.isNaN(id)) {
    throw new Error("Invalid plan id");
  }
  pausePlan(id);
  revalidatePath("/dashboard");
};

export const resumePlanAction = async (formData: FormData) => {
  const id = Number(formData.get("id"));
  if (Number.isNaN(id)) {
    throw new Error("Invalid plan id");
  }
  resumePlan(id);
  revalidatePath("/dashboard");
};

export const runPlanAction = async (formData: FormData) => {
  const id = Number(formData.get("id"));
  if (Number.isNaN(id)) {
    throw new Error("Invalid plan id");
  }
  await runPlanAutomation(id);
  revalidatePath("/dashboard");
};

export const publishDueAction = async () => {
  publishDueDeliverables();
  revalidatePath("/dashboard");
  revalidatePath("/blog");
  revalidatePath("/newsletter");
};
