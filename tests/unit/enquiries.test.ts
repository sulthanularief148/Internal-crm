import { describe, expect, it } from 'vitest';
import { budgetOf, websiteFiles } from '@/lib/enquiries';

const none = { document_url: null, images_url: null, wireframes_url: null };

describe('what a visitor chose on the website', () => {
  it('has a budget only when they gave one', () => {
    expect(budgetOf({ budget: '1 to 3 lakh' })).toBe('1 to 3 lakh');
    for (const budget of [null, '', 'Not specified']) expect(budgetOf({ budget })).toBeNull();
  });

  it('links to the files the website kept, under the name the visitor gave them', () => {
    expect(websiteFiles({ ...none, document_url: '/uploads/1767075847000-shop_plan.pdf', images_url: '/uploads/front.png' })).toEqual([
      { name: 'shop_plan.pdf', url: 'https://webfarmtech.com/uploads/1767075847000-shop_plan.pdf' },
      { name: 'front.png', url: 'https://webfarmtech.com/uploads/front.png' },
    ]);
  });

  it('never makes a link out of anything else', () => {
    for (const u of ['/files/file_abc', '//example.com/x.pdf', 'https://example.com/x.pdf', '/uploads/../admin', '/uploads/a b.pdf', '/uploads/', '']) expect([u, websiteFiles({ ...none, document_url: u })]).toEqual([u, []]);
    expect(websiteFiles(none)).toEqual([]);
  });
});
