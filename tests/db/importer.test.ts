import { describe, expect, it } from 'vitest';
import { historyOf } from '@/server/activity';
import { closeImport, importState, openImport, rowCounts, runImport, type Bundle } from '@/server/importer';
import { listEntries, moneySummary, updateEntry } from '@/server/money';
import { listDecisions, listPartners } from '@/server/partners';
import { listProjects } from '@/server/projects';
import { listLeads, updateLead } from '@/server/leads';
import { listTasks } from '@/server/tasks';
import { listWeeks } from '@/server/weeks';
import { today } from '@/server/today';
import { backup } from '@/server/backup';
import { claude, f, freshDatabase, JPG, owner } from './setup';

freshDatabase();

const bundle: Bundle = {
  format: 'webfarm-panel/1',
  partners: [
    { ref: 'asha', name: 'Asha', full_name: 'Asha Example', share: 60, capital: 600 },
    { ref: 'bilal', name: 'Bilal', full_name: 'Bilal Example', share: 40, capital: 400 },
  ],
  projects: [{ ref: 'kite', name: 'Kite website', client: 'Blue Kite', status: 'delivered', worker: 'asha', bringer: 'asha', work_fee: 20, bring_fee: 10 }],
  files: [{ ref: 'P01', name: 'p01.jpg', title: 'Transfer screenshot', data: JPG.toString('base64') }],
  entries: [
    { ref: 'J1', kind: 'client', what: 'Paid for the site', amount: 20000, to: 'asha', project: 'kite', on_date: '2026-10-05', bill_proof: 'na', pay_proof: 'yes', files: [{ ref: 'P01', role: 'payment' }] },
    { ref: 'J2', kind: 'cost', what: 'Hosting', amount: 3456.79, tax: 527.31, from: 'asha', category: 'Client domains and hosting', project: 'kite', date_note: 'Not known', bill_proof: 'yes', pay_proof: 'no' },
    { ref: 'J3', kind: 'fee', what: 'Fee for the kite site', amount: 4962.96, to: 'asha', project: 'kite', bill_proof: 'na', pay_proof: 'na' },
    { ref: 'J4', kind: 'transfer', what: 'For registration', amount: 8000, from: 'bilal', to: 'asha', on_date: '2026-10-12', bill_proof: 'na', pay_proof: 'no' },
  ],
  decisions: [{ ref: 'D1', title: 'The fee for the kite site', votes: [{ partner: 'bilal', vote: 'yes', how: 'In a meeting' }] }],
  leads: [{ ref: 'row2', company: 'Blue Kite', stage: 'Won', fit: 5 }, { ref: 'row3', company: 'Green Lamp', stage: 'Contacted', contact_rule: 'no_chase' }],
  tasks: [{ ref: 't1', title: 'Send the report', status: 'waiting', status_note: 'Waiting for Bilal', added_on: '2026-12-22' }],
  weeks: [{ week: '2026-12-21', touches: 44, conversations: 3, meetings: 2, proposals: 1, wins: 0, signed: 0 }],
};

describe('bringing in the old sheets', () => {
  it('adds everything and the totals come out right', async () => {
    const c = await runImport(claude, bundle);
    expect(c.entries).toEqual({ added: 4, already: 0 });
    const s = await moneySummary();
    expect(s).toMatchObject({ received: 2_000_000, spent: 841_975, result: 1_158_025 });
    expect(s.undated).toEqual({ in: 0, out: 841_975 });
    expect(s.balances).toEqual({ asha: -2_000_000 + 345_679 + 496_296 - 800_000, bilal: 800_000 });
    expect((await listProjects())[0].money).toMatchObject({ left: 1_654_321, fee_due: 496_296, fee_booked: 496_296, webfarm: 1_158_025 });
    const { rows } = await listEntries();
    expect(rows.find((r) => r.no === 1)!.files[0]).toMatchObject({ role: 'payment', title: 'Transfer screenshot' });
    expect((await listDecisions())[0].votes).toMatchObject([{ partner_id: 'bilal', vote: 'yes', how: 'In a meeting' }]);
    expect((await listTasks({ status: 'open' }))[0]).toMatchObject({ status: 'waiting', status_note: 'Waiting for Bilal', added_on: '2026-12-22' });
    expect((await listWeeks(2, '2026-12-29'))[0]).toMatchObject({ week: '2026-12-21', touches: 44 });
    expect(await rowCounts()).toEqual({ partners: 2, projects: 1, files: 1, entries: 4, decisions: 1, leads: 2, tasks: 1, weeks: 1 });
    expect((await historyOf('setup', 'import'))[0].summary).toBe(
      'Brought in two partners, one project, one receipt, four money entries, one partner question, two companies, one task and one week from the old sheets',
    );
  });

  it('can be sent again without copying or undoing anything', async () => {
    const [lead] = (await listLeads({ q: 'green' })).rows;
    await updateLead(owner, lead.id, f({ stage: 'Replied' }, true));
    const entry = (await listEntries({ q: 'hosting' })).rows[0];
    await updateEntry(owner, entry.id, f({ supplier: 'A host' }, true));
    const c = await runImport(claude, bundle);
    expect(Object.values(c).every((x) => x.added === 0)).toBe(true);
    expect((await listLeads({ q: 'green' })).rows[0].stage).toBe('Replied');
    expect((await listEntries({ q: 'hosting' })).rows[0].supplier).toBe('A host');
    expect((await rowCounts()).entries).toBe(4);
  });

  it('keeps all of a part or none of it', async () => {
    await expect(runImport(claude, { format: 'webfarm-panel/1', leads: [{ ref: 'new', company: 'New Company' }, { ref: 'bad', company: '' }] })).rejects.toThrow('leads "bad": Company is needed');
    expect((await rowCounts()).leads).toBe(2);
    await expect(runImport(claude, { format: 'webfarm-panel/1', entries: [{ ref: 'J9', kind: 'cost', what: 'x', amount: 1, from: 'zara', category: 'x', bill_proof: 'no', pay_proof: 'no' }] })).rejects.toThrow('no partner "zara"');
  });

  it('never changes shares that are already here', async () => {
    await runImport(claude, { format: 'webfarm-panel/1', partners: [{ ref: 'asha', name: 'Asha', full_name: 'Asha', share: 90 }] });
    expect((await listPartners()).map((p) => p.share_bp)).toEqual([6000, 4000]);
  });

  it('can be closed, and only the owner opens it again', async () => {
    await closeImport(claude);
    expect((await importState()).open).toBe(false);
    await expect(runImport(claude, bundle)).rejects.toThrow('import is closed');
    await expect(openImport(claude)).rejects.toThrow('Only the owner');
    await openImport(owner);
    expect((await importState()).open).toBe(true);
  });

  it('shows it all on the first screen, and in the backup without secrets', async () => {
    const t = await today();
    expect(t.stages.reduce((n, s) => n + s.total, 0)).toBe(2);
    expect(t.money.result).toBe(1_158_025);
    expect(t.waiting).toMatchObject({ enquiries: 0, drafts: 0, proof: 2, proof_paise: 1_145_679, votes: [{ title: 'The fee for the kite site', names: ['Asha'] }] });
    await expect(backup(claude)).rejects.toThrow('Only the owner');
    const b = JSON.stringify(await backup(owner));
    expect(b).toContain('Green Lamp');
    expect(b).not.toMatch(/password_hash|wf_tokens|opt_in_token/);
  });
});
