import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Editor } from '@/components/blog/editor';
import { Page } from '@/components/shell/page';
import { can } from '@/server/actor';
import { requireUser } from '@/server/session';
import { actorOf } from '@/server/users';

export const metadata: Metadata = { title: 'New article' };

export default async function NewArticlePage() {
  const user = await requireUser();
  return (
    <Page before={<Link href="/blog" className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-1 hover:text-white"><ArrowLeft className="h-4 w-4" /> Blog</Link>} title="New article">
      <Editor
        mayPublish={can(actorOf(user), 'publish')}
        start={{ title: '', category: 'engineering', summary: '', banner_url: '', author: 'WebFarm Technovate', read_time: '5 min read', seo_keywords: '', meta_description: '', sections: [] }}
      />
    </Page>
  );
}
