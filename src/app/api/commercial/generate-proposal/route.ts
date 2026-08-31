import { NextResponse } from 'next/server';
import { requireAuth, unauthorizedResponse } from "@/lib/auth";
import { CommercialProposalService } from '../../../../modules/business/workflow/CommercialProposalService';

export async function POST(req: Request) {
    const auth = await requireAuth(req);
    if (!auth) return unauthorizedResponse();
    
    try {
        const { companyResearchId, meetingId } = await req.json();

        if (!companyResearchId || !meetingId) {
            return NextResponse.json({ success: false, error: 'companyResearchId and meetingId are required.' }, { status: 400 });
        }

        // Generate the proposal based on inheritance
        const proposalId = await CommercialProposalService.generateProposal(companyResearchId, meetingId);

        return NextResponse.json({
            success: true,
            data: { proposalId }
        });
    } catch (error: any) {
        console.error("Error generating proposal:", error);
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
