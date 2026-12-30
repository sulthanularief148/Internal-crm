import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ArrowLeft, Mail, MapPin, Paperclip, Phone, Sprout } from 'lucide-react';
import { PriorityChip, StatusChip } from '@/components/enquiries/chips';
import { AddNote, EnquiryState, RemoveEnquiry, ToPipeline } from '@/components/enquiries/tools';
import { Slip } from '@/components/files/slip';
import { History } from '@/components/history';
import { Page, Part } from '@/components/shell/page';
import { agoLabel, momentLabel, todayIn } from '@/lib/dates';
import { budgetOf, websiteFiles } from '@/lib/enquiries';
import { phoneLinks, webLink } from '@/lib/sales';
import { historyOf } from '@/server/activity';
import { can } from '@/server/actor';
import { getEnquiry, readNotes } from '@/server/enquiries';
import { withUser } from '@/server/session';
import { actorOf } from '@/server/users';

type Props = { params: Promise<{ id: string }> };
const load = cache((id: string) => getEnquiry(Number(id)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [, e] = await withUser(() => load(id));
  return { title: e?.name ?? 'Enquiry' };
}

export default async function EnquiryPage({ params }: Props) {
  const { id } = await params;
  const [user, [e, history]] = await withUser(() => Promise.all([load(id), historyOf('enquiry', id)]));
  if (!e) notFound();
  const phones = phoneLinks([e.country_code && e.phone && !e.phone.startsWith('+') ? e.country_code : null, e.phone].filter(Boolean).join(' '));
  const place = [e.city, e.state, e.country].filter(Boolean).join(', ');
  const web = webLink(e.existing_website);
  const notes = readNotes(e.internal_notes);
  const onWebsite = websiteFiles(e);
  const budget = budgetOf(e);
  const came = [e.utm_source && `${e.utm_source}${e.utm_medium ? ` (${e.utm_medium})` : ''}`, e.utm_campaign, e.referral_source].filter(Boolean).join(', ');
  const facts: [string, React.ReactNode][] = [
    ['Service', e.service_required], ['Budget', budget], ['Timeline', e.preferred_timeline], ['Industry', e.industry], ['Company size', e.company_size], ['Technology', e.preferred_technology],
    ['Website now', web ? <a key="w" href={web} target="_blank" rel="noopener nofollow" className="link break-all">{e.existing_website!.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> : e.existing_website],
    ['Prefers', e.contact_preference], ['Came from', came], ['Sent with', [e.device, e.browser, e.user_country].filter(Boolean).join(', ')], ['Number', e.lead_id],
  ];
  const contact = (
    <Part title="Answer them">
      <ul className="board rows">
        {phones.map((p) => <Way key={p.tel} icon={<Phone />}><a href={p.tel} className="link num">{p.label}</a>{p.wa && <a href={p.wa} target="_blank" rel="noopener" className="link ml-4 text-sm">WhatsApp</a>}</Way>)}
        {!phones.length && e.phone && <Way icon={<Phone />}>{e.phone}</Way>}
        <Way icon={<Mail />}><a href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry to WebFarm (${e.lead_id})`)}`} className="link break-all">{e.email}</a></Way>
        {place && <Way icon={<MapPin />}>{place}</Way>}
      </ul>
    </Part>
  );
  return (
    <Page
      before={<Link href="/enquiries" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-white"><ArrowLeft className="h-4 w-4" /> Enquiries</Link>}
      title={e.company_name && e.company_name !== e.name ? `${e.name}, ${e.company_name}` : e.name}
      actions={e.pipeline_id ? <Link href={`/pipeline/${e.pipeline_id}`} className="btn"><Sprout /> Open in the pipeline</Link> : <ToPipeline id={e.id} />}
      band={<p className="-mt-3 text-on-ink-2">{[e.job_title, e.service_required, budget && `budget ${budget}`, `sent ${agoLabel(e.created_at)}`].filter(Boolean).join(', ')}</p>}
    >
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <Part title="What they wrote" aside={<span className="flex gap-1.5"><PriorityChip priority={e.priority} /><StatusChip status={e.status} /></span>}>
            <div className="prose-text max-w-[70ch] text-text">{e.description}</div>
            {e.required_features && <><h3 className="mt-6">What it should do</h3><div className="prose-text mt-1 max-w-[70ch]">{e.required_features}</div></>}
          </Part>
          {/* On a phone, calling them comes before reading on. */}
          <div className="xl:hidden">{contact}</div>
          {(e.files.length > 0 || onWebsite.length > 0) && (
            <Part title="Files they sent">
              {e.files.length > 0 && <div className="flex flex-wrap gap-4">{e.files.map((f, i) => <figure key={f.id} className="w-24"><Slip files={e.files} at={i} className="!h-[124px] !w-24" /><figcaption className="mt-1.5 line-clamp-2 break-words text-[0.8125rem] text-faint">{f.name}</figcaption></figure>)}</div>}
              {onWebsite.length > 0 && (
                <>
                  <ul className="board rows">
                    {onWebsite.map((f) => <Way key={f.url} icon={<Paperclip />}><a href={f.url} target="_blank" rel="noopener" className="link break-all">{f.name}</a></Way>)}
                  </ul>
                  <p className="mt-2 text-sm text-faint">The website keeps these itself. If one does not open, ask them to send it again.</p>
                </>
              )}
            </Part>
          )}
          <Part title="Notes">
            {notes.length > 0 && (
              <ul className="mb-5 space-y-3">
                {notes.map((n, i) => (
                  <li key={n.id ?? i} className="rounded-2xl bg-soft px-4 py-3">
                    <p className="prose-text text-text">{n.text}</p>
                    {(n.author || n.timestamp) && <p className="mt-1 text-[0.8125rem] text-faint">{[n.author, n.timestamp && momentLabel(n.timestamp)].filter(Boolean).join(', ')}</p>}
                  </li>
                ))}
              </ul>
            )}
            <AddNote id={e.id} />
          </Part>
          {history.length > 0 && <Part title="What happened"><History items={history} today={todayIn()} /></Part>}
        </div>
        <div className="space-y-10">
          <div className="max-xl:hidden">{contact}</div>
          <Part title="Where it stands"><EnquiryState key={`${e.status}${e.priority}${e.assigned_executive}`} id={e.id} status={e.status} priority={e.priority} owner={e.assigned_executive} /></Part>
          <Part title="Details">
            <dl className="board rows">
              {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-6 px-4 py-3"><dt className="flex-none text-faint">{k}</dt><dd className="min-w-0 text-right font-medium text-text">{v}</dd></div>)}
            </dl>
          </Part>
          {can(actorOf(user), 'remove') && <RemoveEnquiry id={e.id} name={e.name} />}
        </div>
      </div>
    </Page>
  );
}

function Way({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return <li className="flex items-start gap-3.5 px-4 py-3"><span className="mt-0.5 flex-none text-faint [&>svg]:h-[18px] [&>svg]:w-[18px]" aria-hidden="true">{icon}</span><span className="min-w-0 text-text">{children}</span></li>;
}
