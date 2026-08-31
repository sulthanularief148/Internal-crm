export type PlanLevel = 'Trial' | 'Starter' | 'Pro' | 'Enterprise';

export interface PlanLimits {
  leads_per_month: number;
  team_members: number;
  custom_domain: boolean;
  priority_support: boolean;
  api_access: boolean;
}

export const PLAN_LIMITS: Record<PlanLevel, PlanLimits> = {
  Trial: {
    leads_per_month: 100,
    team_members: 1,
    custom_domain: false,
    priority_support: false,
    api_access: false,
  },
  Starter: {
    leads_per_month: 1000,
    team_members: 3,
    custom_domain: false,
    priority_support: false,
    api_access: false,
  },
  Pro: {
    leads_per_month: 10000,
    team_members: -1, // -1 means unlimited
    custom_domain: true,
    priority_support: true,
    api_access: true,
  },
  Enterprise: {
    leads_per_month: -1,
    team_members: -1,
    custom_domain: true,
    priority_support: true,
    api_access: true,
  },
};

export function getFeatureFlag(plan: PlanLevel, feature: keyof PlanLimits) {
  return PLAN_LIMITS[plan]?.[feature];
}

export async function checkUsageLimit(currentUsage: number, plan: PlanLevel, feature: 'leads_per_month' | 'team_members') {
  const limit = PLAN_LIMITS[plan]?.[feature];
  if (limit === -1) return true; // unlimited
  return currentUsage < limit;
}
