import { beforeAll, describe, expect, it } from 'vitest';
import { getFile, listFiles, readBytes, removeFile, sniff } from '@/server/files';
import {
  addProof, cancelEntry, createEntry, detachProof, getEntry, listEntries, moneyChoices, moneySummary, resolveParty, restoreEntry, updateEntry,
} from '@/server/money';
import { castVote, createDecision, listDecisions, listPartners, setShares, tally } from '@/server/partners';
import { createProject, getProject, removeProject, updateProject } from '@/server/projects';
import { moneyCsv } from '@/server/backup';
import { addPartners, claude, f, freshDatabase, JPG, owner, partner, PDF, PNG } from './setup';

freshDatabase();
beforeAll(addPartners);

describe('money log', () => {
  let project = '';
  let bill = '';

  it('works out balances, results and fees from the entries', async () => {
    project = await createProject(owner, f({ name: 'Kite website', client: 'Blue Kite', worker_id: 'asha', bringer_id: 'asha', work_fee: '25', bring_fee: '5' }));
    await createEntry(owner, f({ kind: 'client', what: 'Advance', amount: '10,000', to: 'Asha', project_id: project }));
    const made = await createEntry(owner, f({ kind: 'cost', what: 'Hosting for a year', amount: '3,000', from: 'asha', category: 'Client domains and hosting', supplier: 'A host', project_id: project }));
    bill = made.id;
    await createEntry(claude, f({ kind: 'cost', what: 'Company seal', amount: 500, from: 'bilal', category: 'Office' }));
    await createEntry(owner, f({ kind: 'transfer', what: 'Paid Bilal back', amount: '200', from: 'asha', to: 'bilal' }));

    const p = (await getProject(project))!;
    expect(p.money).toMatchObject({ received: 1_000_000, bills: 300_000, left: 700_000, fee_due: 210_000, fee_booked: 0, webfarm: 490_000 });

    const s = await moneySummary();
    expect(s).toMatchObject({ received: 1_000_000, spent: 350_000, result: 650_000, bank: 0 });
    // Asha holds 10,000 of client money, paid 3,000 of bills and 200 to Bilal.
    expect(s.balances).toEqual({ asha: -680_000, bilal: 30_000 });
    expect(s.proof).toEqual({ complete: 0, part: 0, missing: 4 });
  });

  it('numbers entries 1, 2, 3 even when several are saved at once', async () => {
    await Promise.all([1, 2, 3].map((n) => createEntry(owner, f({ kind: 'cost', what: `Pen ${n}`, amount: '10', from: 'dev', category: 'Office' }))));
    const { rows } = await listEntries({ limit: 100 });
    expect(rows.map((r) => r.no).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('books the fee that is still due, once', async () => {
    await createEntry(owner, f({ kind: 'fee', what: 'Fee for the Kite website', to: 'asha', project_id: project }));
    expect((await getProject(project))!.money).toMatchObject({ fee_due: 210_000, fee_booked: 210_000 });
    expect((await moneySummary()).balances.asha).toBe(-470_000);
    await expect(createEntry(owner, f({ kind: 'fee', what: 'Again', to: 'asha', project_id: project }))).rejects.toThrow('no fee left');
  });

  it('asks for what is missing in plain words', async () => {
    await expect(createEntry(owner, f({ kind: 'cost', what: 'Tea', amount: '40', category: 'Office' }))).rejects.toThrow('Choose who paid the bill');
    await expect(createEntry(owner, f({ kind: 'cost', what: 'Tea', from: 'asha', category: 'Office' }))).rejects.toThrow('Amount is needed');
    await expect(createEntry(owner, f({ kind: 'cost', what: 'Tea', amount: '40', from: 'Zara', category: 'Office' }))).rejects.toThrow('no partner called "Zara"');
    await expect(createEntry(owner, f({ kind: 'cost', what: 'Tea', amount: '40', from: 'asha', category: 'Office', project_id: 'proj_none' }))).rejects.toThrow('project was not found');
  });

  it('attaches a photo to its bill and marks the proof', async () => {
    const [fileId] = await addProof(partner, bill, [{ role: 'bill', upload: { name: 'IMG_1.jpg', bytes: JPG, thumb: PNG, width: 900, height: 1600 } }]);
    let e = (await getEntry(bill))!;
    expect(e).toMatchObject({ bill_proof: 'yes', pay_proof: 'no' });
    expect(e.files).toMatchObject([{ id: fileId, role: 'bill', mime: 'image/jpeg', title: 'Hosting for a year', variants: 'full,thumb', width: 900 }]);
    expect((await readBytes(fileId, 'thumb'))!.data.equals(PNG)).toBe(true);
    expect((await readBytes(fileId, 'full'))!.data.equals(JPG)).toBe(true);
    // There is no separate view, so the original is used.
    expect((await readBytes(fileId, 'view'))!.mime).toBe('image/jpeg');

    await addProof(owner, bill, [{ role: 'payment', upload: { name: 'pay.png', bytes: PNG } }]);
    e = (await getEntry(bill))!;
    expect(e.pay_proof).toBe('yes');
    expect((await listEntries({ proof: 'complete' })).rows.map((r) => r.id)).toContain(bill);

    // The same screenshot can prove two entries.
    const { rows } = await listEntries({ q: 'seal' });
    await addProof(owner, rows[0].id, [{ role: 'payment', file_id: fileId }]);
    const shown = (await listFiles()).files.find((x) => x.id === fileId)!;
    expect(shown.uses.map((u) => u.what)).toEqual(['Hosting for a year', 'Company seal']);
  });

  it('opens the proof question again when the only bill is taken off', async () => {
    const e = (await getEntry(bill))!;
    const file = e.files.find((x) => x.role === 'bill')!;
    await expect(detachProof(claude, bill, file.id)).rejects.toThrow('Only the owner');
    await detachProof(owner, bill, file.id);
    expect((await getEntry(bill))!.bill_proof).toBe('no');
    expect(await getFile(file.id)).not.toBeNull();
  });

  it('knows files by their content, not their name', () => {
    expect(sniff(PDF, 'bill.jpg')).toBe('application/pdf');
    expect(sniff(Buffer.from('<script>alert(1)</script>'), 'photo.jpg')).toBeNull();
    expect(sniff(Buffer.from('504b030414000600', 'hex'), 'sheet.xlsx')).toMatch(/spreadsheetml/);
  });

  it('rejects a dangerous or oversized file', async () => {
    await expect(addProof(owner, bill, [{ role: 'bill', upload: { name: 'x.svg', bytes: Buffer.from('<svg/>') } }])).rejects.toThrow('Use a photo');
    await expect(addProof(owner, bill, [{ role: 'bill', upload: { name: 'x.jpg', bytes: Buffer.concat([JPG, Buffer.alloc(4 * 1024 * 1024)]) } }])).rejects.toThrow('larger than 4 MB');
  });

  it('corrects an entry and keeps the before and after', async () => {
    await updateEntry(owner, bill, f({ amount: '3,200' }, true));
    expect((await getEntry(bill))!.amount).toBe(320_000);
    expect((await getProject(project))!.money.bills).toBe(320_000);
    await updateEntry(owner, bill, f({ from: 'chitra' }, true));
    expect((await getEntry(bill))!.credit).toBe('partner:chitra');
  });

  it('cancels with a reason, keeps the entry, and can bring it back', async () => {
    await expect(cancelEntry(partner, bill, 'wrong')).rejects.toThrow('Only the owner');
    await expect(cancelEntry(owner, bill, ' ')).rejects.toThrow('Say why');
    await cancelEntry(owner, bill, 'Entered twice');
    expect((await getProject(project))!.money.bills).toBe(0);
    expect((await listEntries({ cancelled: true })).rows[0]).toMatchObject({ id: bill, cancel_reason: 'Entered twice' });
    await expect(updateEntry(owner, bill, f({ what: 'x' }, true))).rejects.toThrow('was cancelled');
    await restoreEntry(owner, bill);
    expect((await getProject(project))!.money.bills).toBe(320_000);
  });

  it('keeps capital apart from money partners lent', async () => {
    await createEntry(owner, f({ kind: 'capital', what: 'Capital from Dev', amount: '1,000', from: 'dev', to: 'bank' }));
    const s = await moneySummary();
    expect(s.capital).toEqual({ dev: 100_000 });
    expect(s.bank).toBe(100_000);
    expect(s.balances.dev).toBe(3_000);
  });

  it('will not remove a project that has money in it', async () => {
    await expect(removeProject(owner, project)).rejects.toThrow('Close the project instead');
  });

  it('suggests what has been used before', async () => {
    const c = await moneyChoices();
    expect(c.categories[0]).toBe('Office');
    expect(c.categories).toContain('Travel');
    expect(c.suppliers).toEqual(['A host']);
  });

  it('finds entries by words and by amount', async () => {
    expect((await listEntries({ q: 'hosting' })).total).toBe(1);
    expect((await listEntries({ q: '3,200' })).total).toBe(1);
    expect((await listEntries({ partner: 'bilal' })).total).toBe(2);
  });

  it('writes a spreadsheet that Excel cannot be tricked by', async () => {
    await createEntry(owner, f({ kind: 'cost', what: '=HYPERLINK("http://x")', amount: '1', from: 'dev', category: 'Office' }));
    const csv = await moneyCsv();
    expect(csv.split('\r\n')[0]).toContain('No,Date,Type');
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")"`);
  });

  it('removes a file for good reasons only', async () => {
    const id = (await listFiles()).files[0].id;
    await expect(removeFile(claude, id)).rejects.toThrow('Only the owner');
    await removeFile(owner, id);
    expect(await getFile(id)).toBeNull();
    expect(await readBytes(id, 'full')).toBeNull();
  });
});

describe('partners', () => {
  it('understands names the way people write them', async () => {
    const list = await listPartners();
    expect(resolveParty('Bilal Example', list)).toBe('partner:bilal');
    expect(resolveParty('BANK', list)).toBe('bank');
    expect(resolveParty('Example', list)).toBeUndefined();
  });

  it('changes shares only as a set of 100%, and only for the owner', async () => {
    await expect(setShares(claude, { asha: '40' })).rejects.toThrow('Only the owner');
    await expect(setShares(partner, { asha: '40' })).rejects.toThrow('Only the owner');
    await expect(setShares(owner, { asha: '40' })).rejects.toThrow('add up to 90%');
    await setShares(owner, { asha: '45', esha: '10' });
    expect((await listPartners()).map((p) => p.share_bp)).toEqual([4500, 2000, 1500, 1000, 1000]);
  });

  it('keeps project fees with the owner too', async () => {
    const id = await createProject(claude, f({ name: 'Small job' }));
    await expect(updateProject(claude, id, f({ work_fee: '30' }, true))).rejects.toThrow('Only the owner');
    await updateProject(claude, id, f({ status: 'delivered' }, true));
    expect((await getProject(id))!.status).toBe('delivered');
  });

  it('counts votes by share', async () => {
    const id = await createDecision(owner, f({ title: 'Buy a printer', big: 'on' }));
    await castVote(partner, id, f({ vote: 'yes' }));
    await expect(castVote(partner, id, f({ partner_id: 'asha', vote: 'yes' }))).rejects.toThrow('only answer for yourself');
    await expect(castVote(claude, id, f({ partner_id: 'dev', vote: 'yes' }))).rejects.toThrow('Say how');
    await castVote(claude, id, f({ partner_id: 'dev', vote: 'yes', how: 'WhatsApp' }));
    const list = await listPartners();
    let d = (await listDecisions()).find((x) => x.id === id)!;
    expect(tally(d, list)).toMatchObject({ yes_bp: 3000, no_bp: 0, state: 'open' });
    await castVote(owner, id, f({ vote: 'yes' }));
    d = (await listDecisions()).find((x) => x.id === id)!;
    expect(tally(d, list)).toMatchObject({ yes_bp: 7500, state: 'agreed' });
    await castVote(owner, id, f({ vote: 'no' }));
    d = (await listDecisions()).find((x) => x.id === id)!;
    expect(tally(d, list).state).toBe('refused');
  });
});
