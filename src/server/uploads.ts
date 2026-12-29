import 'server-only';
import { PanelError } from '@/lib/fields';
import type { FileRole, Upload } from './files';

const number = (v: FormDataEntryValue | null) => {
  const n = Number(typeof v === 'string' ? v : NaN);
  return Number.isInteger(n) && n > 0 && n < 20_000 ? n : null;
};

/** Reads the photos a form sent under "bill_0_full", "bill_0_thumb" and so on. */
export async function readUploads(form: FormData, fields: { name: string; role: FileRole }[]): Promise<{ role: FileRole; upload: Upload }[]> {
  const out: { role: FileRole; upload: Upload }[] = [];
  for (const { name, role } of fields) {
    for (let i = 0; i < 8; i++) {
      const full = form.get(`${name}_${i}_full`);
      if (!(full instanceof File) || !full.size) break;
      const thumb = form.get(`${name}_${i}_thumb`);
      out.push({
        role,
        upload: {
          name: full.name,
          bytes: Buffer.from(await full.arrayBuffer()),
          thumb: thumb instanceof File && thumb.size ? Buffer.from(await thumb.arrayBuffer()) : null,
          width: number(form.get(`${name}_${i}_w`)),
          height: number(form.get(`${name}_${i}_h`)),
        },
      });
    }
  }
  if (out.length > 8) throw new PanelError('Send 8 photos at most in one go');
  return out;
}
