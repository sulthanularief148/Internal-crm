import { baseUrl } from '@/server/api';

export async function GET(req: Request) {
  const base = baseUrl(req);
  return Response.json(
    {
      issuer: base,
      authorization_endpoint: `${base}/connect`,
      token_endpoint: `${base}/api/oauth/token`,
      registration_endpoint: `${base}/api/oauth/register`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      token_endpoint_auth_methods_supported: ['none'],
      code_challenge_methods_supported: ['S256'],
      client_id_metadata_document_supported: true,
      authorization_response_iss_parameter_supported: true,
    },
    { headers: { 'Cache-Control': 'public, max-age=300' } },
  );
}
