import { getPool } from '@/lib/db';

export interface CommercialRule {
    id: number;
    rule_name: string;
    condition_json: any;
    action_json: any;
    status: string;
}

export interface RuleEvaluationContext {
    websiteScore?: number;
    industry?: string;
    existingSoftware?: string[];
    companySize?: string;
    country?: string;
}

export class CommercialRuleEngine {
    
    /**
     * Loads all active commercial rules from the database.
     */
    static async getActiveRules(tenantId: number): Promise<CommercialRule[]> {
        const pool = getPool();
        if (!pool) return [];
        
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM commercial_rules WHERE tenant_id = ? AND status = "Active"',
                [tenantId]
            );
            return (rows as any[]).map(row => ({
                ...row,
                condition_json: JSON.parse(row.condition_json),
                action_json: JSON.parse(row.action_json)
            }));
        } catch (e) {
            console.error("Failed to load commercial rules:", e);
            return [];
        }
    }

    /**
     * Evaluates a specific context against the rules engine and returns recommended actions.
     */
    static async evaluateContext(tenantId: number, context: RuleEvaluationContext): Promise<any[]> {
        const rules = await this.getActiveRules(tenantId);
        const recommendations: any[] = [];

        for (const rule of rules) {
            if (this.matchesCondition(context, rule.condition_json)) {
                recommendations.push(rule.action_json);
            }
        }

        return recommendations;
    }

    /**
     * Core logic engine to evaluate JSON conditions.
     * Example condition_json: { field: "websiteScore", operator: "<", value: 40 }
     */
    private static matchesCondition(context: any, condition: any): boolean {
        if (!condition || !condition.field || !condition.operator) return false;

        const contextValue = context[condition.field];
        if (contextValue === undefined || contextValue === null) return false;

        switch (condition.operator) {
            case '<':
                return Number(contextValue) < Number(condition.value);
            case '>':
                return Number(contextValue) > Number(condition.value);
            case '==':
                return String(contextValue).toLowerCase() === String(condition.value).toLowerCase();
            case 'includes':
                if (Array.isArray(contextValue)) {
                    return contextValue.some(v => String(v).toLowerCase() === String(condition.value).toLowerCase());
                }
                return String(contextValue).toLowerCase().includes(String(condition.value).toLowerCase());
            case 'excludes':
                if (Array.isArray(contextValue)) {
                    return !contextValue.some(v => String(v).toLowerCase() === String(condition.value).toLowerCase());
                }
                return !String(contextValue).toLowerCase().includes(String(condition.value).toLowerCase());
            default:
                return false;
        }
    }
}
