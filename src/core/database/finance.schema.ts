import mysql from 'mysql2/promise';

export async function initFinanceSchema(pool: mysql.Pool) {
  try {
    // Currencies
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_currencies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(10) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        symbol VARCHAR(10) NOT NULL,
        exchange_rate DECIMAL(10, 4) DEFAULT 1.0000,
        is_default BOOLEAN DEFAULT false,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Invoices
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_invoices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_number VARCHAR(100) NOT NULL UNIQUE,
        company_id VARCHAR(50) NULL,
        project_id VARCHAR(50) NULL,
        contract_id VARCHAR(50) NULL,
        quotation_id VARCHAR(50) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Draft',
        issue_date VARCHAR(50) NULL,
        due_date VARCHAR(50) NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'USD',
        subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        tax DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        discount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        grand_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        paid_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        version INT NOT NULL DEFAULT 1,
        pdf_path VARCHAR(255) NULL,
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      )
    `);

    // Payments
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NULL,
        payment_reference VARCHAR(100) NOT NULL UNIQUE,
        amount DECIMAL(15, 2) NOT NULL,
        method VARCHAR(50) NOT NULL,
        date VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Completed',
        transaction_id VARCHAR(100) NULL,
        notes TEXT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);



    // Reports (Cache for materialized views/aggregates)
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        report_type VARCHAR(100) NOT NULL,
        period VARCHAR(50) NOT NULL,
        data_json LONGTEXT NOT NULL,
        generated_at VARCHAR(50) NOT NULL
      )
    `);

    // Invoice Items
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_invoice_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NOT NULL,
        description TEXT NOT NULL,
        quantity DECIMAL(10, 2) NOT NULL DEFAULT 1,
        unit VARCHAR(50) DEFAULT 'hrs',
        unit_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        discount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        tax DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
        sort_order INT NOT NULL DEFAULT 0,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Invoice Versions / Audit Trail
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_invoice_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NOT NULL,
        version_number INT NOT NULL,
        snapshot_json LONGTEXT NOT NULL,
        created_by VARCHAR(100) NOT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Invoice Templates
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_invoice_templates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        is_default BOOLEAN DEFAULT false,
        theme_json LONGTEXT NOT NULL,
        header_content TEXT NULL,
        footer_content TEXT NULL,
        bank_details TEXT NULL,
        payment_terms TEXT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Invoice Sequences
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_invoice_sequences (
        id INT AUTO_INCREMENT PRIMARY KEY,
        prefix VARCHAR(20) NOT NULL DEFAULT 'WF-INV-',
        year VARCHAR(4) NOT NULL,
        next_number INT NOT NULL DEFAULT 1,
        last_updated VARCHAR(50) NOT NULL,
        UNIQUE KEY prefix_year (prefix, year)
      )
    `);

    // Payment Transactions
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_payment_transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NULL,
        customer_id VARCHAR(50) NULL,
        project_id VARCHAR(50) NULL,
        amount DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'USD',
        method_id INT NOT NULL,
        payment_date VARCHAR(50) NOT NULL,
        reference_number VARCHAR(100) NOT NULL UNIQUE,
        bank_reference VARCHAR(100) NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Completed',
        notes TEXT NULL,
        attachments LONGTEXT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Payment Allocations (for multi-invoice support)
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_payment_allocations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        payment_id INT NOT NULL,
        invoice_id INT NOT NULL,
        amount_allocated DECIMAL(15, 2) NOT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Payment Receipts
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_payment_receipts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        transaction_id INT NOT NULL,
        receipt_number VARCHAR(100) NOT NULL UNIQUE,
        pdf_path VARCHAR(255) NULL,
        generated_at VARCHAR(50) NOT NULL
      )
    `);

    // Payment Methods
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_payment_methods (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        type VARCHAR(50) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Payment Audit Logs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_payment_audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        transaction_id INT NOT NULL,
        action VARCHAR(100) NOT NULL,
        previous_status VARCHAR(50) NULL,
        new_status VARCHAR(50) NOT NULL,
        performed_by VARCHAR(100) NOT NULL,
        comments TEXT NULL,
        timestamp VARCHAR(50) NOT NULL
      )
    `);

    // Expense Categories
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_expense_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Vendors
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_vendors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vendor_name VARCHAR(255) NOT NULL,
        company VARCHAR(255) NULL,
        contact_name VARCHAR(100) NULL,
        email VARCHAR(100) NULL,
        phone VARCHAR(50) NULL,
        address TEXT NULL,
        tax_number VARCHAR(100) NULL,
        payment_terms VARCHAR(100) NULL,
        notes TEXT NULL,
        created_at VARCHAR(50) NOT NULL
      )
    `);

    // Expenses
    await pool.execute('DROP TABLE IF EXISTS finance_expenses');
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_expenses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        expense_number VARCHAR(100) NOT NULL UNIQUE,
        vendor_id INT NULL,
        category_id INT NULL,
        project_id VARCHAR(50) NULL,
        department VARCHAR(100) NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'USD',
        amount DECIMAL(15, 2) NOT NULL,
        tax_amount DECIMAL(15, 2) DEFAULT 0,
        payment_status VARCHAR(50) NOT NULL DEFAULT 'Unpaid',
        expense_date VARCHAR(50) NOT NULL,
        description TEXT NOT NULL,
        reference_number VARCHAR(100) NULL,
        notes TEXT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'Submitted',
        created_at VARCHAR(50) NOT NULL,
        updated_at VARCHAR(50) NOT NULL
      )
    `);

    // Expense Attachments
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_expense_attachments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        expense_id INT NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_url VARCHAR(500) NOT NULL,
        file_type VARCHAR(50) NULL,
        uploaded_by VARCHAR(100) NOT NULL,
        uploaded_at VARCHAR(50) NOT NULL
      )
    `);

    // Expense Audit Logs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_expense_audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        expense_id INT NOT NULL,
        action VARCHAR(100) NOT NULL,
        previous_status VARCHAR(50) NULL,
        new_status VARCHAR(50) NOT NULL,
        performed_by VARCHAR(100) NOT NULL,
        comments TEXT NULL,
        timestamp VARCHAR(50) NOT NULL
      )
    `);
    // Automation Logs
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS finance_automation_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_name VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL,
        records_processed INT DEFAULT 0,
        error_message TEXT NULL,
        execution_time_ms INT DEFAULT 0,
        timestamp VARCHAR(50) NOT NULL
      )
    `);

  } catch (err) {
    console.error('❌ Failed to initialize Finance Schema:', err);
  }
}
