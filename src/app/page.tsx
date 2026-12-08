import { redirect } from 'next/navigation';

// Internal tool: there is no public landing page. The dashboard sends visitors
// without a session to /login.
export default function Home() {
  redirect('/dashboard');
}
