import { getPool } from '@/lib/db';
import { generateId } from '@/lib/db';

export class CommercialDocumentInheritanceService {
    
    /**
     * Converts a Proposal directly into a Quotation.
     * Inherits proposed services into financial quotation line items.
     */
    static async generateQuotationFromProposal(tenantId: number, proposalId: number, preparedBy: string) {
        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        // 1. Fetch Proposal
        const [[proposal]] = await pool.execute('SELECT * FROM proposals WHERE id = ? AND tenant_id = ?', [proposalId, tenantId]) as any;
        if (!proposal) throw new Error("Proposal not found");

        const proposalContent = JSON.parse(proposal.content_json || '{}');
        const recommendedServices = proposalContent.recommendedSolutions || [];

        // 2. Draft Quotation
        const quotationNumber = generateId('QTN');
        const now = new Date().toISOString();
        const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days valid

        const query = `
            INSERT INTO quotations (
                tenant_id, company_research_id, proposal_id, quotation_number, version, status,
                prepared_by, prepared_date, expiry_date, currency, subtotal, tax_total, discount_total, grand_total, created_at, updated_at
            ) VALUES (?, ?, ?, ?, 1, 'Draft', ?, ?, ?, 'USD', 0, 0, 0, 0, ?, ?)
        `;

        const result = await pool.execute(query, [
            tenantId,
            proposal.company_research_id, // Acts as customer_id
            proposalId,
            quotationNumber,
            preparedBy,
            now,
            expiryDate,
            now,
            now
        ]) as any;

        const quotationId = result[0].insertId;

        // 3. Inherit line items (If the proposal had rule-engine recommendations)
        if (recommendedServices.length > 0) {
            for (const [index, service] of recommendedServices.entries()) {
                await pool.execute(
                    `INSERT INTO quotation_items (tenant_id, quotation_id, service_name, description, quantity, unit, unit_price, total, sort_order) 
                     VALUES (?, ?, ?, ?, 1, 'Fixed', ?, ?, ?)`,
                    [tenantId, quotationId, service.name, service.reasoning, service.estimatedPrice || 0, service.estimatedPrice || 0, index]
                );
            }
        }

        // 4. Log to timeline
        await pool.execute(
            'INSERT INTO commercial_timeline (tenant_id, customer_id, event_type, description, actor, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            [tenantId, proposal.company_research_id, 'QuotationGenerated', `Quotation ${quotationNumber} generated from Proposal ${proposal.proposal_number}.`, 'System', now]
        );

        return quotationId;
    }

    /**
     * Converts a Quotation directly into a Statement of Work (SOW).
     * Inherits quotation line items into SOW deliverables and milestones.
     */
    static async generateSOWFromQuotation(tenantId: number, quotationId: number, preparedBy: string) {
        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        // 1. Fetch Quotation and Items
        const [[quotation]] = await pool.execute('SELECT * FROM quotations WHERE id = ? AND tenant_id = ?', [quotationId, tenantId]) as any;
        const [quotationItems] = await pool.execute('SELECT * FROM quotation_items WHERE quotation_id = ? AND tenant_id = ?', [quotationId, tenantId]) as any;
        
        if (!quotation) throw new Error("Quotation not found");

        const sowNumber = generateId('SOW');
        const now = new Date().toISOString();

        // 2. Scaffold SOW Header
        const query = `
            INSERT INTO statements_of_work (
                tenant_id, company_research_id, proposal_id, quotation_id, sow_number, version, status,
                prepared_by, prepared_date, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, 1, 'Draft', ?, ?, ?, ?)
        `;
        
        const result = await pool.execute(query, [
            tenantId,
            quotation.company_research_id,
            quotation.proposal_id,
            quotationId,
            sowNumber,
            preparedBy,
            now,
            now,
            now
        ]) as any;

        const sowId = result[0].insertId;

        // 3. Inherit Deliverables (Milestones & Sections) from Quotation Items
        for (const [index, item] of (quotationItems as any[]).entries()) {
            // Each line item becomes a Milestone phase in the SOW
            await pool.execute(
                `INSERT INTO sow_milestones (tenant_id, sow_id, phase_name, description, sort_order) VALUES (?, ?, ?, ?, ?)`,
                [tenantId, sowId, `Phase ${index + 1}: ${item.service_name}`, item.description, index]
            );
        }

        // 4. Log to timeline
        await pool.execute(
            'INSERT INTO commercial_timeline (tenant_id, customer_id, event_type, description, actor, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            [tenantId, quotation.company_research_id, 'SOWGenerated', `Statement of Work ${sowNumber} generated from Quotation ${quotation.quotation_number}.`, 'System', now]
        );

        return sowId;
    }
}
