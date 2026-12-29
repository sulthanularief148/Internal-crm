import { PanelError } from '@/lib/fields';
import { readBody, serve } from '@/server/api';
import { FILE_ROLES, sniff, type FileRole } from '@/server/files';
import { importState, rowCounts, runImport, type Bundle } from '@/server/importer';
import { giveBackLink, openLink, useLink } from '@/server/links';
import { addProof } from '@/server/money';
import { shrink } from '@/server/shrink';

export const maxDuration = 60;

const MAX = 4.4 * 1024 * 1024;
const ENDING: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };

/**
 * Takes one file at a private address made by photo_link or import_link. The
 * address itself is the permission, so it works once and only for minutes.
 */
async function take(req: Request, { params }: { params: Promise<{ token: string }> }) {
  return serve(async () => {
    const link = await openLink((await params).token);
    const body = await readBody(req, MAX);
    if (!body.length) throw new PanelError('The file is empty');

    if (link.use.for === 'import') {
      if (!(await importState()).open) throw new PanelError('The import is closed', 403);
      let bundle: Bundle;
      try {
        bundle = JSON.parse(body.toString('utf8')) as Bundle;
      } catch {
        throw new PanelError('That file is not valid JSON');
      }
      // Sending the same records again adds nothing, so this address may be used more than once.
      return { saved: true, added: await runImport(link.actor, bundle), now_in_the_panel: await rowCounts() };
    }

    const mime = sniff(body, 'photo');
    if (!mime || !ENDING[mime]) throw new PanelError('Send a JPG, PNG, WebP or PDF', 415);
    const { entry_id, role, part_only, title } = link.use;
    const upload = mime === 'application/pdf' ? { bytes: body } : await shrink(body);
    await useLink(link.id);
    try {
      await addProof(
        link.actor, entry_id,
        [{ role: (FILE_ROLES as readonly string[]).includes(role) ? (role as FileRole) : 'other', upload: { name: `${title ?? role}.${ENDING[mime]}`, ...(title ? { title } : {}), ...upload } }],
        { partOnly: part_only },
      );
    } catch (err) {
      await giveBackLink(link.id);
      throw err;
    }
    return { saved: true };
  });
}

export { take as POST, take as PUT };
