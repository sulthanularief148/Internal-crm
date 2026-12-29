import { describe, expect, it } from 'vitest';
import { insidePath } from '@/lib/address';

describe('the page to open after signing in', () => {
  it('is kept when it is inside the panel', () => {
    for (const path of ['/', '/money/21', '/pipeline?stage=Call+booked&view=board', '/connect?client_id=https%3A%2F%2Fclaude.ai%2Fx&state=a%20b']) expect(insidePath(path)).toBe(path);
  });

  it('is never another website, however it is written', () => {
    const tricks = [
      undefined, null, '', 'money', 'https://evil.example', '//evil.example', '/\\evil.example', '\\/evil.example', '/\t/evil.example', '/\n/evil.example', '/\r\n\\evil.example', '/ /evil.example',
      '/..//evil.example', '/./\\evil.example', ['/money'], 'javascript:alert(1)',
    ];
    for (const next of tricks) expect(insidePath(next)).toBe('/');
  });
});
