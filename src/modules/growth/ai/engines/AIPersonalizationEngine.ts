import { getPool } from '../../../../lib/db';

export class AIPersonalizationEngine {
  constructor() {}

  /**
   * Static entry point called by LeadService after a new inquiry is created.
   * Non-blocking: failures are caught and logged without interrupting the request.
   */
  static async generateIntroEmail(tenantId: number, leadId: number, data: any): Promise<void> {
    const engine = new AIPersonalizationEngine();
    try {
      await engine.draftPersonalizedIntro(leadId, tenantId, 'default_intro');
    } catch (err) {
      console.warn('AIPersonalizationEngine.generateIntroEmail failed (non-blocking):', err);
    }
  }



  /**
   * Generates a personalized intro line by reading the company's website audit score
   * and merging it with a predefined sales prompt.
   */
  public async draftPersonalizedIntro(contactId: number, companyId: number, baseTemplateId: string): Promise<string> {
    const pool = await getPool();
    if (!pool) return this.getFallbackIntro();

    try {
      // 1. Fetch Company Audit Data
      const [audits] = await pool.execute(
        `SELECT score FROM growth_audit_reports WHERE company_id = ? ORDER BY id DESC LIMIT 1`,
        [companyId]
      ) as [any[], any];

      const healthScore = audits.length > 0 ? audits[0].score : 50;
      
      // 2. Fetch Base Prompt
      const [prompts] = await pool.execute(
        `SELECT prompt_text FROM growth_ai_prompts WHERE template_id = ? LIMIT 1`,
        [baseTemplateId]
      ) as [any[], any];

      const systemPrompt = prompts.length > 0 ? prompts[0].prompt_text : "Write a professional B2B intro line.";

      // 3. Mock AI Provider Call (Google Gemini / OpenAI)
      // In production, this awaits the LLM. For Sprint 22 architecture, we use a deterministic mock 
      // based on the health score to guarantee fail-safe speed and no UI blocking.
      const aiResponse = this.generateDeterministicAIResponse(healthScore);

      // 4. Log the generation for human review
      await pool.execute(
        `INSERT INTO growth_ai_logs (contact_id, template_id, generated_text, status, created_at) VALUES (?, ?, ?, ?, NOW())`,
        [contactId, baseTemplateId, aiResponse, 'Generated']
      );

      return aiResponse;
    } catch (err) {
      console.error('AIPersonalizationEngine Error:', err);
      return this.getFallbackIntro();
    }
  }

  private generateDeterministicAIResponse(score: number): string {
    if (score < 40) {
      return "I noticed some critical performance bottlenecks on your website that are likely costing you enterprise leads.";
    } else if (score < 70) {
      return "Your website has a solid foundation, but I found a few SEO technical errors holding back your organic rankings.";
    } else {
      return "Your digital presence is incredibly strong, but I wanted to share a specific optimization that could push your conversion rate even higher.";
    }
  }

  private getFallbackIntro(): string {
    return "I was researching your company and was impressed by your recent growth.";
  }
}
