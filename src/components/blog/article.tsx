import { Facts } from '@/components/ui/facts';
import type { ArticleSection } from '@/lib/article';
import { BLOG_CATEGORY_LABEL } from '@/lib/enquiries';

export const isPicture = (u: string) => /^https:\/\/\S+$/.test(u) || /^\/[^/\\]\S*$/.test(u);
export const pictureUrl = (u: string) => (u.startsWith('/') ? `https://webfarmtech.com${u}` : u);

/** An article the way a reader meets it: the banner, then every part with its picture. */
export function ArticleText({ title, banner, sections }: { title?: string; banner: string; sections: ArticleSection[] }) {
  return (
    <article className="text-[1.0625rem] leading-relaxed">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {isPicture(banner) && <img src={pictureUrl(banner)} alt="" className="mb-6 aspect-[1200/630] w-full rounded-2xl object-cover" />}
      {title && <h1 className="text-[1.75rem] leading-tight tracking-[-0.02em]">{title}</h1>}
      {sections.map((s, i) => (
        <section key={i} className="mt-6 first:mt-0">
          {s.subtitle && <h2 className="text-[1.3125rem]">{s.subtitle}</h2>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {isPicture(s.image_url) && <img src={pictureUrl(s.image_url)} alt="" className="mt-3 w-full rounded-2xl" loading="lazy" />}
          <p className="mt-2 whitespace-pre-line">{s.text}</p>
        </section>
      ))}
    </article>
  );
}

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

/** Everything the editor holds, for someone who only looks. */
export function ArticleView({ article: a }: { article: ArticleValues }) {
  const words = [['Summary', a.summary], ['Description for Google', a.meta_description], ['Search words', a.seo_keywords]].filter(([, text]) => text);
  return (
    <div className="grid grid-cols-1 items-start gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div className="max-w-[70ch]"><ArticleText banner={a.banner_url} sections={a.sections} /></div>
      <div className="space-y-6">
        <Facts items={[['Category', BLOG_CATEGORY_LABEL[a.category] ?? a.category], ['Author', a.author], ['Read time', a.read_time]]} />
        {words.map(([name, text]) => <div key={name}><h3>{name}</h3><p className="mt-1">{text}</p></div>)}
      </div>
    </div>
  );
}
