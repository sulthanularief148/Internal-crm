import Link from 'next/link';
import { Door } from '@/components/shell/door';

export default function NotFound() {
  return (
    <Door title="There is no page here.">
      <p>The link may be old or cut short.</p>
      <Link href="/" className="btn btn-main mt-6 w-full">Open the panel</Link>
    </Door>
  );
}
