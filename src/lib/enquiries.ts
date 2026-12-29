/** Values already stored on enquiries, so old ones keep matching a filter. */
export const ENQUIRY_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'] as const;
export const ENQUIRY_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const;
export const ENQUIRY_OPEN = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation'] as const;

export const BLOG_CATEGORIES = ['engineering', 'ai', 'ops'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
export const BLOG_CATEGORY_LABEL: Record<string, string> = { engineering: 'Engineering', ai: 'AI', ops: 'Operations' };
