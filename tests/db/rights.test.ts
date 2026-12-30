import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Actor } from '@/server/actor';
import { backup } from '@/server/backup';
import * as blogs from '@/server/blogs';
import { one, query } from '@/server/db';
import * as enquiries from '@/server/enquiries';
import * as files from '@/server/files';
import * as importer from '@/server/importer';
import * as keys from '@/server/keys';
import * as leads from '@/server/leads';
import { makeLink } from '@/server/links';
import * as money from '@/server/money';
import { allow } from '@/server/oauth';
import { runOperation } from '@/server/operations';
import * as partners from '@/server/partners';
import * as projects from '@/server/projects';
import { saveTargets } from '@/server/settings';
import { insertSubscriber, removeSubscriber } from '@/server/subscribers';
import * as tasks from '@/server/tasks';
import * as users from '@/server/users';
import { saveWeek } from '@/server/weeks';
import { addLogins, addPartners, f, freshDatabase, JPG, owner, partner, PNG } from './setup';

/**
 * A partner's login sees everything and changes nothing. Every service that
 * changes something is tried here twice with the same input: a partner is
 * refused and nothing in the database moves, and for the owner it works.
 */

freshDatabase();

const POST = {
  title: 'How to plan a shop website', category: 'engineering', summary: 'A short guide.', author: 'WebFarm Technovate', read_time: '5 min read',
  sections: JSON.stringify([{ subtitle: 'Start', text: 'Begin with the products.', image_url: '' }]),
};
const row = (slug: string) => ({ ...POST, slug, banner_url: null, seo_keywords: null, meta_description: null });
const photo = (name: string) => ({ name, bytes: JPG, thumb: PNG, width: 900, height: 1600 });
const bill = (what: string) => f({ kind: 'cost', what, amount: '400', from: 'asha', category: 'Office' });
const visitor = (name: string) => enquiries.insertEnquiry({ name, email: `${name.toLowerCase()}@example.com`, service_required: 'Website', description: 'We need a site.', budget: 'Not sure' });
const ask = { client_id: 'https://claude.ai/oauth/claude-client', redirect_uri: 'https://claude.ai/api/mcp/auth_callback', code_challenge: 'c'.repeat(43), state: null, resource: null };

const is = {} as Record<'lead' | 'task' | 'entry' | 'proof' | 'file' | 'decision' | 'project' | 'login' | 'key', string> & Record<'enquiry' | 'spam' | 'subscriber' | 'post' | 'extra' | 'draft' | 'old', number>;

beforeAll(async () => {
  await addPartners();
  await addLogins();
  is.lead = await leads.createLead(owner, f({ company: 'Blue Kite' }));
  is.task = await tasks.createTask(owner, f({ title: 'Send the report' }));
  is.entry = (await money.createEntry(owner, bill('Company seal'), [{ role: 'bill', upload: photo('seal.jpg') }])).id;
  is.proof = (await money.getEntry(is.entry))!.files[0].id;
  is.file = await files.dropFile(owner, photo('loose.jpg'));
  is.decision = await partners.createDecision(owner, f({ title: 'Buy a printer?' }));
  is.project = await projects.createProject(owner, f({ name: 'Kite website' }));
  is.enquiry = (await visitor('Farah')).id;
  is.spam = (await visitor('Zed')).id;
  await insertSubscriber({ name: 'Esha', email: 'esha@example.com', gdpr_consent: true });
  is.subscriber = (await one<{ id: number }>('SELECT id FROM subscribers'))!.id;
  is.post = (await blogs.insertPost(owner, row('first'))).id;
  is.extra = (await blogs.insertPost(owner, row('second'))).id;
  is.draft = await blogs.insertDraft(owner, { ...row('third'), source: 'manual' });
  is.old = await blogs.insertDraft(owner, { ...row('fourth'), source: 'manual' });
  is.login = (await users.inviteUser(owner, f({ email: 'chitra@example.com', partner_id: 'chitra' }))).id;
  is.key = (await keys.createKey(owner, f({ name: 'Morning check' }))).id;
});

