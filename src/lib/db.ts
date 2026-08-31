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

// ─── SHARED WORKSPACE (v1) ──────────────────────────────────────────
// v1 ships as a single shared workspace: every signup joins the same
// organization instead of creating an isolated one. Most of the data
// layer accepts a tenantId but does not yet filter by it end-to-end,
// so real multi-tenant isolation is not safe to expose publicly yet.
// This keeps behavior correct (one shared org = no isolation boundary
// to leak across) until proper per-tenant scoping ships.
const SHARED_ORG_SLUG = 'webfarm';

export async function getOrCreateSharedOrganizationId(pool: mysql.Pool): Promise<number> {
  const [existing]: any = await pool.execute('SELECT id FROM organizations WHERE slug = ?', [SHARED_ORG_SLUG]);
  if (existing.length > 0) return existing[0].id;

  const [anyOrg]: any = await pool.execute('SELECT id FROM organizations ORDER BY id ASC LIMIT 1');
  if (anyOrg.length > 0) return anyOrg[0].id;

  const timestamp = new Date().toISOString();
  const [result]: any = await pool.execute(
    'INSERT INTO organizations (name, slug, plan, status, created_at) VALUES (?, ?, ?, ?, ?)',
    ['WebFarm Workspace', SHARED_ORG_SLUG, 'Trial', 'Active', timestamp]
  );
  return result.insertId;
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

export async function insertLead(tenantId: number, data: {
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

export async function fetchLeadsList(tenantId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM leads WHERE tenant_id = ? ORDER BY created_at DESC', [tenantId]);
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL leads fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateLead(
  tenantId: number, id: number,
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

export async function deleteLeadById(tenantId: number, id: number) {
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

export async function insertSubscriber(tenantId: number, data: { name: string; email: string; gdpr_consent: boolean }) {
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

export async function verifySubscriber(tenantId: number, token: string) {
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

export async function fetchSubscribersList(tenantId: number) {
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

export async function deleteSubscriberById(tenantId: number, id: number) {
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

export async function insertInquiry(tenantId: number, data: {
  name: string;
  email: string;
  phone?: string;
  budget: string;
  description: string;
  product?: string;
}) {
  return insertLead(tenantId, {
    name: data.name,
    email: data.email,
    phone: data.phone,
    budget: data.budget,
    description: data.description,
    service_required: data.product || 'Software Consultation'
  });
}

export async function fetchInquiriesList(tenantId: number) {
  return fetchLeadsList(tenantId);
}

export async function deleteInquiryById(tenantId: number, id: number) {
  return deleteLeadById(tenantId, id);
}

// ─── BLOGS OPERATIONS ───────────────────────────────────────────────

export async function fetchBlogsList(tenantId: number) {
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

export async function fetchBlogBySlug(tenantId: number, slug: string) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows]: any = await activePool.execute('SELECT * FROM blogs WHERE slug = ?', [slug]);
          if (rows.length > 0) return rows[0];
        } catch (err) {
          console.error('❌ MySQL blog by slug fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function insertBlogPost(tenantId: number, data: {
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

export async function updateBlogPost(
  tenantId: number, id: number,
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

export async function deleteBlogPostById(tenantId: number, id: number) {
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

export async function logBlogView(
  tenantId: number, slug: string,
  details: {
    ip_address?: string;
    country?: string;
    browser?: string;
    device?: string;
    referer?: string;
  }
) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          await activePool.execute('UPDATE blogs SET views = views + 1 WHERE slug = ?', [slug]);
          
          const query = `
        INSERT INTO blog_analytics (slug, ip_address, country, browser, device, referer, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
          await activePool.execute(query, [
            slug, details.ip_address || null, details.country || null,
            details.browser || null, details.device || null, details.referer || null, timestamp
          ]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL logBlogView failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchBlogAnalyticsStats(tenantId: number) {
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

export async function insertAudit(tenantId: number, data: {
  lead_id: string | null;
  website_url: string;
  health_score: number;
  scores: string; // JSON string
  checks: string; // JSON string
  ai_summary: string;
  ai_recommendations: string; // JSON string
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO website_audits (lead_id, website_url, health_score, scores, checks, ai_summary, ai_recommendations, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.lead_id || null, data.website_url, data.health_score,
            data.scores, data.checks, data.ai_summary, data.ai_recommendations, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL website_audits insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchAuditsList(tenantId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM website_audits ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL website_audits fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchAuditById(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows]: any = await activePool.execute('SELECT * FROM website_audits WHERE id = ?', [id]);
          if (rows.length > 0) return rows[0];
        } catch (err) {
          console.error('❌ MySQL website_audit by id fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteAuditById(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM website_audits WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL website_audit delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── COMPANY INTELLIGENCE OPERATIONS ────────────────────────────────

export async function insertCompanyIntel(tenantId: number, data: {
  website_url: string;
  company_name?: string;
  industry?: string;
  country?: string;
  priority?: string;
  notes?: string;
  linkedin_page?: string;
  founder?: string;
  ceo?: string;
  company_size?: string;
  proposal_status?: string;
  last_contact?: string;
  next_follow_up?: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO company_intelligence (
          website_url, company_name, industry, country, priority, notes,
          linkedin_page, founder, ceo, company_size, proposal_status, last_contact, next_follow_up, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.website_url, data.company_name || null, data.industry || null, data.country || null,
            data.priority || 'Medium', data.notes || null, data.linkedin_page || null, data.founder || null,
            data.ceo || null, data.company_size || null, data.proposal_status || 'Not Started',
            data.last_contact || null, data.next_follow_up || null, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_intelligence insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchCompanyIntelList(tenantId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM company_intelligence ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL company_intelligence fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateCompanyIntel(tenantId: number, website_url: string, updates: Partial<{
  company_name: string;
  industry: string;
  country: string;
  priority: string;
  notes: string;
  linkedin_page: string;
  founder: string;
  ceo: string;
  company_size: string;
  proposal_status: string;
  last_contact: string;
  next_follow_up: string;
}>) {
    const activePool = getPool();
    if (activePool) {
        try {
          const keys = Object.keys(updates);
          if (keys.length > 0) {
            const setClause = keys.map(k => `${k} = ?`).join(', ');
            const values = Object.values(updates);
            const query = `UPDATE company_intelligence SET ${setClause} WHERE website_url = ?`;
            await activePool.execute(query, [...values, website_url]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL company_intelligence update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteCompanyIntel(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM company_intelligence WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_intelligence delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── COMPANY RESEARCH OPERATIONS ────────────────────────────────────

export async function insertCompanyResearch(tenantId: number, data: {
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

export async function fetchCompanyResearchList(tenantId: number) {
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

export async function updateCompanyResearch(tenantId: number, id: number, updates: Partial<{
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

export async function deleteCompanyResearch(tenantId: number, id: number) {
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

export async function insertCompanyAudit(tenantId: number, data: {
  company_research_id: number;
  version: number;
  audit_date: string;
  score: number;
  branding: number;
  ux: number;
  seo: number;
  performance: number;
  business: number;
  security: number;
  technical: number;
  summary: string;
  recommendations: string; // JSON String
  pdf_path?: string;
  screenshot_path_desktop?: string;
  screenshot_path_mobile?: string;
  created_by?: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO company_audits (
          company_research_id, version, audit_date, score, branding, ux, seo,
          performance, business, security, technical, summary, recommendations,
          pdf_path, screenshot_path_desktop, screenshot_path_mobile, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.version, data.audit_date, data.score,
            data.branding, data.ux, data.seo, data.performance, data.business, data.security, data.technical,
            data.summary, data.recommendations, data.pdf_path || null,
            data.screenshot_path_desktop || null, data.screenshot_path_mobile || null,
            data.created_by || null, timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_audits insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchCompanyAuditsByResearchId(tenantId: number, researchId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute(
            'SELECT * FROM company_audits WHERE company_research_id = ? ORDER BY version DESC, created_at DESC',
            [researchId]
          );
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL company_audits fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchLatestCompanyAudit(tenantId: number, researchId: number) {
  const list = await fetchCompanyAuditsByResearchId(tenantId, researchId);
  return Array.isArray(list) && list.length > 0 ? list[0] : null;
}

export async function fetchAllCompanyAudits(tenantId: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          const [rows] = await activePool.execute('SELECT * FROM company_audits ORDER BY created_at DESC');
          return rows as any[];
        } catch (err) {
          console.error('❌ MySQL company_audits fetch all failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteCompanyAudit(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM company_audits WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL company_audits delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── COMPANY CONTACTS OPERATIONS ────────────────────────────────────

export async function insertCompanyContact(tenantId: number, data: {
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

export async function fetchCompanyContacts(tenantId: number, companyResearchId?: number) {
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

export async function updateCompanyContact(tenantId: number, id: number, updates: Partial<{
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

export async function deleteCompanyContact(tenantId: number, id: number) {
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

export async function insertCommunicationLog(tenantId: number, data: {
  contact_id: number;
  activity_date: string;
  activity_type: string;
  summary: string;
  outcome?: string;
  next_action?: string;
  created_by: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO communication_logs (
          contact_id, activity_date, activity_type, summary, outcome, next_action, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.contact_id, data.activity_date, data.activity_type, data.summary,
            data.outcome || null, data.next_action || null, data.created_by, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL communication_logs insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchCommunicationLogs(tenantId: number, contactId?: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (contactId) {
            const [rows] = await activePool.execute('SELECT * FROM communication_logs WHERE contact_id = ? ORDER BY activity_date DESC, created_at DESC', [contactId]);
            return rows as any[];
          } else {
            const [rows] = await activePool.execute('SELECT * FROM communication_logs ORDER BY activity_date DESC, created_at DESC');
            return rows as any[];
          }
        } catch (err) {
          console.error('❌ MySQL communication_logs fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteCommunicationLog(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM communication_logs WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL communication_logs delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}


// ─── FOLLOW-UPS OPERATIONS ──────────────────────────────────────────

export async function insertFollowup(tenantId: number, data: {
  company_research_id: number;
  contact_id?: number;
  followup_date: string;
  priority?: string;
  notes?: string;
  status?: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO followups (
          company_research_id, contact_id, followup_date, priority, notes, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.contact_id || null, data.followup_date,
            data.priority || 'Medium', data.notes || null, data.status || 'Upcoming', timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL followups insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchFollowups(tenantId: number, companyResearchId?: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (companyResearchId) {
            const [rows] = await activePool.execute('SELECT * FROM followups WHERE company_research_id = ? ORDER BY followup_date ASC', [companyResearchId]);
            return rows as any[];
          } else {
            const [rows] = await activePool.execute('SELECT * FROM followups ORDER BY followup_date ASC');
            return rows as any[];
          }
        } catch (err) {
          console.error('❌ MySQL followups fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateFollowup(tenantId: number, id: number, updates: Partial<{
  followup_date: string;
  priority: string;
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
            const query = `UPDATE followups SET ${setClause} WHERE id = ?`;
            await activePool.execute(query, [...values, id]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL followups update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteFollowup(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM followups WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL followups delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}


// ─── MEETING NOTES OPERATIONS ───────────────────────────────────────

export async function insertMeetingNotes(tenantId: number, data: {
  company_research_id: number;
  contact_id?: number;
  meeting_date: string;
  meeting_type?: string;
  attendees?: string;
  summary: string;
  requirements?: string;
  pain_points?: string;
  budget_notes?: string;
  timeline?: string;
  next_steps?: string;
  outcome?: string;
}) {
    const activePool = getPool();
    const timestamp = new Date().toISOString();
    if (activePool) {
        try {
          const query = `
        INSERT INTO meeting_notes (
          company_research_id, contact_id, meeting_date, meeting_type, attendees,
          summary, requirements, pain_points, budget_notes, timeline, next_steps, outcome, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.contact_id || null, data.meeting_date,
            data.meeting_type || 'Video Meeting', data.attendees || null, data.summary,
            data.requirements || null, data.pain_points || null, data.budget_notes || null,
            data.timeline || null, data.next_steps || null, data.outcome || null, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL meeting_notes insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchMeetingNotes(tenantId: number, companyResearchId?: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (companyResearchId) {
            const [rows] = await activePool.execute('SELECT * FROM meeting_notes WHERE company_research_id = ? ORDER BY meeting_date DESC, created_at DESC', [companyResearchId]);
            return rows as any[];
          } else {
            const [rows] = await activePool.execute('SELECT * FROM meeting_notes ORDER BY meeting_date DESC, created_at DESC');
            return rows as any[];
          }
        } catch (err) {
          console.error('❌ MySQL meeting_notes fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteMeetingNotes(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM meeting_notes WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL meeting_notes delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── PROPOSALS OPERATIONS ───────────────────────────────────────────

export async function insertProposal(tenantId: number, data: {
  company_research_id: number;
  proposal_number: string;
  version?: number;
  status?: string;
  proposal_value?: number;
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
        INSERT INTO proposals (
          company_research_id, proposal_number, version, status, proposal_value,
          content_json, pdf_path, notes, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
          const [result]: any = await activePool.execute(query, [
            data.company_research_id, data.proposal_number, data.version || 1,
            data.status || 'Draft', data.proposal_value || 0, data.content_json,
            data.pdf_path || null, data.notes || null, data.created_by, timestamp, timestamp
          ]);
          return { success: true, id: result.insertId, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL proposals insert failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function fetchProposals(tenantId: number, companyResearchId?: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          if (companyResearchId) {
            const [rows] = await activePool.execute('SELECT * FROM proposals WHERE company_research_id = ? ORDER BY version DESC, created_at DESC', [companyResearchId]);
            return rows as any[];
          } else {
            const [rows] = await activePool.execute('SELECT * FROM proposals ORDER BY created_at DESC');
            return rows as any[];
          }
        } catch (err) {
          console.error('❌ MySQL proposals fetch failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function updateProposal(tenantId: number, id: number, updates: Partial<{
  status: string;
  proposal_value: number;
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
            const query = `UPDATE proposals SET ${setClause} WHERE id = ?`;
            await activePool.execute(query, [...values, id]);
            return { success: true, db: 'MySQL' };
          }
        } catch (err) {
          console.error('❌ MySQL proposals update failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

export async function deleteProposal(tenantId: number, id: number) {
    const activePool = getPool();
    if (activePool) {
        try {
          await activePool.execute('DELETE FROM proposals WHERE id = ?', [id]);
          return { success: true, db: 'MySQL' };
        } catch (err) {
          console.error('❌ MySQL proposals delete failed, using JSON backup:', err);
        }
      }
    throw new Error("Database connection failed or mock disabled");
}

// ─── COMPANY DOCUMENTS OPERATIONS (REUSABLE DOCUMENT ENGINE) ───────────────────

export async function insertCompanyDocument(tenantId: number, data: {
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

export async function fetchCompanyDocuments(tenantId: number, companyResearchId?: number, documentType?: string) {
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

export async function updateCompanyDocument(tenantId: number, id: number, updates: Partial<{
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

export async function deleteCompanyDocument(tenantId: number, id: number) {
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
export async function fetchPricingCatalog(tenantId: number) {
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
export async function fetchQuotations(tenantId: number, companyResearchId?: number) {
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

export async function insertQuotation(tenantId: number, data: any) {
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

export async function updateQuotation(tenantId: number, id: number, updates: any) {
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
export async function fetchQuotationItems(tenantId: number, quotationId: number) {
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

export async function replaceQuotationItems(tenantId: number, quotationId: number, items: any[]) {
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

export async function fetchQuotationMilestones(tenantId: number, quotationId: number) {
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

export async function replaceQuotationMilestones(tenantId: number, quotationId: number, milestones: any[]) {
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
