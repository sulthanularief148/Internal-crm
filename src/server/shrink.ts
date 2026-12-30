import 'server-only';
import type { Upload } from './files';

/**
 * Photos sent by a program arrive as the phone took them. This makes them a
 * sensible size and adds a small one for lists, as the panel does in the
 * browser. A file it cannot read is kept as it came.
 */
export async function shrink(bytes: Buffer): Promise<Pick<Upload, 'bytes' | 'thumb' | 'width' | 'height'>> {
  try {
    const { default: sharp } = await import('sharp');
    const open = () => sharp(bytes, { limitInputPixels: 80_000_000 }).rotate();
    const meta = await sharp(bytes).metadata();
    if (!meta.width || !meta.height || !['jpeg', 'png', 'webp'].includes(meta.format ?? '')) return { bytes };
    const thumb = await open().resize(480, 480, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 72 }).toBuffer();
    if (bytes.length < 900 * 1024 && Math.max(meta.width, meta.height) <= 3200) {
      const turned = (meta.orientation ?? 1) >= 5;
      return { bytes, thumb, width: turned ? meta.height : meta.width, height: turned ? meta.width : meta.height };
    }
    const big = await open().resize(2200, 2200, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 82 }).toBuffer({ resolveWithObject: true });
    return { bytes: big.data, thumb, width: big.info.width, height: big.info.height };
  } catch {
    return { bytes };
  }
}
