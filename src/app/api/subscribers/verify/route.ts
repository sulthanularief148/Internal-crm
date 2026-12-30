import { PanelError } from '@/lib/fields';
import { safe, sendWelcome } from '@/server/mail';
import { verifySubscriber } from '@/server/subscribers';
import { later, limitVisitor } from '@/server/visitors';

const SITE = 'https://webfarmtech.com';

/** A small page of its own, because the reader has never seen the panel. */
function show(status: number, title: string, text: string): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title><style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;justify-content:flex-end;background:#120d20;font:400 17px/1.55 Inter,system-ui,sans-serif;color:#4f4866}
h1{margin:0 24px 28px;max-width:16ch;font:600 34px/1.12 "Inter Tight",Inter,system-ui,sans-serif;letter-spacing:-.03em;color:#fff}
main{padding:32px 24px 56px;background:#fbfaff;border-radius:28px 28px 0 0}p{margin:0 0 26px;max-width:46ch}
a{display:inline-block;padding:13px 26px;border-radius:99px;background:#8800fa;color:#fff;font-weight:600;text-decoration:none}a:focus-visible{outline:3px solid #120d20;outline-offset:3px}
@media(min-width:720px){body{justify-content:center}h1,main{width:min(560px,100%);margin-inline:auto;box-sizing:border-box}h1{padding:0 40px;max-width:none}main{border-radius:28px;padding:36px 40px 44px}}
</style></head><body><h1>${title}</h1><main><p>${text}</p><a href="${SITE}">Open webfarmtech.com</a></main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );
}

/** The link in the confirmation email. */
export async function GET(req: Request): Promise<Response> {
  try {
    await limitVisitor(req, 'verify', 'Too many tries. Wait 15 minutes and open the link again.');
    const found = await verifySubscriber(new URL(req.url).searchParams.get('token') ?? '');
    if (!found) return show(404, 'This link does not work', 'It may be cut short or no longer valid. Sign up again on the website to get a new one.');
    const { state, subscriber: s } = found;
    if (state === 'again') return show(200, 'You are already subscribed', 'This address was confirmed before, so there is nothing left to do.');
    later(`Welcome email for ${s.subscriber_id}`, () => sendWelcome({ subscriber_id: s.subscriber_id, name: s.name ?? '', email: s.email }));
    return show(200, 'You are subscribed', `Thank you${s.name ? `, ${safe(s.name)}` : ''}. Our next newsletter comes to your inbox.`);
  } catch (err) {
    if (err instanceof PanelError) return show(err.status, 'Please wait a moment', safe(err.message));
    console.error('GET /api/subscribers/verify failed:', err);
    return show(500, 'That did not work', 'Something is wrong on our side. Open the link again in a few minutes.');
  }
}
