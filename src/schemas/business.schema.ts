import { z } from "zod";

export const businessStageSchema = z.enum([
  "idea",
  "early_stage",
  "growing",
  "established",
]);

export const budgetRangeSchema = z.enum([
  "none",
  "under_500",
  "500_2000",
  "2000_10000",
  "10000_plus",
]);

export const marketingGoalSchema = z.enum([
  "brand_awareness",
  "lead_generation",
  "sales_conversion",
  "customer_retention",
  "community_growth",
]);

export const marketingChannelSchema = z.enum([
  "website_seo",
  "content_marketing",
  "email",
  "social_organic",
  "paid_social",
  "paid_search",
  "events",
  "partnerships",
  "referral",
  "other",
]);

/**
 * Validates user input when creating or editing a Business profile.
 * This is the contract for the "add business" form and any API route
 * that accepts business data.
 */
export const businessCreateSchema = z.object({
  name: z.string().trim().min(2, "Business name is too short").max(120),
  industry: z.string().trim().min(2).max(80),
  website: z
    .string()
    .trim()
    .url("Enter a valid URL, e.g. https://example.com")
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  description: z.string().trim().min(10).max(2000),
  targetAudience: z.string().trim().min(5).max(1000),
  stage: businessStageSchema,
  monthlyMarketingBudget: budgetRangeSchema.nullable().default(null),
  primaryGoals: z.array(marketingGoalSchema).min(1).max(5),
  activeChannels: z.array(marketingChannelSchema).max(marketingChannelSchema.options.length),
});

export type BusinessCreateInput = z.infer<typeof businessCreateSchema>;
