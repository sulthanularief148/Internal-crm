import mysql from 'mysql2/promise';
import { initTables } from '../core/database/initializer';

let pool: mysql.Pool | null = null;

export function getPool() {
  if (pool) return pool;

  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const password = process.env.MYSQL_PASSWORD;
  const database = process.env.MYSQL_DATABASE || 'u652341625_webfarm_tech';

  if (host && user && password) {
    try {
      pool = mysql.createPool({
        host,
        user,
        password,
        database,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      initTables(pool);
      return pool;
    } catch (err) {
      console.error('❌ Database connection pool error, falling back to local JSON storage:', err);
      return null;
    }
  }
  return null;
}

// Helper to generate IDs
export function generateId(prefix: string): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${rand}`;
}

// ─── LEADS OPERATIONS ───────────────────────────────────────────────

export async function insertLead(data: {
  name: string;
  company_name?: string;
  job_title?: string;
  email: string;
  phone?: string;
  country_code?: string;
  country?: string;
  state?: string;
  city?: string;
  
  service_required: string;
  industry?: string;
  company_size?: string;
  description: string;
  required_features?: string;
  existing_website?: string;
  preferred_technology?: string;
  preferred_timeline?: string;
  contact_preference?: string;
  
  budget: string;
  
  document_url?: string;
  images_url?: string;
  wireframes_url?: string;
  
  user_country?: string;
  browser?: string;
  device?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referral_source?: string;
  ip_address?: string;
}) {
    const activePool = getPool();
    const lead_id = generateId('WF-LEAD');
    const timestamp = new Date().toISOString();
    const historyString = JSON.stringify([{ timestamp, action: 'Lead created via portal', executive: 'System' }]);
    if (activePool) {
        try {
          const query = `
        INSERT INTO leads (
          lead_id, name, company_name, job_title, email, phone, country_code, country, state, city,
          service_required, industry, company_size, description, required_features, existing_website,
          preferred_technology, preferred_timeline, contact_preference, budget,
          document_url, images_url, wireframes_url, status, priority, assigned_executive,
          internal_notes, reminders, activity_history,
          user_country, browser, device, utm_source, utm_medium, utm_campaign, utm_term, utm_content,
          referral_source, ip_address, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', 'Medium', 'Unassigned', '', '[]', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          await activePool.execute(query, [
            lead_id, data.name, data.company_name || null, data.job_title || null, data.email, data.phone || null,
            data.country_code || null, data.country || null, data.state || null, data.city || null,
            data.service_required, data.industry || null, data.company_size || null, data.description,
            data.required_features || null, data.existing_website || null, data.preferred_technology || null,
            data.preferred_timeline || null, data.contact_preference || null, data.budget,
            data.document_url || null, data.images_url || null, data.wireframes_url || null,
            historyString, data.user_country || null, data.browser || null, data.device || null,
            data.utm_source || null, data.utm_medium || null, data.utm_campaign || null,
            data.utm_term || null, data.utm_content || null, data.referral_source || null,
            data.ip_address || null, timestamp
          ]);
          return { success: true, lead_id, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL lead insertion failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// Helper to generate IDs
// ─── LEADS OPERATIONS ───────────────────────────────────────────────

export async function fetchLeadsList() {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM leads ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL leads fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateLead(id: number,
  updates: {
    status?: string;
    priority?: string;
    assigned_executive?: string;
    internal_notes?: string;
    reminders?: string;
    activity_history?: string;
  }
) {
    const activePool = getPool();
    if (activePool) {
        try {
          const fields: string[] = [];
          const values: any[] = [];

          Object.entries(updates).forEach(([key, val]) => {
            if (val !== undefined) {
              fields.push(`${key} = ?`);
              values.push(val);
            }
          });

          if (fields.length > 0) {
            values.push(id);
            const query = `UPDATE leads SET ${fields.join(', ')} WHERE id = ?`;
            await activePool.execute(query, values);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL lead update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteLeadById(id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM leads WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL lead delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── SUBSCRIBERS OPERATIONS ─────────────────────────────────────────

export async function insertSubscriber(data: { name: string; email: string; gdpr_consent: boolean }) {
    const activePool = getPool();
    const subscriber_id = generateId('WF-SUB');
    const opt_in_token = generateId('WF-TOKEN') + Date.now().toString(36);
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO subscribers (subscriber_id, name, email, gdpr_consent, double_opt_in, opt_in_token, status, created_at)
        VALUES (?, ?, ?, ?, 0, ?, 'Pending', ?)
      `;
          await activePool.execute(query, [
            subscriber_id, data.name, data.email, data.gdpr_consent ? 1 : 0, opt_in_token, timestamp
          ]);
          return { success: true, subscriber_id, opt_in_token, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL subscriber insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function verifySubscriber(token: string) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [result]: any = await activePool.execute(
            "UPDATE subscribers SET double_opt_in = 1, status = 'Active' WHERE opt_in_token = ? AND double_opt_in = 0",
            [token]
          );
          if (result.affectedRows > 0) {
            // Fetch subscriber details
            const [rows]: any = await activePool.execute("SELECT * FROM subscribers WHERE opt_in_token = ?", [token]);
            return { success: true, subscriber: rows[0], db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL subscriber verification failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchSubscribersList() {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM subscribers ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL subscribers fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteSubscriberById(id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM subscribers WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL subscriber delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── BACKWARD COMPATIBILITY MAPPINGS FOR INQUIRIES ───────────────────

// ─── BLOGS OPERATIONS ───────────────────────────────────────────────

export async function fetchBlogsList() {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM blogs ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL blogs fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function insertBlogPost(data: {
  slug: string;
  title: string;
  category: string;
  summary: string;
  banner_url?: string;
  author: string;
  read_time: string;
  seo_keywords?: string;
  meta_description?: string;
  sections: string; // JSON String
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO blogs (slug, title, category, summary, banner_url, author, read_time, seo_keywords, meta_description, sections, views, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
      `;
          await activePool.execute(query, [
            data.slug, data.title, data.category, data.summary, data.banner_url || null,
            data.author, data.read_time, data.seo_keywords || null, data.meta_description || null,
            data.sections, timestamp
          ]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL blog insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateBlogPost(id: number,
  updates: {
    title?: string;
    category?: string;
    summary?: string;
    banner_url?: string;
    author?: string;
    read_time?: string;
    seo_keywords?: string;
    meta_description?: string;
    sections?: string;
  }
) {
    const activePool = getPool();
    if (activePool) {
        try {
          const fields: string[] = [];
          const values: any[] = [];

          Object.entries(updates).forEach(([key, val]) => {
            if (val !== undefined) {
              fields.push(`${key} = ?`);
              values.push(val);
            }
          });

          if (fields.length > 0) {
            values.push(id);
            const query = `UPDATE blogs SET ${fields.join(', ')} WHERE id = ?`;
            await activePool.execute(query, values);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL blog update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteBlogPostById(id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM blogs WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL blog delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchBlogAnalyticsStats() {
    const activePool = getPool();
    if (activePool) {
        try {
          const [viewsRows]: any = await activePool.execute('SELECT slug, views, title FROM blogs');
          const [logsRows]: any = await activePool.execute('SELECT * FROM blog_analytics');
          return { views: viewsRows, logs: logsRows, success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL fetchBlogAnalyticsStats failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── WEBSITE AUDITS OPERATIONS ─────────────────────────────────────

// ─── COMPANY INTELLIGENCE OPERATIONS ────────────────────────────────

// ─── COMPANY RESEARCH OPERATIONS ────────────────────────────────────

export async function insertCompanyResearch(data: {
  company_name: string;
  website: string;
  industry?: string;
  tier?: string;
  country?: string;
  state?: string;
  city?: string;
  company_size?: string;
  phone?: string;
  email?: string;
  linkedin_company?: string;
  notes?: string;
  status?: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO company_research (
          company_name, website, industry, tier, country, state, city,
          company_size, phone, email, linkedin_company, notes, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_name, data.website, data.industry || null, data.tier || 'Tier 2',
            data.country || null, data.state || null, data.city || null, data.company_size || null,
            data.phone || null, data.email || null, data.linkedin_company || null, data.notes || null,
            data.status || 'Researching', timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_research insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchCompanyResearchList() {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM company_research ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL company_research fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateCompanyResearch(id: number, updates: Partial<{
  company_name: string;
  website: string;
  industry: string;
  tier: string;
  country: string;
  state: string;
  city: string;
  company_size: string;
  phone: string;
  email: string;
  linkedin_company: string;
  notes: string;
  status: string;
}>) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    const fullUpdates = { ...updates, updated_at: timestamp };
    if (activePool) {
        try {
          const keys = Object.keys(fullUpdates);
          if (keys.length > 0) {
            const setClause = keys.map(k => `${k} = ?`).join(', ');
            const values = Object.values(fullUpdates);
            const query = `UPDATE company_research SET ${setClause} WHERE id = ?`;
            await activePool.execute(query, [...values, id]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL company_research update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteCompanyResearch(id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM company_research WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_research delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── COMPANY AUDITS OPERATIONS ──────────────────────────────────────

// ─── COMPANY CONTACTS OPERATIONS ────────────────────────────────────

export async function insertCompanyContact(data: {
  company_research_id: number;
  full_name: string;
  designation: string;
  email?: string;
  phone?: string;
  linkedin_url?: string;
  notes?: string;
  pref_comm?: string;
  linkedin_stage?: string;
  status?: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO company_contacts (
          company_research_id, full_name, designation, email, phone, linkedin_url,
          notes, pref_comm, linkedin_stage, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.full_name, data.designation, data.email || null,
            data.phone || null, data.linkedin_url || null, data.notes || null,
            data.pref_comm || 'LinkedIn', data.linkedin_stage || 'Connection Request',
            data.status || 'Active', timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_contacts insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchCompanyContacts(companyResearchId?: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (companyResearchId) {
            const [rows] = await activePool.execute('SELECT * FROM company_contacts WHERE company_research_id = ? ORDER BY created_at DESC', [companyResearchId]);
            return rows as any[];
          } else {
            const [rows] = await activePool.execute('SELECT * FROM company_contacts ORDER BY created_at DESC');
            return rows as any[];
          }
        } catch (err) {
          console.error('❌ MySQL company_contacts fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateCompanyContact(id: number, updates: Partial<{
  full_name: string;
  designation: string;
  email: string;
  phone: string;
  linkedin_url: string;
  notes: string;
  pref_comm: string;
  linkedin_stage: string;
  status: string;
}>) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    const fullUpdates = { ...updates, updated_at: timestamp };
    if (activePool) {
        try {
          const keys = Object.keys(fullUpdates);
          if (keys.length > 0) {
            const setClause = keys.map(k => `${k} = ?`).join(', ');
            const values = Object.values(fullUpdates);
            const query = `UPDATE company_contacts SET ${setClause} WHERE id = ?`;
            await activePool.execute(query, [...values, id]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL company_contacts update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteCompanyContact(id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM company_contacts WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_contacts delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}


// ─── COMMUNICATION LOGS OPERATIONS ──────────────────────────────────

// ─── FOLLOW-UPS OPERATIONS ──────────────────────────────────────────

// ─── MEETING NOTES OPERATIONS ───────────────────────────────────────

// ─── PROPOSALS OPERATIONS ───────────────────────────────────────────

// ─── COMPANY DOCUMENTS OPERATIONS (REUSABLE DOCUMENT ENGINE) ───────────────────

export async function insertCompanyDocument(data: {
  company_research_id: number;
  document_type: string;
  document_number: string;
  version?: number;
  status?: string;
  document_value?: number;
  content_json: string;
  pdf_path?: string;
  notes?: string;
  created_by: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO company_documents (
          company_research_id, document_type, document_number, version, status, document_value,
          content_json, pdf_path, notes, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.document_type, data.document_number, data.version || 1,
            data.status || 'Draft', data.document_value || 0, data.content_json,
            data.pdf_path || null, data.notes || null, data.created_by, timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_documents insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchCompanyDocuments(companyResearchId?: number, documentType?: string) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (companyResearchId && documentType) {
            const [rows] = await activePool.execute('SELECT * FROM company_documents WHERE company_research_id = ? AND document_type = ? ORDER BY version DESC, created_at DESC', [companyResearchId, documentType]);
            return rows as any[];
          } else if (companyResearchId) {
            const [rows] = await activePool.execute('SELECT * FROM company_documents WHERE company_research_id = ? ORDER BY version DESC, created_at DESC', [companyResearchId]);
            return rows as any[];
          } else if (documentType) {
            const [rows] = await activePool.execute('SELECT * FROM company_documents WHERE document_type = ? ORDER BY created_at DESC', [documentType]);
            return rows as any[];
          } else {
            const [rows] = await activePool.execute('SELECT * FROM company_documents ORDER BY created_at DESC');
            return rows as any[];
          }
        } catch (err) {
          console.error('❌ MySQL company_documents fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateCompanyDocument(id: number, updates: Partial<{
  status: string;
  document_value: number;
  content_json: string;
  pdf_path: string;
  notes: string;
}>) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    const fullUpdates = { ...updates, updated_at: timestamp };
    if (activePool) {
        try {
          const keys = Object.keys(fullUpdates);
          if (keys.length > 0) {
            const setClause = keys.map(k => `${k} = ?`).join(', ');
            const values = Object.values(fullUpdates);
            const query = `UPDATE company_documents SET ${setClause} WHERE id = ?`;
            await activePool.execute(query, [...values, id]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL company_documents update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteCompanyDocument(id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM company_documents WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_documents delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── PRICING CATALOG OPERATIONS ─────────────────────────────────────
export async function fetchPricingCatalog() {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM pricing_catalog ORDER BY category, service_name');
          return rows;
        } catch (err) {
          console.error('MySQL fetchPricingCatalog failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── QUOTATIONS OPERATIONS ──────────────────────────────────────────
export async function fetchQuotations(companyResearchId?: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (companyResearchId) {
            const [rows] = await activePool.execute('SELECT * FROM quotations WHERE company_research_id = ? ORDER BY version DESC, created_at DESC', [companyResearchId]);
            return rows;
          }
          const [rows] = await activePool.execute('SELECT * FROM quotations ORDER BY created_at DESC');
          return rows;
        } catch (err) {
          console.error('MySQL fetchQuotations failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function insertQuotation(data: any) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO quotations (
          company_research_id, proposal_id, audit_id, quotation_number, version,
          status, prepared_by, prepared_date, expiry_date, currency, subtotal, tax_total, discount_total, grand_total, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.proposal_id || null, data.audit_id || null, data.quotation_number, data.version || 1,
            data.status || 'Draft', data.prepared_by, data.prepared_date, data.expiry_date, data.currency || 'USD',
            data.subtotal || 0, data.tax_total || 0, data.discount_total || 0, data.grand_total || 0, data.notes || null, timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('MySQL insertQuotation failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateQuotation(id: number, updates: any) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    const fullUpdates = { ...updates, updated_at: timestamp };
    if (activePool) {
        try {
          const keys = Object.keys(fullUpdates);
          if (keys.length > 0) {
            const setClause = keys.map(k => `${k} = ?`).join(', ');
            const values = Object.values(fullUpdates);
            const query = `UPDATE quotations SET ${setClause} WHERE id = ?`;
            await (activePool as any).execute(query, [...values, id]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('MySQL updateQuotation failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── QUOTATION ITEMS & MILESTONES ───────────────────────────────────
export async function fetchQuotationItems(quotationId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order', [quotationId]);
          return rows;
        } catch (err) {
          console.error('MySQL fetchQuotationItems failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function replaceQuotationItems(quotationId: number, items: any[]) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM quotation_items WHERE quotation_id = ?', [quotationId]);
          if (items.length > 0) {
            const placeholders = items.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
            const values = items.flatMap(i => [
              quotationId, i.service_name, i.description || null, i.quantity || 1, i.unit || 'Fixed',
              i.unit_price || 0, i.discount || 0, i.tax || 0, i.total || 0, i.sort_order || 0
            ]);
            await activePool.execute(`INSERT INTO quotation_items (quotation_id, service_name, description, quantity, unit, unit_price, discount, tax, total, sort_order) VALUES ${placeholders}`, values);
          }
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('MySQL replaceQuotationItems failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchQuotationMilestones(quotationId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM quotation_milestones WHERE quotation_id = ? ORDER BY sort_order', [quotationId]);
          return rows;
        } catch (err) {
          console.error('MySQL fetchQuotationMilestones failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function replaceQuotationMilestones(quotationId: number, milestones: any[]) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM quotation_milestones WHERE quotation_id = ?', [quotationId]);
          if (milestones.length > 0) {
            const placeholders = milestones.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
            const values = milestones.flatMap(m => [
              quotationId, m.description, m.percentage || 0, m.amount || 0, m.due_date || null, m.sort_order || 0
            ]);
            await activePool.execute(`INSERT INTO quotation_milestones (quotation_id, description, percentage, amount, due_date, sort_order) VALUES ${placeholders}`, values);
          }
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('MySQL replaceQuotationMilestones failed:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}
