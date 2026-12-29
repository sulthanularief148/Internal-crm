import { actorFor, answer } from '@/server/api';
import { offered, schemaOf } from '@/server/operations';

/** Lists what can be done here, for a program that has a key. */
export async function GET(req: Request) {
  if (!(await actorFor(req))) return answer({ error: 'A valid key is needed. The owner makes one in Settings' }, 401);
  return answer({ operations: (await offered()).map((o) => ({ name: o.name, does: o.description, reads_only: o.reads, fields: schemaOf(o) })) });
}
