import { getPool } from '@/lib/db';
import { generateId } from '@/lib/db';

export class CommercialDeliveryService {
    
    /**
     * Triggered when a Contract is signed.
     * Automatically provisions a Delivery Project mapping to the SOW Milestones.
     */
    static async handleContractSigned(tenantId: number, contractId: number, signedBy: string) {
        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        // 1. Fetch Contract & linked SOW
        const [[contract]] = await pool.execute('SELECT * FROM contracts WHERE id = ? AND tenant_id = ?', [contractId, tenantId]) as any;
        if (!contract || !contract.sow_id) throw new Error("Valid Contract and SOW required to provision project.");

        const sowId = contract.sow_id;
        const customerId = contract.company_research_id;

        // 2. Fetch SOW Milestones
        const [sowMilestones] = await pool.execute('SELECT * FROM sow_milestones WHERE sow_id = ? AND tenant_id = ? ORDER BY sort_order ASC', [sowId, tenantId]) as any;

        // 3. Create Project
        const projectName = `Delivery Project: ${contract.contract_number}`;
        const now = new Date().toISOString();

        const projectQuery = `
            INSERT INTO projects (
                tenant_id, contract_id, sow_id, proposal_id, company_research_id, 
                project_name, status, priority, health, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'Planning', 'High', 'Good', ?, ?)
        `;

        const result = await pool.execute(projectQuery, [
            tenantId, contractId, sowId, contract.proposal_id, customerId, projectName, now, now
        ]) as any;

        const projectId = result[0].insertId;

        // 4. Inherit SOW Milestones directly into Project Milestones
        for (const [index, phase] of (sowMilestones as any[]).entries()) {
            await pool.execute(
                `INSERT INTO project_milestones (tenant_id, project_id, phase_name, description, status, progress, sort_order) VALUES (?, ?, ?, ?, 'Pending', 0, ?)`,
                [tenantId, projectId, phase.phase_name, phase.description, index]
            );
        }

        // 5. Log to timeline
        await pool.execute(
            'INSERT INTO commercial_timeline (tenant_id, customer_id, event_type, description, actor, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            [tenantId, customerId, 'ProjectProvisioned', `Project automatically provisioned from Signed Contract ${contract.contract_number}.`, 'System', now]
        );

        return projectId;
    }

    /**
     * Triggered when a Delivery Milestone is marked as complete.
     * Automatically drafts an Invoice in the Finance engine based on fractional milestone billing rules.
     */
    static async handleMilestoneCompleted(tenantId: number, milestoneId: number, completedBy: string) {
        const pool = getPool();
        if (!pool) throw new Error("Database unavailable");

        // 1. Fetch Milestone and associated Project/Contract
        const [[milestone]] = await pool.execute('SELECT * FROM project_milestones WHERE id = ? AND tenant_id = ?', [milestoneId, tenantId]) as any;
        if (!milestone) throw new Error("Milestone not found");

        const [[project]] = await pool.execute('SELECT * FROM projects WHERE id = ? AND tenant_id = ?', [milestone.project_id, tenantId]) as any;
        const [[quotation]] = await pool.execute('SELECT * FROM quotations WHERE id = (SELECT quotation_id FROM contracts WHERE id = ?) AND tenant_id = ?', [project.contract_id, tenantId]) as any;

        if (!quotation) {
            return null; // Some projects might not have financial ties
        }

        const now = new Date().toISOString();
        const invoiceNumber = generateId('INV');

        // 2. Draft fractional invoice (Assuming equal weighting per milestone for now, to be refined by Rule Engine)
        // Find total milestones to divide the quotation grand total
        const [[{ total_milestones }]] = await pool.execute('SELECT COUNT(*) as total_milestones FROM project_milestones WHERE project_id = ?', [project.id]) as any;
        const fractionalAmount = Number(quotation.grand_total) / Math.max(Number(total_milestones), 1);

        const invoiceQuery = `
            INSERT INTO invoices (
                tenant_id, customer_id, project_id, invoice_number, status, 
                amount_due, amount_paid, currency, due_date, created_at, updated_at
            ) VALUES (?, ?, ?, ?, 'Draft', ?, 0, 'USD', ?, ?, ?)
        `;

        const dueDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(); // NET-15 terms

        const result = await pool.execute(invoiceQuery, [
            tenantId, project.company_research_id, project.id, invoiceNumber, fractionalAmount, dueDate, now, now
        ]) as any;

        const invoiceId = result[0].insertId;

        // 3. Log to timeline
        await pool.execute(
            'INSERT INTO commercial_timeline (tenant_id, customer_id, event_type, description, actor, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            [tenantId, project.company_research_id, 'InvoiceDrafted', `Draft Invoice ${invoiceNumber} generated for completed milestone: ${milestone.phase_name}.`, 'System', now]
        );

        return invoiceId;
    }
}
