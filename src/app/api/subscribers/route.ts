import { PanelError } from '@/lib/fields';
import { baseUrl } from '@/server/api';
import { looksLikeEmail, sendConfirmSubscription } from '@/server/mail';
import { insertSubscriber } from '@/server/subscribers';
import { jsonBody, later, limitVisitor, preflight, publicly, said } from '@/server/visitors';

export { preflight as OPTIONS };

/** Newsletter sign-up on webfarmtech.com. It counts only once they confirm by email. */
export async function POST(req: Request): Promise<Response> {
  return publicly(req, 'Error processing newsletter subscription.', async () => {
    await limitVisitor(req, 'subscribe');
    const body = await jsonBody(req);
    if (said(body.hp_email)) return { status: 201, body: { message: 'Subscription logged. Please verify your email.', success: true } };
    const name = said(body.name);
    const email = said(body.email).toLowerCase();
    if (!name || !email) throw new PanelError('Name and Email are required.');
    if (!looksLikeEmail(email)) throw new PanelError('Please enter a valid email address.');
    try {
      const { subscriber_id, opt_in_token } = await insertSubscriber({ name, email, gdpr_consent: !!body.gdpr_consent });
      const link = `${baseUrl(req)}/api/subscribers/verify?token=${opt_in_token}`;
      later(`Confirmation email for ${subscriber_id}`, () => sendConfirmSubscription({ name, email, link }));
      return { status: 201, body: { message: 'Subscription logged. Please verify your email.', success: true, subscriber_id, db: 'MySQL' } };
    } catch (err) {
      if ((err as { code?: string }).code === 'ER_DUP_ENTRY') throw new PanelError('This email is already subscribed.');
      throw err;
    }
  });
}
