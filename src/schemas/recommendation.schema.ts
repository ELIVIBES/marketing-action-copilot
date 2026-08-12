import { z } from "zod";
import { auditFindingCategorySchema } from "./audit.schema";

export const recommendationPrioritySchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const impactLevelSchema = z.enum(["low", "medium", "high"]);
export const effortLevelSchema = z.enum(["low", "medium", "high"]);

const recommendationItemSchema = z.object({
  title: z.string().trim().min(3).max(140),
  rationale: z.string().trim().min(10).max(1000),
  category: auditFindingCategorySchema,
  priority: recommendationPrioritySchema,
  estimatedImpact: impactLevelSchema,
  estimatedEffort: effortLevelSchema,
});

/**
 * Validates the AI-generated set of recommendations produced from a
 * completed audit, before persistence.
 */
export const recommendationOutputSchema = z.object({
  auditId: z.string().min(1),
  recommendations: z.array(recommendationItemSchema).min(1).max(10),
});

export type RecommendationOutput = z.infer<typeof recommendationOutputSchema>;
