/**
 * The phone's share sheet sends photos here, and public/sw.js takes them before
 * they leave the phone. A request only gets this far when that file is not in
 * place yet, so the page asks for the photo once more.
 */
export function POST(): Response {
  return new Response(null, { status: 303, headers: { Location: '/share?again=1' } });
}

export function GET(): Response {
  return new Response(null, { status: 303, headers: { Location: '/share' } });
}
