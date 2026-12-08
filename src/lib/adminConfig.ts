// One place to edit the lists the admin panel shows.
// Values must match what is already stored on leads, or old leads won't match a filter.
export const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'] as const;
export const LEAD_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const;
export const LEAD_INDUSTRIES = ['SaaS', 'Healthcare', 'E-commerce', 'Finance', 'EdTech', 'Real Estate', 'Logistics', 'Other'] as const;
// Team members a lead can be assigned to.
export const EXECUTIVES = ['Unassigned', 'Sultan', 'Arshath', 'Arul', 'Deepak'] as const;

// Statuses that count as still open in the pipeline.
export const OPEN_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation'];
