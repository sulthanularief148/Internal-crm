import 'server-only';
import { createHash } from 'node:crypto';
import { PanelError } from '@/lib/fields';
import { must, record, type Actor } from './actor';
import { newId, now, one, query, tx, type Db } from './db';

export interface FileInfo {
  id: string;
  title: string;
  detail: string | null;
  name: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  /** Which sizes are stored: full, view (a picture of a PDF) and thumb. */
  variants: string;
  source_url: string | null;
  is_copy: number;
  created_by: string;
  created_at: string;
}

export type FileRole = 'bill' | 'payment' | 'other';
export const FILE_ROLES = ['bill', 'payment', 'other'] as const;
export type AttachTarget = 'entry' | 'decision' | 'enquiry' | 'lead' | 'project';

export interface AttachedFile extends FileInfo {
  target_id: string;
  role: FileRole;
}

/** Vercel refuses requests above 4.5 MB, so stop a little before that. */
export const MAX_FILE = 4 * 1024 * 1024;

const COLUMNS = `f.id, f.title, f.detail, f.name, f.mime, f.size, f.width, f.height, f.variants, f.source_url, f.is_copy, f.created_by, f.created_at`;

/** Works out what a file really is from its first bytes, not from its name. */
export function sniff(bytes: Buffer, name: string): string | null {
  const hex = bytes.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'image/jpeg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'image/png';
  if (hex.startsWith('52494646') && bytes.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  if (bytes.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (hex.startsWith('504b0304')) {
    if (/\.xlsx$/i.test(name)) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    if (/\.docx$/i.test(name)) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (/\.zip$/i.test(name)) return 'application/zip';
  }
  return null;
}

export interface Upload {
  name: string;
  bytes: Buffer;
  title?: string | null;
  detail?: string | null;
  width?: number | null;
  height?: number | null;
  /** A picture of the first page, for files a phone cannot show inline. */
  view?: Buffer | null;
  thumb?: Buffer | null;
  source_url?: string | null;
  is_copy?: boolean;
  import_ref?: string | null;
}

function picture(bytes: Buffer | null | undefined, max: number): { mime: string; data: Buffer } | null {
  if (!bytes?.length || bytes.length > max) return null;
  const mime = sniff(bytes, '');
  return mime?.startsWith('image/') ? { mime, data: bytes } : null;
}

export async function saveFile(db: Db, by: string, u: Upload): Promise<string> {
  if (!u.bytes.length) throw new PanelError('The file is empty');
  if (u.bytes.length > MAX_FILE) throw new PanelError('The file is larger than 4 MB. Take a photo of it instead', 413);
  const mime = sniff(u.bytes, u.name);
  if (!mime) throw new PanelError('Use a photo (JPG, PNG or WebP), a PDF, or an Excel or Word file', 415);
  const id = newId('file');
  const view = picture(u.view, MAX_FILE);
  const thumb = picture(u.thumb, 300 * 1024);
  const name = u.name.replace(/[\u0000-\u001f"\\/]/g, '_').trim().slice(-200) || 'file';
  const parts: [string, string, Buffer][] = [['full', mime, u.bytes]];
  if (view) parts.push(['view', view.mime, view.data]);
  if (thumb) parts.push(['thumb', thumb.mime, thumb.data]);
  await db.exec(
    `INSERT INTO wf_files (id, title, detail, name, mime, size, sha, width, height, variants, source_url, is_copy, import_ref, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, (u.title?.trim() || name).slice(0, 255), u.detail?.trim().slice(0, 500) || null, name, mime, u.bytes.length,
      createHash('sha256').update(u.bytes).digest('hex'), u.width ?? null, u.height ?? null, parts.map((p) => p[0]).join(','),
      u.source_url ?? null, u.is_copy ? 1 : 0, u.import_ref ?? null, by.slice(0, 120), now(),
    ],
  );
  for (const [variant, type, data] of parts) {
    await db.exec('INSERT INTO wf_blobs (file_id, variant, mime, data) VALUES (?, ?, ?, ?)', [id, variant, type, data]);
  }
  return id;
}

export async function attach(db: Db, target: AttachTarget, targetId: string, fileId: string, role: FileRole): Promise<void> {
  await db.exec(
    `INSERT IGNORE INTO wf_attachments (target_type, target_id, file_id, role, sort)
     SELECT ?, ?, ?, ?, COALESCE(MAX(sort), 0) + 1 FROM wf_attachments WHERE target_type = ? AND target_id = ?`,
    [target, targetId, fileId, role, target, targetId],
  );
}

export async function filesOf(target: AttachTarget, ids: string[]): Promise<Map<string, AttachedFile[]>> {
  const out = new Map<string, AttachedFile[]>();
  if (!ids.length) return out;
  const rows = await query<AttachedFile>(
    `SELECT a.target_id, a.role, ${COLUMNS} FROM wf_attachments a JOIN wf_files f ON f.id = a.file_id
     WHERE a.target_type = ? AND a.target_id IN (${ids.map(() => '?').join(', ')}) AND f.deleted_at IS NULL
     ORDER BY a.sort`,
    [target, ...ids],
  );
  for (const r of rows) out.set(r.target_id, [...(out.get(r.target_id) ?? []), r]);
  return out;
}

export interface FileUse {
  file_id: string;
  role: FileRole;
  target_type: AttachTarget;
  target_id: string;
  no: number | null;
  what: string | null;
  amount: number | null;
}

/** Stored proofs with the entries each one belongs to, newest first. "loose" lists those not matched to anything yet. */
export async function listFiles(opts: { limit?: number; offset?: number; loose?: boolean } = {}): Promise<{ files: (FileInfo & { uses: FileUse[] })[]; total: number }> {
  const limit = Math.min(Math.max(1, opts.limit ?? 60), 200);
  const offset = Math.max(0, opts.offset ?? 0);
  // What customers send with an enquiry stays with that enquiry.
  const used = 'SELECT 1 FROM wf_attachments a WHERE a.file_id = f.id';
  const w = `f.deleted_at IS NULL AND ${opts.loose ? `NOT EXISTS (${used})` : `EXISTS (${used} AND a.target_type IN ('entry', 'decision', 'project'))`}`;
  const [files, count] = await Promise.all([
    query<FileInfo>(`SELECT ${COLUMNS} FROM wf_files f WHERE ${w} ORDER BY f.created_at DESC, f.id LIMIT ${limit} OFFSET ${offset}`),
    query<{ n: number }>(`SELECT COUNT(*) n FROM wf_files f WHERE ${w}`),
  ]);
  const uses = files.length
    ? await query<FileUse>(
        `SELECT a.file_id, a.role, a.target_type, a.target_id, e.no, COALESCE(e.what, d.title) what, e.amount
         FROM wf_attachments a
         LEFT JOIN wf_entries e ON a.target_type = 'entry' AND e.id = a.target_id AND e.cancelled_at IS NULL
         LEFT JOIN wf_decisions d ON a.target_type = 'decision' AND d.id = a.target_id
         WHERE a.file_id IN (${files.map(() => '?').join(', ')}) ORDER BY e.no`,
        files.map((f) => f.id),
      )
    : [];
  return { files: files.map((f) => ({ ...f, uses: uses.filter((u) => u.file_id === f.id) })), total: count[0].n };
}

export async function getFile(id: string): Promise<FileInfo | null> {
  return one<FileInfo>(`SELECT ${COLUMNS} FROM wf_files f WHERE f.id = ? AND f.deleted_at IS NULL`, [id]);
}

/** The bytes of a file. Falls back to the original when a size is not stored. */
export async function readBytes(id: string, variant: 'full' | 'view' | 'thumb'): Promise<{ mime: string; data: Buffer; name: string } | null> {
  const rows = await query<{ variant: string; mime: string; data: Buffer; name: string }>(
    `SELECT b.variant, b.mime, b.data, f.name FROM wf_blobs b JOIN wf_files f ON f.id = b.file_id
     WHERE b.file_id = ? AND f.deleted_at IS NULL AND b.variant = ?`,
    [id, variant],
  );
  if (rows[0]) return rows[0];
  if (variant === 'thumb') return readBytes(id, 'view');
  if (variant === 'view') return readBytes(id, 'full');
  return null;
}

/** Stores a photo or PDF that has not been matched to a bill yet. */
export async function dropFile(actor: Actor, u: Upload): Promise<string> {
  return tx(async (db) => {
    const id = await saveFile(db, actor.name, u);
    await record(db, actor, { kind: 'added', target_type: 'file', target_id: id, summary: `Added a file: ${u.title?.trim() || u.name}` });
    return id;
  });
}

export async function removeFile(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  const file = await getFile(id);
  if (!file) throw new PanelError('That file was not found', 404);
  await tx(async (db) => {
    await db.exec('UPDATE wf_files SET deleted_at = ? WHERE id = ?', [now(), id]);
    await record(db, actor, { kind: 'removed', target_type: 'file', target_id: id, summary: `Removed the file ${file.title}` });
  });
}

export async function restoreFile(actor: Actor, id: string): Promise<void> {
  must(actor, 'remove');
  await tx(async (db) => {
    const r = await db.exec('UPDATE wf_files SET deleted_at = NULL WHERE id = ?', [id]);
    if (!r.changed) throw new PanelError('That file was not found', 404);
    await record(db, actor, { kind: 'restored', target_type: 'file', target_id: id, summary: 'Brought back a file' });
  });
}
