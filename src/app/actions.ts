'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { insidePath } from '@/lib/address';
import { Fields, PanelError } from '@/lib/fields';
import type { Result } from '@/lib/result';
import { andList, plural, sentence } from '@/lib/words';
import { act, actForMyself } from '@/server/act';
import { can } from '@/server/actor';
import * as blogs from '@/server/blogs';
import * as enquiries from '@/server/enquiries';
import * as files from '@/server/files';
import * as importer from '@/server/importer';
import * as keys from '@/server/keys';
import * as leads from '@/server/leads';
import * as money from '@/server/money';
import * as partners from '@/server/partners';
import * as projects from '@/server/projects';
import { clientIp, endSession, startSession } from '@/server/session';
import * as settings from '@/server/settings';
import * as subscribers from '@/server/subscribers';
import * as tasks from '@/server/tasks';
import { readUploads } from '@/server/uploads';
import * as users from '@/server/users';
import * as weeks from '@/server/weeks';

/** Text fields of a form. An edit form only changes the fields it shows. */
const read = (form: FormData, partial = false) => Fields.fromForm(form, { partial });
const idOf = (form: FormData, key = 'id') => String(form.get(key) ?? '');

// ── Signing in ──────────────────────────────────────────────────

export async function signIn(form: FormData): Promise<Result> {
  try {
    const user = await users.signIn(String(form.get('email') ?? ''), String(form.get('password') ?? ''), await clientIp());
    await startSession(user);
  } catch (err) {
    if (err instanceof PanelError) return { ok: false, message: err.message, at: Date.now() };
    console.error('Sign-in failed:', err);
    return { ok: false, message: 'The panel could not reach its database. Try again in a minute', at: Date.now() };
  }
  redirect(insidePath(form.get('next')));
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect('/login');
}

export async function acceptInvite(form: FormData): Promise<Result> {
  try {
    const password = String(form.get('password') ?? '');
    if (password !== String(form.get('again') ?? '')) throw new PanelError('The two passwords are not the same', 400, { again: 'Not the same' });
    const user = await users.acceptInvite(String(form.get('token') ?? ''), password, await clientIp());
    await startSession(user);
  } catch (err) {
    if (err instanceof PanelError) return { ok: false, message: err.message, fields: err.fields, at: Date.now() };
    console.error('Invite failed:', err);
    return { ok: false, message: 'That did not work. Try again in a minute', at: Date.now() };
  }
  redirect('/');
}

export async function setTheme(theme: 'auto' | 'light' | 'dark'): Promise<void> {
  const jar = await cookies();
  if (theme === 'auto') jar.delete('wf_theme');
  else jar.set('wf_theme', theme === 'dark' ? 'dark' : 'light', { path: '/', maxAge: 400 * 86_400, sameSite: 'lax' });
}

// ── Pipeline ────────────────────────────────────────────────────

export async function saveLead(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const id = idOf(form);
    if (id) {
      await leads.updateLead(actor, id, read(form, true));
      return { id, message: 'Saved' };
    }
    return { id: await leads.createLead(actor, read(form)), message: 'Company added' };
  });
}

export async function saveTouch(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const id = idOf(form);
    if (!id) throw new PanelError('Choose the company first', 400, { id: 'Choose the company first' });
    await leads.logTouch(actor, id, read(form));
    return { id, message: form.get('kind') === 'note' ? 'Note saved' : 'Logged' };
  });
}

export async function moveLead(id: string, stage: string): Promise<Result> {
  return act(async (actor) => {
    await leads.updateLead(actor, id, new Fields({ stage }, { partial: true }));
    return `Moved to ${stage}`;
  });
}

export async function removeLead(id: string): Promise<Result> {
  return act(async (actor) => {
    await leads.removeLead(actor, id);
    return 'Removed from the pipeline';
  });
}

export async function restoreLead(id: string): Promise<Result> {
  return act(async (actor) => {
    await leads.restoreLead(actor, id);
    return 'Back in the pipeline';
  });
}

// ── Tasks ───────────────────────────────────────────────────────

export async function saveTask(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const id = idOf(form);
    if (id) {
      await tasks.updateTask(actor, id, read(form, true));
      return { id, message: 'Task saved' };
    }
    return { id: await tasks.createTask(actor, read(form)), message: 'Task added' };
  });
}

export async function setTaskStatus(id: string, status: string): Promise<Result> {
  return act(async (actor) => tasks.updateTask(actor, id, new Fields({ status }, { partial: true })));
}

export async function removeTask(id: string): Promise<Result> {
  return act(async (actor) => {
    await tasks.removeTask(actor, id);
    return 'Task removed';
  });
}

// ── Money ───────────────────────────────────────────────────────

const PROOF_FIELDS = [
  { name: 'bill', role: 'bill' },
  { name: 'payment', role: 'payment' },
] as const;

