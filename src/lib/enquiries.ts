/** Values already stored on enquiries, so old ones keep matching a filter. */
export const ENQUIRY_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'] as const;
export const ENQUIRY_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const;
export const ENQUIRY_OPEN = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation'] as const;

/** The website writes "Not specified" when the visitor chose no budget. */
export const budgetOf = (e: { budget: string | null }): string | null => (e.budget && e.budget !== 'Not specified' ? e.budget : null);

type Links = { document_url: string | null; images_url: string | null; wireframes_url: string | null };

/** Files a visitor added on the website stay on the website's own server: "/uploads/1767075847000-plan.pdf". */
export const websiteFiles = (e: Links): { name: string; url: string }[] =>
  [e.document_url, e.images_url, e.wireframes_url]
    .filter((u): u is string => /^\/uploads\/[\w.-]+$/.test(u ?? ''))
    .map((u) => ({ name: u.slice('/uploads/'.length).replace(/^\d{10,}-/, ''), url: `https://webfarmtech.com${u}` }));

export const BLOG_CATEGORIES = ['engineering', 'ai', 'ops'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
export const BLOG_CATEGORY_LABEL: Record<string, string> = { engineering: 'Engineering', ai: 'AI', ops: 'Operations' };
