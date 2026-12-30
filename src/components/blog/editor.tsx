'use client';

import { ArrowDown, ArrowUp, Eye, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { savePost } from '@/app/actions';
import { Drawer } from '@/components/ui/drawer';
import { ActionForm, Area, Picks, Submit, Text, useFormState } from '@/components/ui/form';
import { ARTICLE_SITE, countWords, readTime, type ArticleSection } from '@/lib/article';
import { BLOG_CATEGORIES, BLOG_CATEGORY_LABEL } from '@/lib/enquiries';

export interface ArticleValues {
  title: string;
  category: string;
  summary: string;
  banner_url: string;
  author: string;
  read_time: string;
  seo_keywords: string;
  meta_description: string;
  sections: ArticleSection[];
}

type Keyed = ArticleSection & { key: number };

const isPicture = (u: string) => /^https:\/\/\S+$/.test(u) || /^\/[^/\\]\S*$/.test(u);
const pictureUrl = (u: string) => (u.startsWith('/') ? `https://webfarmtech.com${u}` : u);

function SectionsError() {
  const { errors } = useFormState();
  return errors.sections ? <p className="error" role="alert" data-invalid="true">{errors.sections}</p> : null;
}

/** Writes and changes one article. Nothing reaches the website until it is published. */
export function Editor({ start, post, draft, mayPublish }: { start: ArticleValues; post?: number; draft?: number; mayPublish: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState(start.title);
  const [banner, setBanner] = useState(start.banner_url);
  const [google, setGoogle] = useState(start.meta_description);
  const [minutes, setMinutes] = useState(start.read_time);
  const [sections, setSections] = useState<Keyed[]>(() => (start.sections.length ? start.sections : [{ subtitle: '', text: '', image_url: '' }]).map((s, key) => ({ ...s, key })));
  const [pictures, setPictures] = useState<Set<number>>(() => new Set(start.sections.flatMap((s, i) => (s.image_url ? [i] : []))));
  const [preview, setPreview] = useState(false);
  const next = useRef(1000);
  const dirty = useRef(false);

  const words = useMemo(() => countWords(sections), [sections]);
  const guess = readTime(words);
  const change = (key: number, patch: Partial<ArticleSection>) => setSections((list) => list.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const move = (i: number, by: number) => setSections((list) => {
    const out = [...list];
    [out[i], out[i + by]] = [out[i + by], out[i]];
    return out;
  });

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  return (
    <div onInput={() => (dirty.current = true)}>
      <ActionForm
        action={savePost} hidden={{ post: post ? String(post) : null, draft: draft ? String(draft) : null }}
        onDone={(r) => {
          dirty.current = false;
          if (!post) router.replace(r.data === 'published' ? `/blog/${r.id}` : `/blog/drafts/${r.id}`);
        }}
        className="grid grid-cols-1 items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
      >
        <input type="hidden" name="sections" value={JSON.stringify(sections.map(({ subtitle, text, image_url }) => ({ subtitle, text, image_url })))} />
        <div className="space-y-6">
          <Text name="title" label="Title" className="!text-lg font-semibold" value={title} onChange={(e) => setTitle(e.target.value)} hint={`${title.length} letters. Google shows about 60.`} />
          <Area name="summary" label="Summary" hint="One or two sentences for the card on the website." defaultValue={start.summary} rows={2} />
          <fieldset className="space-y-4">
            <legend className="label !mb-3">Text</legend>
            {sections.map((s, i) => (
              <div key={s.key} className="board space-y-3 p-4">
                <div className="flex items-center gap-1">
                  <input className="input flex-1 font-semibold" value={s.subtitle} onChange={(e) => change(s.key, { subtitle: e.target.value })} placeholder={i ? 'Heading' : 'Heading (leave empty for an introduction)'} aria-label={`Heading of part ${i + 1}`} />
                  <button type="button" className="btn btn-quiet btn-icon btn-sm" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move part ${i + 1} up`}><ArrowUp /></button>
                  <button type="button" className="btn btn-quiet btn-icon btn-sm" disabled={i === sections.length - 1} onClick={() => move(i, 1)} aria-label={`Move part ${i + 1} down`}><ArrowDown /></button>
                  <button type="button" className="btn btn-quiet btn-icon btn-sm" disabled={sections.length === 1} onClick={() => setSections((l) => l.filter((x) => x.key !== s.key))} aria-label={`Remove part ${i + 1}`}><Trash2 /></button>
                </div>
                <textarea className="input" rows={6} value={s.text} onChange={(e) => change(s.key, { text: e.target.value })} placeholder="Write here. Leave an empty line between paragraphs." aria-label={`Text of part ${i + 1}`} />
                {pictures.has(s.key) || s.image_url ? (
                  <div className="flex items-start gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {isPicture(s.image_url) && <img src={pictureUrl(s.image_url)} alt="" className="h-11 w-16 flex-none rounded-lg object-cover" loading="lazy" />}
                    <input className="input flex-1" value={s.image_url} onChange={(e) => change(s.key, { image_url: e.target.value })} placeholder="https://" inputMode="url" aria-label={`Picture address for part ${i + 1}`} />
                    <button type="button" className="btn btn-quiet btn-icon" onClick={() => { change(s.key, { image_url: '' }); setPictures((p) => new Set([...p].filter((k) => k !== s.key))); }} aria-label="Take the picture off"><X /></button>
                  </div>
                ) : <button type="button" className="btn btn-quiet btn-sm" onClick={() => setPictures((p) => new Set([...p, s.key]))}><ImagePlus /> Add a picture</button>}
              </div>
            ))}
            <SectionsError />
            <button type="button" className="btn" onClick={() => setSections((l) => [...l, { subtitle: '', text: '', image_url: '', key: next.current++ }])}><Plus /> Add a part</button>
          </fieldset>
        </div>

        <div className="space-y-6 xl:sticky xl:top-6">
          <div className="board space-y-3 p-4">
            <div className="grid grid-cols-2 gap-2">
              {post ? <Submit>Save changes</Submit> : (
                <>
                  {mayPublish && <Submit name="how" value="publish" className="btn btn-main col-span-2">Publish on the website</Submit>}
                  <Submit name="how" value="draft" className={mayPublish ? 'btn' : 'btn btn-main'}>Save as draft</Submit>
                </>
              )}
              <button type="button" className="btn btn-line" onClick={() => setPreview(true)}><Eye /> Preview</button>
            </div>
            <p className="text-[0.8125rem] text-faint">{words.toLocaleString('en-IN')} words, {guess}.{!post && !mayPublish ? ' The owner publishes it.' : ''}</p>
          </div>
          <Picks name="category" label="Category" options={BLOG_CATEGORIES.map((c) => ({ value: c, label: BLOG_CATEGORY_LABEL[c] }))} defaultValue={start.category} />
          <div>
            <Text name="banner_url" label="Banner picture" optional inputMode="url" placeholder="https://" value={banner} onChange={(e) => setBanner(e.target.value)} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {isPicture(banner) && <img src={pictureUrl(banner)} alt="The banner picture" className="mt-3 aspect-[1200/630] w-full rounded-xl border border-line object-cover" />}
          </div>
          <div className="grid grid-cols-[1fr_8.5rem] gap-3">
            <Text name="author" label="Author" defaultValue={start.author} />
            <div>
              <Text name="read_time" label="Read time" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
              {minutes !== guess && <button type="button" className="link mt-1 text-[0.8125rem]" onClick={() => setMinutes(guess)}>Use {guess}</button>}
            </div>
          </div>
          <fieldset className="space-y-4 rounded-2xl bg-soft p-4">
            <legend className="sr-only">How Google shows it</legend>
            <div>
              <p className="label">How Google shows it</p>
              <div className="rounded-xl bg-surface p-3.5">
                <p className="truncate text-[0.8125rem] text-faint">webfarmtech.com/insights</p>
                <p className="line-clamp-1 text-[1.0625rem] text-[light-dark(#1a0dab,#8ab4f8)]">{title || 'The title'}</p>
                <p className="line-clamp-2 text-[0.8125rem]">{google || 'Write a description below, or Google picks a sentence by itself.'}</p>
              </div>
            </div>
            <label className="block">
              <span className="label">Description for Google</span>
              <textarea name="meta_description" className="input" rows={3} value={google} onChange={(e) => setGoogle(e.target.value)} />
              <span className={`hint block ${google.length > 160 ? '!text-warn-text' : ''}`}>{google.length} of about 155 letters</span>
            </label>
            <Text name="seo_keywords" label="Search words" optional defaultValue={start.seo_keywords} placeholder="erp for wholesalers, stock software" />
          </fieldset>
        </div>
      </ActionForm>

      <Drawer open={preview} onClose={() => setPreview(false)} title="Preview" wide>
        <article className="text-[1.0625rem] leading-relaxed">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {isPicture(banner) && <img src={pictureUrl(banner)} alt="" className="mb-6 aspect-[1200/630] w-full rounded-2xl object-cover" />}
          <h1 className="text-[1.75rem] leading-tight tracking-[-0.02em]">{title || 'The title'}</h1>
          {sections.map((s) => (
            <section key={s.key} className="mt-6">
              {s.subtitle && <h2 className="text-[1.3125rem]">{s.subtitle}</h2>}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {isPicture(s.image_url) && <img src={pictureUrl(s.image_url)} alt="" className="mt-3 w-full rounded-2xl" />}
              <p className="mt-2 whitespace-pre-line">{s.text}</p>
            </section>
          ))}
        </article>
        <p className="hint mt-8">The website uses its own fonts and spacing, so it looks a little different there. Its address starts with {ARTICLE_SITE.replace('https://', '')}.</p>
      </Drawer>
    </div>
  );
}