export async function saveEntry(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const id = idOf(form);
    const uploads = await readUploads(form, [...PROOF_FIELDS]);
    if (id) {
      await money.updateEntry(actor, id, read(form, true));
      if (uploads.length) await money.addProof(actor, id, uploads);
      return { id, message: 'Entry saved' };
    }
    // A photo that is already in Receipts can be used for the new entry too.
    const kept = String(form.get('file_id') ?? '');
    const made = await money.createEntry(actor, read(form), uploads);
    if (kept) await money.addProof(actor, made.id, [{ role: 'bill', file_id: kept }]);
    return { id: String(made.no), message: 'Saved in the money log' };
  });
}

export async function addProof(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const uploads = await readUploads(form, [...PROOF_FIELDS, { name: 'other', role: 'other' }]);
    const kept = String(form.get('file_id') ?? '');
    const role = String(form.get('role') ?? 'bill');
    if (kept && !files.FILE_ROLES.includes(role as files.FileRole)) throw new PanelError('Choose what it proves');
    await money.addProof(actor, idOf(form), [...uploads, ...(kept ? [{ role: role as files.FileRole, file_id: kept }] : [])], { partOnly: form.get('part') === 'on' });
    return 'Proof added';
  });
}

export async function detachProof(entryId: string, fileId: string): Promise<Result> {
  return act(async (actor) => {
    await money.detachProof(actor, entryId, fileId);
    return 'Taken off this entry. The file is still in Receipts';
  });
}

export async function cancelEntry(id: string, reason: string): Promise<Result> {
  return act(async (actor) => {
    await money.cancelEntry(actor, id, reason);
    return 'Entry cancelled';
  });
}

export async function restoreEntry(id: string): Promise<Result> {
  return act(async (actor) => {
    await money.restoreEntry(actor, id);
    return 'Entry brought back';
  });
}

export async function dropFiles(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const uploads = await readUploads(form, [{ name: 'photo', role: 'other' }]);
    if (!uploads.length) throw new PanelError('Choose a photo or a file');
    const title = String(form.get('title') ?? '').trim();
    let last = '';
    for (const u of uploads) last = await files.dropFile(actor, { ...u.upload, title: title || null });
    return { id: last, message: uploads.length === 1 ? 'Kept in Receipts' : `${uploads.length} files kept in Receipts` };
  });
}

export async function removeFile(id: string): Promise<Result> {
  return act(async (actor) => {
    await files.removeFile(actor, id);
    return 'File removed';
  });
}

// ── Partners and projects ───────────────────────────────────────

export async function saveShares(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const shares: Record<string, unknown> = {};
    const capital: Record<string, number | null> = {};
    const f = read(form);
    for (const key of form.keys()) {
      if (key.startsWith('share_')) shares[key.slice(6)] = form.get(key);
      if (key.startsWith('capital_')) capital[key.slice(8)] = f.money(key, { label: 'Capital' }) ?? 0;
    }
    f.done();
    await partners.setShares(actor, shares, capital);
    return 'Shares saved';
  });
}

export async function savePartner(form: FormData): Promise<Result> {
  return act(async (actor) => ({ id: await partners.createPartner(actor, read(form)), message: 'Partner added' }));
}

export async function askPartners(form: FormData): Promise<Result> {
  return act(async (actor) => ({ id: await partners.createDecision(actor, read(form)), message: 'Question added' }));
}

export async function vote(form: FormData): Promise<Result> {
  return act(async (actor) => {
    await partners.castVote(actor, idOf(form), read(form));
    return 'Answer saved';
  });
}

export async function removeDecision(id: string): Promise<Result> {
  return act(async (actor) => {
    await partners.removeDecision(actor, id);
    return 'Question removed';
  });
}

export async function saveProject(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const id = idOf(form);
    if (id) {
      await projects.updateProject(actor, id, read(form, true));
      return { id, message: 'Project saved' };
    }
    return { id: await projects.createProject(actor, read(form)), message: 'Project added' };
  });
}

export async function removeProject(id: string): Promise<Result> {
  return act(async (actor) => {
    await projects.removeProject(actor, id);
    return 'Project removed';
  });
}

// ── Weekly numbers and settings ─────────────────────────────────

export async function saveWeek(form: FormData): Promise<Result> {
  return act(async (actor) => {
    await weeks.saveWeek(actor, idOf(form, 'week'), read(form));
    return 'Week saved';
  });
}

export async function saveTargets(form: FormData): Promise<Result> {
  return act(async (actor) => {
    await settings.saveTargets(actor, read(form));
    return 'Targets saved';
  });
}

export async function inviteUser(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const { id, token } = await users.inviteUser(actor, read(form));
    return { id, data: token };
  });
}

export async function renewInvite(id: string): Promise<Result> {
  return act(async (actor) => ({ data: (await users.renewInvite(actor, id)).token }));
}

export async function setUserActive(id: string, active: boolean): Promise<Result> {
  return act(async (actor) => {
    await users.setUserActive(actor, id, active);
    return active ? 'Login turned on' : 'Login turned off';
  });
}

export async function saveMyName(form: FormData): Promise<Result> {
  return act(async (actor) => {
    await users.renameUser(actor, read(form));
    return 'Saved';
  });
}

