'use client';

import { Copy, Trash2 } from 'lucide-react';
import { removeSubscriber } from '@/app/actions';
import { ConfirmButton } from '@/components/ui/confirm';
import { toast } from '@/components/ui/toast';

export function CopyText({ label, text, done, className = 'btn' }: { label: string; text: string; done: string; className?: string }) {
  return <button type="button" className={className} onClick={() => void navigator.clipboard.writeText(text).then(() => toast(done), () => toast('Copying is not allowed here'))}><Copy /> {label}</button>;
}

export function RemoveSubscriber({ id, email }: { id: number; email: string }) {
  return <ConfirmButton icon={<Trash2 />} ariaLabel={`Remove ${email}`} className="btn btn-quiet btn-icon btn-sm" title="Remove this subscriber?" text={<><b className="break-all">{email}</b> stops getting the newsletter and is deleted from the list.</>} yes="Remove" run={() => removeSubscriber(id)} />;
}