const TRY: Record<string, (who: Actor) => Promise<unknown>> = {
  'leads.createLead': (who) => leads.createLead(who, f({ company: 'Green Lamp' })),
  'leads.updateLead': (who) => leads.updateLead(who, is.lead, f({ city: 'Madurai' }, true)),
  'leads.logTouch': (who) => leads.logTouch(who, is.lead, f({ kind: 'call', result: 'talked' })),
  'leads.removeLead': (who) => leads.removeLead(who, is.lead),
  'leads.restoreLead': (who) => leads.restoreLead(who, is.lead),

  'tasks.createTask': (who) => tasks.createTask(who, f({ title: 'Order the seal' })),
  'tasks.updateTask': (who) => tasks.updateTask(who, is.task, f({ status: 'done' }, true)),
  'tasks.removeTask': (who) => tasks.removeTask(who, is.task),
  'tasks.restoreTask': (who) => tasks.restoreTask(who, is.task),

  'money.createEntry': (who) => money.createEntry(who, bill('Paper'), [{ role: 'bill', upload: photo('paper.jpg') }]),
  'money.updateEntry': (who) => money.updateEntry(who, is.entry, f({ amount: '450' }, true)),
  'money.addProof': (who) => money.addProof(who, is.entry, [{ role: 'payment', upload: photo('paid.jpg') }]),
  'money.detachProof': (who) => money.detachProof(who, is.entry, is.proof),
  'money.cancelEntry': (who) => money.cancelEntry(who, is.entry, 'Typed in twice'),
  'money.restoreEntry': (who) => money.restoreEntry(who, is.entry),

  'files.dropFile': (who) => files.dropFile(who, photo('another.jpg')),
  'files.removeFile': (who) => files.removeFile(who, is.file),
  'files.restoreFile': (who) => files.restoreFile(who, is.file),

  'partners.createPartner': (who) => partners.createPartner(who, f({ name: 'Farid' })),
  'partners.setShares': (who) => partners.setShares(who, { asha: '49', bilal: '21' }),
  'partners.createDecision': (who) => partners.createDecision(who, f({ title: 'Open a bank account?' })),
  'partners.castVote': (who) => partners.castVote(who, is.decision, f({ vote: 'yes' })),
  'partners.removeDecision': (who) => partners.removeDecision(who, is.decision),

  'projects.createProject': (who) => projects.createProject(who, f({ name: 'Shop for a baker' })),
  'projects.updateProject': (who) => projects.updateProject(who, is.project, f({ client: 'Blue Kite' }, true)),
  'projects.removeProject': (who) => projects.removeProject(who, is.project),
  'projects.restoreProject': (who) => projects.restoreProject(who, is.project),

  'weeks.saveWeek': (who) => saveWeek(who, '2026-12-21', f({ touches: '5' })),
  'settings.saveTargets': (who) => saveTargets(who, f({ touches: '50' })),

  'enquiries.updateEnquiry': (who) => enquiries.updateEnquiry(who, is.enquiry, f({ status: 'Contacted' }, true)),
  'enquiries.addEnquiryNote': (who) => enquiries.addEnquiryNote(who, is.enquiry, f({ note: 'Called them' })),
  'enquiries.enquiryToPipeline': (who) => enquiries.enquiryToPipeline(who, is.enquiry),
  'enquiries.removeEnquiry': (who) => enquiries.removeEnquiry(who, is.spam),
  'subscribers.removeSubscriber': (who) => removeSubscriber(who, is.subscriber),

  'blogs.insertPost': (who) => blogs.insertPost(who, row('fifth')),
  'blogs.publishPost': (who) => blogs.publishPost(who, f(POST)),
  'blogs.updatePost': (who) => blogs.updatePost(who, is.post, f({ ...POST, title: 'How to plan any website' })),
  'blogs.patchPost': (who) => blogs.patchPost(who, is.post, { author: 'Asha' }),
  'blogs.unpublishPost': (who) => blogs.unpublishPost(who, is.post),
  'blogs.deletePost': (who) => blogs.deletePost(who, is.extra),
  'blogs.insertDraft': (who) => blogs.insertDraft(who, { ...row('sixth'), source: 'manual' }),
  'blogs.saveDraft': (who) => blogs.saveDraft(who, f(POST), is.draft),
  'blogs.publishDraft': (who) => blogs.publishDraft(who, is.draft),
  'blogs.discardDraft': (who) => blogs.discardDraft(who, is.old),

  'importer.closeImport': (who) => importer.closeImport(who),
  'importer.openImport': (who) => importer.openImport(who),
  'importer.runImport': (who) => importer.runImport(who, { format: 'webfarm-panel/1', tasks: [{ ref: 't1', title: 'From the old sheet' }] }),
  'backup.backup': (who) => backup(who),

  'users.inviteUser': (who) => users.inviteUser(who, f({ email: 'dev@example.com', partner_id: 'dev' })),
  'users.renewInvite': (who) => users.renewInvite(who, is.login),
  'users.renameUser': (who) => users.renameUser(who, f({ name: 'Someone else' })),
  'users.saveWhoIAm': (who) => users.saveWhoIAm(who, 'esha'),
  'users.setUserActive': (who) => users.setUserActive(who, is.login, false),
  'keys.createKey': (who) => keys.createKey(who, f({ name: 'Mine' })),
  'keys.revokeKey': (who) => keys.revokeKey(who, is.key),
  'oauth.allow': (who) => allow(who, ask),
  'links.makeLink': (who) => makeLink(who, { for: 'proof', entry_id: is.entry, role: 'bill' }),
  'operations.runOperation': (who) => runOperation(who, 'add_task', { title: 'Call the lawyer' }, 'https://panel.example.com'),
};

async function everything(): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {};
  for (const { t } of await query<{ t: string }>('SELECT table_name t FROM information_schema.tables WHERE table_schema = DATABASE()')) out[t] = await query(`SELECT * FROM \`${t}\``);
  return out;
}

describe('a login that is only for looking', () => {
  it('is tried on every service that takes the person who asks', () => {
    const dir = path.resolve(import.meta.dirname, '../../src/server');
    const found = readdirSync(dir).filter((file) => file !== 'actor.ts').flatMap((file) =>
      [...readFileSync(path.join(dir, file), 'utf8').matchAll(/export (?:async )?function (\w+)\(\s*actor: Actor/g)].map((m) => `${file.replace('.ts', '')}.${m[1]}`));
    expect(Object.keys(TRY).sort()).toEqual(found.sort());
  });

  it.each(Object.entries(TRY))('cannot use %s, and the owner can', async (_name, run) => {
    const before = await everything();
    await expect(run(partner)).rejects.toMatchObject({ status: 403, message: expect.stringMatching(/^Only the owner can /) });
    expect(await everything()).toEqual(before);
    await run(owner);
  });
});
