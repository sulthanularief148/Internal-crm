import { getPool } from '@/lib/db';

export class FinanceAutomation {
  static async generateDashboardKPIs() {
    const startTime = Date.now();
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    try {
      // 1. Calculate Revenue (Invoices Paid)
      const [revRows]: any = await pool.query(`SELECT SUM(paid_amount) as total FROM finance_invoices WHERE status != 'Cancelled'`);
      const totalRevenue = parseFloat(revRows[0].total || 0);

      // 2. Outstanding Invoices
      const [outRows]: any = await pool.query(`SELECT SUM(balance) as total FROM finance_invoices WHERE status != 'Cancelled'`);
      const outstandingRevenue = parseFloat(outRows[0].total || 0);

      // 3. Total Expenses
      const [expRows]: any = await pool.query(`SELECT SUM(amount) as total FROM finance_expenses WHERE payment_status != 'Cancelled'`);
      const totalExpenses = parseFloat(expRows[0].total || 0);

      const netProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0.0';

      const data = {
        totalRevenue,
        outstandingRevenue,
        totalExpenses,
        netProfit,
        profitMargin,
        generatedAt: new Date().toISOString()
      };

      await this.saveReport('DASHBOARD_KPI', 'ALL', data);
      await this.logAutomation('DASHBOARD_KPI', 'SUCCESS', 1, null, Date.now() - startTime);

      return data;
    } catch (error: any) {
      await this.logAutomation('DASHBOARD_KPI', 'FAILED', 0, error.message, Date.now() - startTime);
      throw error;
    }
  }

  static async generateRevenueTrend() {
    const startTime = Date.now();
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    try {
      // Group revenue by month based on payment transactions
      const [rows]: any = await pool.query(`
        SELECT SUBSTRING(payment_date, 1, 7) as month, SUM(amount) as total
        FROM finance_payment_transactions
        WHERE status = 'Completed'
        GROUP BY month
        ORDER BY month ASC
      `);
      
      const data = rows.map((r: any) => ({ month: r.month, revenue: parseFloat(r.total) }));
      await this.saveReport('REVENUE_TREND', 'ALL', data);
      await this.logAutomation('REVENUE_TREND', 'SUCCESS', data.length, null, Date.now() - startTime);
      return data;
    } catch (error: any) {
      await this.logAutomation('REVENUE_TREND', 'FAILED', 0, error.message, Date.now() - startTime);
      throw error;
    }
  }

  static async generateCashFlow() {
    const startTime = Date.now();
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    try {
      // Inflow
      const [inflow]: any = await pool.query(`
        SELECT SUBSTRING(payment_date, 1, 7) as month, SUM(amount) as total
        FROM finance_payment_transactions
        WHERE status = 'Completed'
        GROUP BY month
      `);

      // Outflow
      const [outflow]: any = await pool.query(`
        SELECT SUBSTRING(expense_date, 1, 7) as month, SUM(amount) as total
        FROM finance_expenses
        WHERE payment_status = 'Paid'
        GROUP BY month
      `);

      // Merge
      const months = Array.from(new Set([...inflow.map((r: any) => r.month), ...outflow.map((r: any) => r.month)])).sort();
      
      const data = months.map(m => {
        const inAmt = inflow.find((r: any) => r.month === m)?.total || 0;
        const outAmt = outflow.find((r: any) => r.month === m)?.total || 0;
        return {
          month: m as string,
          inflow: parseFloat(inAmt),
          outflow: parseFloat(outAmt),
          net: parseFloat(inAmt) - parseFloat(outAmt)
        };
      });

      await this.saveReport('CASH_FLOW', 'ALL', data);
      await this.logAutomation('CASH_FLOW', 'SUCCESS', data.length, null, Date.now() - startTime);
      return data;
    } catch (error: any) {
      await this.logAutomation('CASH_FLOW', 'FAILED', 0, error.message, Date.now() - startTime);
      throw error;
    }
  }

  static async generateProjectProfitability() {
    const startTime = Date.now();
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    try {
      // Get all projects with revenue
      const [invoices]: any = await pool.query(`
        SELECT project_id, SUM(grand_total) as contract_value, SUM(paid_amount) as revenue, SUM(balance) as outstanding
        FROM finance_invoices
        WHERE project_id IS NOT NULL AND status != 'Cancelled'
        GROUP BY project_id
      `);

      // Get all projects with expenses
      const [expenses]: any = await pool.query(`
        SELECT project_id, SUM(amount) as total_expense
        FROM finance_expenses
        WHERE project_id IS NOT NULL AND payment_status != 'Cancelled'
        GROUP BY project_id
      `);

      const projects = Array.from(new Set([...invoices.map((r: any) => r.project_id), ...expenses.map((r: any) => r.project_id)]));

      const data = projects.map(pId => {
        const inv = invoices.find((r: any) => r.project_id === pId) || { contract_value: 0, revenue: 0, outstanding: 0 };
        const exp = expenses.find((r: any) => r.project_id === pId) || { total_expense: 0 };
        const contract_value = parseFloat(inv.contract_value);
        const revenue = parseFloat(inv.revenue);
        const outstanding = parseFloat(inv.outstanding);
        const total_expense = parseFloat(exp.total_expense);
        
        const profit = revenue - total_expense;
        const profit_margin = revenue > 0 ? (profit / revenue) * 100 : 0;

        let health = 'Good';
        if (profit_margin < 20 && profit_margin >= 0) health = 'Warning';
        if (profit_margin < 0) health = 'Danger';

        return {
          project_id: pId,
          contract_value,
          revenue,
          outstanding,
          total_expense,
          profit,
          profit_margin,
          health
        };
      }).sort((a, b) => b.profit - a.profit);

      await this.saveReport('PROJECT_PROFIT', 'ALL', data);
      await this.logAutomation('PROJECT_PROFIT', 'SUCCESS', data.length, null, Date.now() - startTime);
      return data;
    } catch (error: any) {
      await this.logAutomation('PROJECT_PROFIT', 'FAILED', 0, error.message, Date.now() - startTime);
      throw error;
    }
  }

  private static async saveReport(reportType: string, period: string, data: any) {
    const pool = getPool();
    if (!pool) return;
    const jsonStr = JSON.stringify(data);
    const ts = new Date().toISOString();

    const [existing]: any = await pool.query(`SELECT id FROM finance_reports WHERE report_type = ? AND period = ?`, [reportType, period]);
    if (existing.length > 0) {
      await pool.query(`UPDATE finance_reports SET data_json = ?, generated_at = ? WHERE id = ?`, [jsonStr, ts, existing[0].id]);
    } else {
      await pool.query(`INSERT INTO finance_reports (report_type, period, data_json, generated_at) VALUES (?, ?, ?, ?)`, [reportType, period, jsonStr, ts]);
    }
  }

  private static async logAutomation(jobName: string, status: string, recordsProcessed: number, errorMessage: string | null, executionTimeMs: number) {
    const pool = getPool();
    if (!pool) return;
    await pool.query(`
      INSERT INTO finance_automation_logs (job_name, status, records_processed, error_message, execution_time_ms, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [jobName, status, recordsProcessed, errorMessage, executionTimeMs, new Date().toISOString()]);
  }
}
