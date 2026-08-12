import { z } from "zod";

const actionPlanTaskSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().max(1000).nullable().optional().transform((v) => v ?? null),
  order: z.number().int().min(0),
});

/**
 * Validates the AI-generated action plan (title, goal, ordered tasks)
 * produced from an accepted recommendation, before persistence.
 */
export const actionPlanOutputSchema = z.object({
  recommendationId: z.string().min(1),
  title: z.string().trim().min(3).max(140),
  goal: z.string().trim().min(10).max(500),
  tasks: z.array(actionPlanTaskSchema).min(1).max(20),
});

export type ActionPlanOutput = z.infer<typeof actionPlanOutputSchema>;
