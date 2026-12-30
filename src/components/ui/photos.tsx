'use client';

import { Camera, FileText, LoaderCircle, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useFormState } from './form';

export interface Ready {
  key: string;
  name: string;
  full: Blob;
  thumb: Blob | null;
  width: number | null;
  height: number | null;
  preview: string | null;
}

const LONGEST = 2200;
/** One request can carry about 4.4 MB, photos and form together. */
export const TOTAL = 4.2 * 1024 * 1024;

function draw(img: ImageBitmap, longest: number, quality: number): Promise<{ blob: Blob; width: number; height: number }> {
  const k = Math.min(1, longest / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * k));
  const height = Math.max(1, Math.round(img.height * k));
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, width, height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, width, height);
  return new Promise((done, fail) => c.toBlob((blob) => (blob ? done({ blob, width, height }) : fail(new Error('canvas'))), 'image/jpeg', quality));
}

/** Shrinks a phone photo from several MB to a few hundred KB, still easy to read. */
export async function prepare(file: File): Promise<Ready> {
  const key = `${file.name}-${file.size}-${file.lastModified}`;
  if (file.type === 'application/pdf' || /\.(pdf|xlsx|docx)$/i.test(file.name)) {
    if (file.size > 4 * 1024 * 1024) throw new Error(`${file.name} is larger than 4 MB. Take a photo of it instead`);
    return { key, name: file.name, full: file, thumb: null, width: null, height: null, preview: null };
  }
  let img: ImageBitmap;
  try {
    img = await createImageBitmap(file);
  } catch {
    throw new Error(`${file.name || 'That file'} is not a photo this phone can read. Use a JPG, PNG or PDF`);
  }
  const small = await draw(img, 480, 0.72);
  // A screenshot that is already small keeps its sharp letters.
  const keep = file.size < 700 * 1024 && Math.max(img.width, img.height) <= 3200 && /^image\/(png|jpeg|webp)$/.test(file.type);
  const big = keep ? { blob: file as Blob, width: img.width, height: img.height } : await draw(img, LONGEST, 0.82);
  img.close();
  const name = keep ? file.name : `${(file.name || 'photo').replace(/\.[^.]+$/, '')}.jpg`;
  return { key, name, full: big.blob, thumb: small.blob, width: big.width, height: big.height, preview: URL.createObjectURL(small.blob) };
}

export function appendPhotos(form: FormData, field: string, list: Ready[]): void {
  list.forEach((p, i) => {
    form.append(`${field}_${i}_full`, p.full, p.name);
    if (p.thumb) form.append(`${field}_${i}_thumb`, p.thumb, 'thumb.jpg');
    if (p.width) form.append(`${field}_${i}_w`, String(p.width));
    if (p.height) form.append(`${field}_${i}_h`, String(p.height));
  });
}

/** Takes photos with the camera, or picks screenshots and PDFs. */
export function Photos({ name, label, hint, max = 4, initial }: { name: string; label: string; hint?: string; max?: number; initial?: Ready[] }) {
  const id = useId();
  const [list, setList] = useState<Ready[]>(initial ?? []);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const { errors } = useFormState();
  const marker = useRef<HTMLSpanElement>(null);
  const latest = useRef(list);

  useEffect(() => {
    latest.current = list;
  }, [list]);

  // The browser asks for extra parts whenever the form is read for sending.
  useEffect(() => {
    const form = marker.current?.closest('form');
    if (!form) return;
    const add = (e: FormDataEvent) => {
      e.formData.delete(`${name}_pick`);
      appendPhotos(e.formData, name, latest.current);
    };
    form.addEventListener('formdata', add);
    return () => form.removeEventListener('formdata', add);
  }, [name]);

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setProblem('');
    const next = [...latest.current];
    try {
      for (const f of Array.from(files).slice(0, max - next.length)) {
        const r = await prepare(f);
        if (!next.some((x) => x.key === r.key)) next.push(r);
      }
      if (next.reduce((n, x) => n + x.full.size, 0) > TOTAL) throw new Error('Together these are too big to send at once. Save with fewer, then add the rest');
      setList(next);
    } catch (err) {
      setProblem((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span ref={marker} className="label" id={id}>{label}</span>
      <div className="flex flex-wrap gap-3" role="group" aria-labelledby={id}>
        {list.map((p) => (
          <div key={p.key} className="relative">
            {p.preview ? (
              <span className="slip" style={{ width: 72, height: 96 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt={p.name} />
              </span>
            ) : (
              <span className="slip flex flex-col items-center justify-center gap-1 p-1 text-center text-[10px] leading-tight text-[#4f4866]" style={{ width: 72, height: 96 }}>
                <FileText className="h-5 w-5" />
                <span className="line-clamp-2 break-all">{p.name}</span>
              </span>
            )}
            <button
              type="button" aria-label={`Take off ${p.name}`} onClick={() => setList(list.filter((x) => x !== p))}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#120d20] text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {list.length < max && (
          <label className="slip slip-empty relative flex-col gap-1 text-[11px] font-medium" style={{ width: 72, height: 96 }}>
            {busy ? <LoaderCircle className="spin h-5 w-5" /> : <Camera className="h-5 w-5" />}
            {busy ? 'One moment' : 'Add'}
            <input
              type="file" name={`${name}_pick`} accept="image/*,application/pdf" multiple={max > 1} className="absolute inset-0 cursor-pointer opacity-0" aria-labelledby={id}
              onChange={(e) => {
                void pick(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>
      {problem || errors[name] ? <p className="error" role="alert">{problem || errors[name]}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}
