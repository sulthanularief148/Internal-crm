import { PanelError } from '@/lib/fields';
import { actorFor, baseUrl, readBody, serve } from '@/server/api';
import { runOperation } from '@/server/operations';

/** One change or question: POST /api/v1/log_contact with a JSON body. */
export async function POST(req: Request, { params }: { params: Promise<{ operation: string }> }) {
  return serve(async () => {
    const actor = await actorFor(req);
    if (!actor) throw new PanelError('A valid key is needed. The owner makes one in Settings', 401);
    const raw = (await readBody(req, 1024 * 1024)).toString('utf8').trim();
    let input: unknown = {};
    try {
      if (raw) input = JSON.parse(raw);
    } catch {
      throw new PanelError('The body is not valid JSON');
    }
    return runOperation(actor, (await params).operation, input, baseUrl(req));
  });
}