export async function saveWhoIAm(partnerId: string): Promise<Result> {
  return act(async (actor) => {
    await users.saveWhoIAm(actor, partnerId);
    return 'Saved. The panel fills in your name from now on';
  });
}

export async function changePassword(form: FormData): Promise<Result> {
  return actForMyself(async (user) => {
    const next = String(form.get('next') ?? '');
    if (next !== String(form.get('again') ?? '')) throw new PanelError('The two new passwords are not the same', 400, { again: 'Not the same' });
    await startSession(await users.changePassword(user, String(form.get('current') ?? ''), next));
    return 'Password changed. Other devices are signed out';
  });
}

export async function signOutOthers(): Promise<Result> {
  return actForMyself(async (user) => {
    await users.signOutEverywhere(user.id);
    await startSession({ ...user, session_v: user.session_v + 1 });
    return 'Signed out on every other device';
  });
}

export async function createKey(form: FormData): Promise<Result> {
  return act(async (actor) => ({ data: (await keys.createKey(actor, read(form))).key }));
}

export async function revokeKey(id: string): Promise<Result> {
  return act(async (actor) => {
    await keys.revokeKey(actor, id);
    return 'Turned off';
  });
}

export async function setImportOpen(open: boolean): Promise<Result> {
  return act(async (actor) => {
    if (open) await importer.openImport(actor);
    else await importer.closeImport(actor);
    return open ? 'Import opened' : 'Import closed';
  });
}

/** Reads a file of records made for this panel. Nothing already here changes. */
export async function importRecords(form: FormData): Promise<Result> {
  return act(async (actor) => {
    if (!can(actor, 'setup')) throw new PanelError('Only the owner can bring in records', 403);
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) throw new PanelError('Choose the file first', 400, { file: 'Choose the file first' });
    let bundle: importer.Bundle;
    try {
      bundle = JSON.parse(await file.text()) as importer.Bundle;
    } catch {
      throw new PanelError('That is not a WebFarm panel file', 400, { file: 'That is not a WebFarm panel file' });
    }
    const counts = Object.entries(await importer.runImport(actor, bundle));
    const added = counts.filter(([, c]) => c.added).map(([k, c]) => `${c.added} ${k}`);
    const kept = counts.reduce((n, [, c]) => n + c.already, 0);
    return { message: added.length ? 'Records brought in' : 'Nothing new in that file', data: `${added.length ? `Added ${andList(added)}.` : 'Nothing was added.'}${kept ? ` ${sentence(plural(kept, 'row was', 'rows were'))} already here and did not change.` : ''}` };
  });
}

// ── Website ─────────────────────────────────────────────────────

export async function saveEnquiry(form: FormData): Promise<Result> {
  return act(async (actor) => {
    await enquiries.updateEnquiry(actor, Number(idOf(form)), read(form, true));
    return 'Enquiry saved';
  });
}

export async function addEnquiryNote(form: FormData): Promise<Result> {
  return act(async (actor) => {
    await enquiries.addEnquiryNote(actor, Number(idOf(form)), read(form));
    return 'Note saved';
  });
}

export async function enquiryToPipeline(id: number): Promise<Result> {
  return act(async (actor) => {
    const { id: lead, known } = await enquiries.enquiryToPipeline(actor, id);
    return { id: lead, message: known ? 'Already in the pipeline. The enquiry is noted there, to answer today' : 'Added to the pipeline, to answer today' };
  });
}

export async function removeEnquiry(id: number): Promise<Result> {
  return act(async (actor) => {
    await enquiries.removeEnquiry(actor, id);
    return 'Enquiry removed for good';
  });
}

export async function removeSubscriber(id: number): Promise<Result> {
  return act(async (actor) => {
    await subscribers.removeSubscriber(actor, id);
    return 'Subscriber removed';
  });
}

export async function savePost(form: FormData): Promise<Result> {
  return act(async (actor) => {
    const how = String(form.get('how') ?? '');
    const draft = Number(form.get('draft') ?? 0) || undefined;
    const post = Number(form.get('post') ?? 0);
    if (post) {
      await blogs.updatePost(actor, post, read(form));
      return { id: String(post), message: 'Article saved. The website shows the change' };
    }
    if (how === 'publish') {
      const made = await blogs.publishPost(actor, read(form), draft);
      return { id: String(made.id), data: 'published', message: 'Published on the website' };
    }
    return { id: String(await blogs.saveDraft(actor, read(form), draft)), data: 'draft', message: 'Draft saved' };
  });
}

export async function publishDraft(id: number): Promise<Result> {
  return act(async (actor) => {
    await blogs.publishDraft(actor, id);
    return 'Published on the website';
  });
}

export async function discardDraft(id: number): Promise<Result> {
  return act(async (actor) => {
    await blogs.discardDraft(actor, id);
    return 'Draft discarded';
  });
}

export async function unpublishPost(id: number): Promise<Result> {
  return act(async (actor) => {
    await blogs.unpublishPost(actor, id);
    return 'Taken off the website. The text is kept as a draft';
  });
}
