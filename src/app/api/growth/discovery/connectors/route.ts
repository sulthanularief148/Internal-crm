import { NextResponse } from 'next/server';
import { GoogleMapsConnector } from '../../../../../modules/growth/discovery/connectors/GoogleMapsConnector';
import { IndiaMartConnector } from '../../../../../modules/growth/discovery/connectors/IndiaMartConnector';
import { LinkedInConnector } from '../../../../../modules/growth/discovery/connectors/LinkedInConnector';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  const connectors = [
    new GoogleMapsConnector().getMetadata(),
    new IndiaMartConnector().getMetadata(),
    new LinkedInConnector().getMetadata()
  ];
  return NextResponse.json({ data: connectors });
}
