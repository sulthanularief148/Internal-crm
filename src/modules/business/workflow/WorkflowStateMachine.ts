import { getPool } from '@/lib/db';
import { CommercialRuleEngine } from '../engine/CommercialRuleEngine';

export class WorkflowStateMachine {
    
    /**
     * Stage 1: Intelligence to Opportunity
     * Automatically evaluates company intelligence and creates an opportunity if rules match.
     */
    static async processIntelligenceToOpportunity(tenantId: number, companyId: number, intelligenceData: any) {
        const pool = getPool();
        if (!pool) return;

        // Run through rule engine
        const recommendations = await CommercialRuleEngine.evaluateContext(tenantId, {
            websiteScore: intelligenceData.websiteScore,
            industry: intelligenceData.industry,
            existingSoftware: intelligenceData.technologies,
            companySize: intelligenceData.companySize
        });

        if (recommendations.length > 0) {
            // Create Opportunity
            const query = `
                INSERT INTO opportunities (tenant_id, company_research_id, name, stage, value, confidence, created_at, updated_at) 
                VALUES (?, ?, ?, 'Discovered', ?, 50, ?, ?)
            `;
            const now = new Date().toISOString();
            
            try {
                // Approximate value based on recommendations (stub logic)
                const estimatedValue = recommendations.length * 5000;
                await pool.execute(query, [tenantId, companyId, `${intelligenceData.companyName || 'New'} Opportunity`, estimatedValue, now, now]);
                
                await this.logTimelineEvent(tenantId, companyId, 'OpportunityCreated', `Opportunity auto-generated via intelligence rules. Value: $${estimatedValue}`, 'System');
            } catch (e) {
                console.error("Failed to transition Intelligence -> Opportunity", e);
            }
        }
    }

    /**
     * Stage 2: Qualification to Meeting
     * When a lead/opportunity is qualified, it gets routed to the Sales Queue and a Meeting record is scaffolded.
     */
    static async qualifyAndScheduleMeeting(tenantId: number, customerId: number, qualificationData: any) {
        const pool = getPool();
        if (!pool) return;

        try {
            const now = new Date().toISOString();
            
            // 1. Scaffold the Meeting Asset
            const meetingQuery = `
                INSERT INTO commercial_meetings (
                    tenant_id, customer_id, meeting_date, duration_minutes, pain_points, budget, timeline, created_at
                ) VALUES (?, ?, ?, 30, ?, ?, ?, ?)
            `;
            
            // Default meeting scheduled for 2 days from now
            const meetingDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
            
            await pool.execute(meetingQuery, [
                tenantId,
                customerId,
                meetingDate,
                qualificationData.painPoints || null,
                qualificationData.budget || null,
                qualificationData.timeline || null,
                now
            ]);

            // 2. Log to unified timeline
            await this.logTimelineEvent(tenantId, customerId, 'LeadQualified', 'Lead successfully qualified and added to Sales Queue.', 'Sales Rep');
            await this.logTimelineEvent(tenantId, customerId, 'MeetingScheduled', `Discovery Call scheduled for ${meetingDate}.`, 'System');

        } catch (e) {
            console.error("Failed to transition Qualification -> Meeting", e);
        }
    }

