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

// ─── BLOG DRAFTS ────────────────────────────────────────────────────

export interface BlogDraftInput {
  slug: string;
  title: string;
  category: string;
  summary: string;
  banner_url?: string | null;
  author: string;
  read_time: string;
  seo_keywords?: string | null;
  meta_description?: string | null;
  sections: string; // JSON string
  source: string;
}

function requirePool() {
  const activePool = getPool();
  if (!activePool) throw new Error('Database connection failed');
  return activePool;
}

// Make sure blog_drafts exists before using it. initTables runs without being
// awaited on a cold start, so the first request could otherwise race it.
let draftsTableReady: Promise<unknown> | null = null;
async function draftsPool() {
  const activePool = requirePool();
  if (!draftsTableReady) {
    draftsTableReady = activePool.execute(`
      CREATE TABLE IF NOT EXISTS blog_drafts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        summary TEXT NOT NULL,
        banner_url VARCHAR(255) NULL,
        author VARCHAR(100) NOT NULL,
        read_time VARCHAR(20) NOT NULL,
        seo_keywords TEXT NULL,
        meta_description TEXT NULL,
        sections LONGTEXT NOT NULL,
        source VARCHAR(50) NOT NULL DEFAULT 'manual',
        created_at VARCHAR(50) NOT NULL
      )
    `).catch((err) => {
      draftsTableReady = null;
      throw err;
    });
  }
  await draftsTableReady;
  return activePool;
}

export async function fetchBlogDrafts() {
  const [rows] = await (await draftsPool()).execute('SELECT * FROM blog_drafts ORDER BY created_at DESC');
  return rows as any[];
}

export async function insertBlogDraft(data: BlogDraftInput) {
  const [result] = await (await draftsPool()).execute(
    `INSERT INTO blog_drafts (slug, title, category, summary, banner_url, author, read_time, seo_keywords, meta_description, sections, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.slug, data.title, data.category, data.summary, data.banner_url || null,
      data.author, data.read_time, data.seo_keywords || null, data.meta_description || null,
      data.sections, data.source, new Date().toISOString(),
    ]
  );
  return { id: (result as mysql.ResultSetHeader).insertId };
}

export async function deleteBlogDraftById(id: number) {
  await (await draftsPool()).execute('DELETE FROM blog_drafts WHERE id = ?', [id]);
  return { success: true };
}

/**
 * Moves a draft into the live blogs table in one transaction. If the draft's
 * slug is already taken, a short suffix is added. Returns null when the draft
 * doesn't exist.
 */
export async function publishBlogDraft(id: number): Promise<{ slug: string } | null> {
  const conn = await (await draftsPool()).getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute('SELECT * FROM blog_drafts WHERE id = ? FOR UPDATE', [id]);
    const draft = (rows as any[])[0];
    if (!draft) {
      await conn.rollback();
      return null;
    }

    let slug: string = draft.slug;
    const [taken] = await conn.execute('SELECT id FROM blogs WHERE slug = ? LIMIT 1', [slug]);
    if ((taken as any[]).length > 0) slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;

    await conn.execute(
      `INSERT INTO blogs (slug, title, category, summary, banner_url, author, read_time, seo_keywords, meta_description, sections, views, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        slug, draft.title, draft.category, draft.summary, draft.banner_url,
        draft.author, draft.read_time, draft.seo_keywords, draft.meta_description,
        draft.sections, new Date().toISOString(),
      ]
    );
    await conn.execute('DELETE FROM blog_drafts WHERE id = ?', [id]);
    await conn.commit();
    return { slug };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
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
