'use client';

import { ArchiveX, Check, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { discardDraft, publishDraft, unpublishPost } from '@/app/actions';
import { ConfirmButton } from '@/components/ui/confirm';

export function PublishDraft({ id, title, away }: { id: number; title: string; away?: boolean }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Publish" icon={<Check />} className="btn btn-sm btn-main" danger={false} title="Publish this article?" yes="Publish it"
      text={<><b>{title}</b> goes on webfarmtech.com for everyone to read.</>} run={() => publishDraft(id)} onDone={() => away && router.push('/blog')}
    />
  );
}

export function DiscardDraft({ id, title, away }: { id: number; title: string; away?: boolean }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label={away ? 'Discard this draft' : undefined} icon={<Trash2 />} ariaLabel={`Discard ${title}`} className={away ? 'btn btn-quiet btn-sm !text-bad-text' : 'btn btn-quiet btn-icon btn-sm'} title="Discard this draft?" yes="Discard it"
      text={<><b>{title}</b> is deleted for good.</>} run={() => discardDraft(id)} onDone={() => away && router.push('/blog')}
    />
  );
}

export function TakeOffline({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Take off the website" icon={<ArchiveX />} className="btn btn-quiet btn-sm !text-bad-text" title="Take this article off the website?" yes="Take it off"
      text={<><b>{title}</b> disappears from webfarmtech.com and links to it stop working. The text is kept as a draft.</>} run={() => unpublishPost(id)} onDone={() => router.push('/blog')}
    />
  );
}
