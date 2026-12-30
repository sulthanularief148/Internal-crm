import { describe, expect, it } from 'vitest';
import { addDays, todayIn } from '@/lib/dates';
import { historyOf } from '@/server/activity';
import { createLead, dueLeads, findTwin, getLead, listLeads, logTouch, removeLead, restoreLead, stageCounts, updateLead } from '@/server/leads';
import { search } from '@/server/search';
import { listWeeks, saveWeek } from '@/server/weeks';
import { claude, f, freshDatabase, owner, partner } from './setup';

freshDatabase();

describe('pipeline', () => {
  let id = '';

  it('adds a company with sensible defaults', async () => {
    id = await createLead(owner, f({ company: 'Blue Kite Travels', phone: '98765 43210', fit: '4' }));
    const lead = (await getLead(id))!;
    expect(lead).toMatchObject({ company: 'Blue Kite Travels', stage: 'New', contact_rule: 'ok', fit: 4, last_touch: null });
  });

  it('refuses a company without a name', async () => {
    await expect(createLead(owner, f({ city: 'Chennai' }))).rejects.toThrow('Company is needed');
  });

  it('logs "they replied, call tomorrow at 11" in one save', async () => {
    const tomorrow = addDays(todayIn(), 1);
    await logTouch(claude, id, f({ kind: 'whatsapp', result: 'replied', next_step: 'Call them', next_date: tomorrow, next_time: '11:00' }));
    const lead = (await getLead(id))!;
    expect(lead).toMatchObject({ stage: 'Replied', next_step: 'Call them', next_date: tomorrow, next_time: '11:00', last_touch: todayIn(), first_sent: todayIn() });
    const h = await historyOf('lead', id);
    expect(h.map((x) => x.kind)).toEqual(['stage', 'whatsapp', 'added']);
    expect(h[1].summary).toMatch(/^WhatsApp: they replied\. Next: Call them, .* at 11 am\.$/);
    expect(h[1].actor_kind).toBe('claude');
  });

  it('forgets the old time when only a new date is given', async () => {
    await logTouch(owner, id, f({ kind: 'call', result: 'no_answer', next_date: addDays(todayIn(), 3) }));
    expect((await getLead(id))!.next_time).toBeNull();
  });

  it('never moves a company backwards by itself', async () => {
    await updateLead(owner, id, f({ stage: 'Proposal sent' }, true));
    await logTouch(owner, id, f({ kind: 'call', result: 'talked' }));
    expect((await getLead(id))!.stage).toBe('Proposal sent');
  });

  it('changes only what was sent, and writes nothing when nothing changed', async () => {
    const before = (await historyOf('lead', id)).length;
    await updateLead(owner, id, f({ city: 'Madurai' }, true));
    await updateLead(owner, id, f({ city: 'Madurai' }, true));
    expect(await getLead(id)).toMatchObject({ city: 'Madurai', phone: '98765 43210' });
    expect((await historyOf('lead', id)).length).toBe(before + 1);
  });

  it('ignores fields that are not on the list', async () => {
    await updateLead(owner, id, f({ deleted_at: 'x', id: 'lead_other', notes: 'ok' }, true));
    expect(await getLead(id)).toMatchObject({ id, deleted_at: null, notes: 'ok' });
  });

  it('finds companies by any word, and treats % as a plain sign', async () => {
    await createLead(owner, f({ company: '100% Fresh Foods', city: 'Salem', stage: 'Lost' }));
    expect((await listLeads({ q: 'kite madurai' })).rows.map((r) => r.company)).toEqual(['Blue Kite Travels']);
    expect((await listLeads({ q: '100%' })).total).toBe(1);
    expect((await listLeads({ q: '%' })).total).toBe(1);
    expect((await listLeads({ stage: 'Lost' })).total).toBe(1);
  });

  it('finds a company by a number from a missed call, or a link from the browser', async () => {
    await createLead(owner, f({ company: 'Number Nest', phone: '044 0000 1122 / +91 00000 55667', website: 'https://numbernest.example' }));
    const by = async (q: string) => (await listLeads({ q })).rows.map((r) => r.company);
    for (const q of ['+910000055667', '0000055667', '000000-55667', '04400001122', 'www.numbernest.example/contact', 'numbernest']) expect([q, await by(q)]).toEqual([q, ['Number Nest']]);
    // Two numbers side by side never read as one.
    expect(await by('1122 9100')).toEqual([]);
    expect(await by('11229100')).toEqual([]);
    for (const q of ['+91 00000 55667', 'https://www.numbernest.example/about']) expect((await search(q)).map((h) => h.title)).toEqual(['Number Nest']);
  });

  it('does not take the same company twice', async () => {
    await expect(createLead(owner, f({ company: ' blue kite TRAVELS ' }))).rejects.toMatchObject({ message: 'Blue Kite Travels is already in the pipeline', status: 409, fields: { company: 'Blue Kite Travels is already in the pipeline' } });
    expect(await findTwin({ company: 'Somebody else', phone: '+91 98765 43210' })).toMatchObject({ company: 'Blue Kite Travels', same: 'phone number' });
    expect(await findTwin({ company: 'Somebody else', phone: '00000 22222; 044-00001122' })).toMatchObject({ company: 'Number Nest', same: 'phone number' });
    expect(await findTwin({ website: 'numbernest.example/home' })).toMatchObject({ company: 'Number Nest', same: 'website' });
    await updateLead(owner, id, f({ email: 'Hello@bluekite.example / kite@mail.example' }, true));
    expect(await findTwin({ email: 'hello@BLUEKITE.example' })).toMatchObject({ company: 'Blue Kite Travels', same: 'email address' });
    expect(await findTwin({ website: 'nest.example', phone: '1122', email: 'lo@bluekite.example' })).toBeNull();
    expect(await findTwin({})).toBeNull();
  });

  it('lists what is due, but not finished companies', async () => {
    await createLead(owner, f({ company: 'Late Lamps', next_date: addDays(todayIn(), -2) }));
    await createLead(owner, f({ company: 'Done Doors', stage: 'Won', next_date: addDays(todayIn(), -2) }));
    expect((await dueLeads(todayIn())).map((l) => l.company)).toEqual(['Late Lamps']);
  });

  it('counts the companies at each stage, and which of them wait for a step', async () => {
    await createLead(owner, f({ company: 'Today Tables', stage: 'Warm', next_date: todayIn() }));
    await removeLead(owner, await createLead(owner, f({ company: 'Gone Gates', next_date: addDays(todayIn(), -1) })));
    expect(await stageCounts()).toEqual([
      { stage: 'New', total: 2, late: 1, today: 0 },
      { stage: 'Warm', total: 1, late: 0, today: 1 },
      { stage: 'Contacted', total: 0, late: 0, today: 0 },
      { stage: 'Replied', total: 0, late: 0, today: 0 },
      { stage: 'Call booked', total: 0, late: 0, today: 0 },
      { stage: 'Proposal sent', total: 1, late: 0, today: 0 },
      // Its old date is still there, but a finished company is never late.
      { stage: 'Won', total: 1, late: 0, today: 0 },
      { stage: 'Lost', total: 1, late: 0, today: 0 },
    ]);
  });

  it('puts a set hour and the people who know us first, then strangers for today, then late strangers', async () => {
    const day = (n: number) => addDays(todayIn(), n);
    const rows: [string, number | null, number, string, string?][] = [
      ['Sort old and cold', -20, 2, 'New'], ['Sort late proposal', -1, 3, 'Proposal sent'], ['Sort late past client', -9, 5, 'Warm'], ['Sort today', 0, 5, 'New'], ['Sort late best', -5, 5, 'New'],
      ['Sort today at 11', 0, 1, 'New', '11:00'], ['Sort next week', 6, 5, 'Replied'], ['Sort tomorrow', 1, 1, 'New'], ['Sort no date', null, 5, 'Replied'], ['Sort won', 0, 5, 'Won'],
      ['Sort answered', 0, 2, 'Replied'], ['Sort call booked', -2, 1, 'Call booked'], ['Sort messaged', 0, 4, 'Contacted'], ['Sort wrote to us', 0, 3, 'Warm'], ['Sort missed hour', -1, 1, 'New', '09:00'],
    ];
    for (const [company, n, fit, stage, next_time] of rows) {
      await createLead(owner, f({ company, fit: String(fit), stage, ...(n === null ? {} : { next_date: day(n) }), ...(next_time ? { next_time } : {}) }), company === 'Sort wrote to us' ? { enquiry_id: 7 } : {});
    }
    const due = [
      'Sort today at 11', 'Sort late proposal', 'Sort call booked', 'Sort wrote to us', 'Sort answered', 'Sort messaged', 'Sort late past client', 'Sort today', 'Sort late best', 'Sort old and cold', 'Sort missed hour',
    ];
    const coming = ['Sort tomorrow', 'Sort next week'];
    expect((await listLeads({ q: 'sort' })).rows.map((l) => l.company)).toEqual([...due, ...coming, 'Sort no date', 'Sort won']);
    expect((await dueLeads(day(6))).map((l) => l.company).filter((c) => c.startsWith('Sort'))).toEqual([...due, ...coming]);
  });

  it('lets only the owner remove a company, and bring it back', async () => {
    await expect(removeLead(partner, id)).rejects.toThrow('Only the owner');
    await expect(removeLead(claude, id)).rejects.toThrow('Only the owner');
    await removeLead(owner, id);
    expect((await listLeads({ q: 'kite' })).total).toBe(0);
    expect(await findTwin({ company: 'Blue Kite Travels', phone: '98765 43210' })).toBeNull();
    await restoreLead(owner, id);
    expect((await listLeads({ q: 'kite' })).total).toBe(1);
  });
});

describe('weekly numbers', () => {
  it('counts what was logged, and lets a typed number win', async () => {
    const [week] = await listWeeks(1);
    // One WhatsApp reply, one unanswered call and one talk were logged above.
    expect(week).toMatchObject({ touches: 3, conversations: 2, meetings: 0, proposals: 1, wins: 0, typed: [] });
    await saveWeek(owner, week.week, f({ touches: '27', signed: '5,000', note: 'Counted by hand' }));
    const [after] = await listWeeks(1);
    expect(after).toMatchObject({ touches: 27, conversations: 2, signed_paise: 500_000, note: 'Counted by hand', typed: ['touches'] });
    expect(after.counted.touches).toBe(3);
  });

  it('goes back to counting when the number is cleared', async () => {
    const [week] = await listWeeks(1);
    await saveWeek(owner, week.week, f({ touches: '' }));
    expect((await listWeeks(1))[0]).toMatchObject({ touches: 3, typed: [] });
  });

  it('only accepts a Monday', async () => {
    await expect(saveWeek(owner, '2026-12-29', f({ touches: '1' }))).rejects.toThrow('Monday');
  });
});
