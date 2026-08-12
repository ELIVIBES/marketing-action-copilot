import type { BaseEntity } from "./common";

/**
 * Firestore collection: `businesses/{businessId}`
 * Owned by exactly one user via `ownerId`.
 */
export interface Business extends BaseEntity {
  name: string;
  industry: string;
  website: string | null;
  description: string;
  targetAudience: string;
  stage: BusinessStage;
  monthlyMarketingBudget: BudgetRange | null;
  primaryGoals: MarketingGoal[];
  activeChannels: MarketingChannel[];
}

export type BusinessStage =
  | "idea"
  | "early_stage"
  | "growing"
  | "established";

export type BudgetRange =
  | "none"
  | "under_500"
  | "500_2000"
  | "2000_10000"
  | "10000_plus";

export type MarketingGoal =
  | "brand_awareness"
  | "lead_generation"
  | "sales_conversion"
  | "customer_retention"
  | "community_growth";

export type MarketingChannel =
  | "website_seo"
  | "content_marketing"
  | "email"
  | "social_organic"
  | "paid_social"
  | "paid_search"
  | "events"
  | "partnerships"
  | "referral"
  | "other";