    /**
     * Stage 3: Quotation Approved -> SOW Draft
     * Automatically scaffolds an SOW Draft when a quotation is approved.
     */
    static async handleQuotationApproved(tenantId: number, companyResearchId: number, quotationId: number) {
        const pool = getPool();
        if (!pool) return;

        try {
            // Create SOW Draft
            const now = new Date().toISOString();
            const docNum = `WF-SW-${companyResearchId}-${Date.now().toString().slice(-4)}`;
            
            const sowContent = {
                executive_summary: "Statement of Work automatically drafted from approved Quotation.",
                project_scope: "Scope inherited from Quotation.",
                deliverables: "Deliverables inherited from Quotation.",
                timeline: "Timeline aligned with Quotation milestones."
            };

            const query = `
                INSERT INTO statements_of_work (
                    company_research_id, quotation_id, sow_number, version, status,
                    prepared_by, prepared_date, created_at, updated_at
                ) VALUES (?, ?, ?, 1, 'Draft', 'System', ?, ?, ?)
            `;

            const timestamp = now.split('T')[0];
            const [result]: any = await pool.execute(query, [
                companyResearchId, quotationId, docNum, timestamp, now, now
            ]);
            const sowId = result.insertId;

            // Pre-load standard sections
            const template = [
              { section_title: '1. Project Overview', content_text: 'Automatically inherited from approved quotation.', sort_order: 1 },
              { section_title: '2. Scope of Work', content_text: 'Scope inherited from quotation items.', sort_order: 2 }
            ];

            for (const sec of template) {
                await pool.execute(
                    'INSERT INTO sow_sections (sow_id, section_title, content_text, sort_order) VALUES (?, ?, ?, ?)',
                    [sowId, sec.section_title, sec.content_text, sec.sort_order]
                );
            }

            // Log to timeline (if companyResearchId acts as customerId for timeline context)
            await this.logTimelineEvent(tenantId, companyResearchId, 'SOWDrafted', `SOW ${docNum} auto-generated after Quotation approval.`, 'System');
        } catch (e) {
            console.error("Failed to transition Quotation Approved -> SOW", e);
        }
    }

    /**
     * Stage 4: SOW Approved -> Contract Draft
     * Automatically scaffolds a Contract Draft when an SOW is signed/approved.
     */
    static async handleSowApproved(tenantId: number, companyResearchId: number, sowId: number) {
        const pool = getPool();
        if (!pool) return;

        try {
            const now = new Date().toISOString();
            const contractNum = `WF-CT-${companyResearchId}-${Date.now().toString().slice(-4)}`;
            
            const query = `
                INSERT INTO contracts (
                    company_research_id, sow_id, quotation_id, proposal_id, contract_type,
                    contract_number, version, status, prepared_by, prepared_date, created_at, updated_at
                ) VALUES (?, ?, NULL, NULL, 'Master Service Agreement', ?, 1, 'Draft', 'System', ?, ?, ?)
            `;

            const timestamp = now.split('T')[0];
            const [result]: any = await pool.execute(query, [
                companyResearchId, sowId, contractNum, timestamp, now, now
            ]);
            const contractId = result.insertId;

            // Inherit standard sections and merge SOW data
            const template = [
              { section_title: '1. Agreement Overview', content_text: 'Inherited from Statement of Work.', sort_order: 1 },
              { section_title: '2. Payment Terms', content_text: 'Terms based on accepted Quotation.', sort_order: 2 },
              { section_title: '3. Deliverables', content_text: 'Deliverables matched to SOW Scope.', sort_order: 3 }
            ];

            for (const sec of template) {
                await pool.execute(
                    'INSERT INTO contract_sections (contract_id, section_title, content_text, sort_order) VALUES (?, ?, ?, ?)',
                    [contractId, sec.section_title, sec.content_text, sec.sort_order]
                );
            }

            await this.logTimelineEvent(tenantId, companyResearchId, 'ContractDrafted', `Contract ${contractNum} auto-generated after SOW approval.`, 'System');
        } catch (e) {
            console.error("Failed to transition SOW Approved -> Contract", e);
        }
    }

    /**
     * Unified Timeline Logger
     */
    static async logTimelineEvent(tenantId: number, customerId: number, eventType: string, description: string, actor: string) {
        const pool = getPool();
        if (!pool) return;

        try {
            const query = `
                INSERT INTO commercial_timeline (tenant_id, customer_id, event_type, description, actor, timestamp)
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            await pool.execute(query, [tenantId, customerId, eventType, description, actor, new Date().toISOString()]);
        } catch (e) {
            console.error("Failed to log timeline event", e);
        }
    }
}
