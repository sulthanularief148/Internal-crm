import { NextResponse } from 'next/server';
import { 
  insertCompanyDocument, fetchCompanyDocuments, 
  updateCompanyDocument, deleteCompanyDocument, getPool 
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
// 1. GET: Fetch documents list
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const companyResearchIdStr = searchParams.get('company_research_id');
    const docType = searchParams.get('document_type') || undefined;

    const companyResearchId = companyResearchIdStr ? parseInt(companyResearchIdStr) : undefined;
    const documents = await fetchCompanyDocuments(tenantId, companyResearchId, docType);

    return NextResponse.json({ documents }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/company-documents error:', err);
    return NextResponse.json({ message: 'Error retrieving documents.' }, { status: 500 });
  }
}

// 2. POST: Create/Duplicate document
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { company_research_id, document_type, template_type, created_by } = data;

    if (!company_research_id || !document_type || !created_by) {
      return NextResponse.json({ message: 'Missing mandatory fields.' }, { status: 400 });
    }

    // Determine the next version number
    const existing = await fetchCompanyDocuments(tenantId, parseInt(company_research_id), document_type);
    const nextVersion = existing.length > 0 ? Math.max(...existing.map((d: any) => d.version)) + 1 : 1;

    // Generate custom document number prefix
    const docTypePrefix = 
      document_type === 'Proposal' ? 'PR' :
      document_type === 'Quotation' ? 'QT' :
      document_type === 'SOW' ? 'SW' :
      document_type === 'Contract' ? 'CT' :
      document_type === 'Invoice' ? 'IV' :
      document_type === 'Capability Statement' ? 'CS' : 'CP';

    const docNum = `WF-${docTypePrefix}-${company_research_id}-${Date.now().toString().slice(-4)}`;

    let content = {};
    if (data.is_duplication && data.source_content) {
      // Duplication flow
      content = typeof data.source_content === 'string' ? JSON.parse(data.source_content) : data.source_content;
    } else {
      // Prefilled Template content blocks depending on type
      content = getPrefilledDocumentTemplate(document_type, template_type || 'Corporate Website');
    }

    const result = await insertCompanyDocument(tenantId, {
      company_research_id: parseInt(company_research_id),
      document_type,
      document_number: docNum,
      version: nextVersion,
      status: 'Draft',
      document_value: data.document_value || 5000.00,
      content_json: JSON.stringify(content),
      notes: data.notes || '',
      created_by
    });

    return NextResponse.json({
      message: 'Document created successfully.',
      success: true,
      id: result.id,
      document_number: docNum,
      version: nextVersion,
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/company-documents error:', err);
    return NextResponse.json({ message: 'Error creating document.' }, { status: 500 });
  }
}

// 3. PATCH: Update document properties or content
export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id } = data;

    if (!id) {
      return NextResponse.json({ message: 'Record ID is required.' }, { status: 400 });
    }

    const updates: any = {};
    const allowedKeys = ['status', 'document_value', 'content_json', 'pdf_path', 'notes'];

    allowedKeys.forEach(key => {
      if (data[key] !== undefined) {
        if (key === 'content_json') {
          updates[key] = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
        } else {
          updates[key] = data[key];
        }
      }
    });

    const result = await updateCompanyDocument(tenantId, parseInt(id), updates);

    if (result.success) {
      // Auto-instantiate Project if a Contract was Accepted
      if (updates.status === 'Accepted') {
        const pool = getPool();
        if (pool) {
          const [[doc]] = await pool.execute('SELECT * FROM company_documents WHERE id = ?', [parseInt(id)]) as any;
          if (doc && doc.document_type === 'Contract') {
             // Create project
             const timestamp = new Date().toISOString();
             const projectName = `Project for ${doc.document_number}`;
             await pool.execute(`
                INSERT INTO projects (contract_id, company_research_id, project_name, manager, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
             `, [doc.id, doc.company_research_id, projectName, 'System Admin', timestamp, timestamp]);
          }
        }
      }

      return NextResponse.json({ message: 'Document updated successfully.', success: true, db: result.db }, { status: 200 });
    } else {
      return NextResponse.json({ message: (result as any).reason || 'Document not found.' }, { status: 404 });
    }

  } catch (err: any) {
    console.error('❌ PATCH /api/company-documents error:', err);
    return NextResponse.json({ message: 'Error updating document.' }, { status: 500 });
  }
}

// 4. DELETE: Remove document version
export async function DELETE(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const idStr = searchParams.get('id');

    if (!idStr) {
      return NextResponse.json({ message: 'ID is required.' }, { status: 400 });
    }

    await deleteCompanyDocument(tenantId, parseInt(idStr));
    return NextResponse.json({ message: 'Document version deleted successfully.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ DELETE /api/company-documents error:', err);
    return NextResponse.json({ message: 'Error deleting document.' }, { status: 500 });
  }
}

// Generates customized prefilled mock values based on document type and templates
function getPrefilledDocumentTemplate(docType: string, templateType: string) {
  const common = {
    why_webfarm: "WebFarm Technology delivers robust engineering, clean aesthetics, and secure, high-performance web systems built with Next.js and secure databases.",
    support: "Standard 24/7 server monitoring, monthly SEO keyword checks, and software vulnerability patches are provided.",
    maintenance: "Includes monthly codebase updates, hosting reviews, and secure backups.",
    assumptions: "All client logos, media assets, and product specs will be provided within 10 days of kickoff.",
    exclusions: "Does not cover external advertisement budgets or third-party email campaign sender fees."
  };

  if (docType === 'Invoice') {
    return {
      bill_to: "Client Accounts Department",
      invoice_date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
      payment_terms: "Net 15 Days",
      line_items: `1. Rebuild & Frontend Design Rollout - $3,500.00\n2. Database CRUD & APIs Integration - $1,500.00`,
      notes: "Please transfer the total amount via electronic bank wire."
    };
  }

  if (docType === 'Quotation') {
    return {
      valid_until: "30 Days from date of issue",
      estimated_scope: `Development of custom ${templateType} modules, deployment to staging, and standard user training guides.`,
      pricing_breakdown: `A. Engineering Kickoff: 30%\nB. Frontend Assembly: 40%\nC. Deployment & Launch: 30%`,
      notes: "Values are estimated and subject to contract sign-off."
    };
  }

  if (docType === 'Capability Statement') {
    return {
      core_competencies: "Next.js migrations, responsive tailwind layouts, MySQL database management, and custom APIs.",
      past_performance: "Delivered 18+ high-performance corporate platforms and optimized lead funnel interfaces.",
      company_differentiators: "No generic templates. Custom coding tailored specifically to business objectives."
    };
  }

  if (docType === 'Company Profile') {
    return {
      mission_statement: "To engineer fast, secure, and modern web software that drives business growth and brand value.",
      founder_story: "Founded by veteran software builders committed to delivering premium code quality over generic templates.",
      key_milestones: "2024: Launch of SalesOS. 2025: Achieved 98% client retention index."
    };
  }

  // SOW / Contract / Proposal
  switch (templateType) {
    case 'SEO':
      return {
        ...common,
        executive_summary: "Increase search visibility and domain credibility score using automated technical schema layouts and keyword indexing.",
        client_challenges: "Declining traffic metrics, missing metadata, and slow crawling indicators.",
        business_objectives: "Double organic landing conversions and optimize search indexing rankings within 90 days.",
        proposed_solution: "Implement site speed rebuilds, Schema markup layers, and high-value keyword funnels.",
        project_scope: "SEO audit diagnostics, content plan layout, and search engine integration.",
        modules: "Technical SEO Optimization, Metadata Enhancements, Backlink Strategy.",
        deliverables: "Diagnostic Health reports, updated Schema structures, monthly keyword tracking charts.",
        tech_stack: "Google Analytics, Schema.org, Next.js metadata structures.",
        timeline: "Duration: 8 Weeks.",
        milestones: "Milestone 1 (Wk 2): Keyword approval. Milestone 2 (Wk 6): On-page schema rollout.",
        next_steps: "Approve document ➔ Technical kickoff call ➔ Indexing sprint launch."
      };
    case 'AI Automation':
      return {
        ...common,
        executive_summary: "Automate leads tracking and client follow-ups using local conversational workflows.",
        client_challenges: "Manual entry fatigue, lost outbound follow-up opportunities, and delayed replies.",
        business_objectives: "Save 15+ hours of manual coordination per week and double outreach replies.",
        proposed_solution: "Deploy automatic follow-up reminders and web-scraping intelligence pipelines.",
        project_scope: "Intake form builders, contact timeline triggers, and database integration.",
        modules: "Company Research workspace, Lead Timeline pipelines, Follow-up planner alerts.",
        deliverables: "Database tables, Next.js admin dashboards, automated API integration routes.",
        tech_stack: "Next.js, MySQL database, TailwindCSS.",
        timeline: "Duration: 6 Weeks.",
        milestones: "Milestone 1 (Wk 2): Database schema approval. Milestone 2 (Wk 5): Dashboard UI integration.",
        next_steps: "Approve document ➔ Kickoff session ➔ API sandbox testing."
      };
    case 'ERP':
      return {
        ...common,
        executive_summary: "Integrate multi-department resources (billing, DNS, domains, hosting, marketing) into a single secure platform.",
        client_challenges: "Fragmented tools, isolated billing sheets, and complex DNS credential lookups.",
        business_objectives: "Unify company operations, automate billing invoices, and secure domain access permissions.",
        proposed_solution: "Build a custom corporate portal containing Hostinger and DNS modules.",
        project_scope: "Billing analytics, DNS configuration, and multi-profile domains intake.",
        modules: "Billing Dashboard, DNS manager tool, CRM client tracking system.",
        deliverables: "Admin login portal, API middleware modules, downloadable CSV export worksheets.",
        tech_stack: "Vite, Next.js app routes, node-mysql connection pool.",
        timeline: "Duration: 12 Weeks.",
        milestones: "Milestone 1 (Wk 3): API endpoints mapped. Milestone 2 (Wk 8): Core ERP tabs demo.",
        next_steps: "Approve document ➔ System setup mapping ➔ Alpha portal release."
      };
    default: // Corporate Website / Web Application
      return {
        ...common,
        executive_summary: "Design and build a responsive, premium corporate platform to optimize brand reputation and user engagement.",
        client_challenges: "Dated landing layouts, slow load times, and low inquiry conversion rates.",
        business_objectives: "Increase lead acquisition rates, speed up page loading, and refresh modern branding visuals.",
        proposed_solution: "Create a modern Next.js website with high-performance HSL theme components.",
        project_scope: "UX/UI prototype boards, dynamic blogs module, and lead intake components.",
        modules: "Landing, Portfolio Showcase, Interactive CRM dashboard, Newsletter subscription.",
        deliverables: "Responsive Next.js codebase, custom UI style systems, admin dashboard pages.",
        tech_stack: "Next.js, TailwindCSS, Lucide Icons, MySQL.",
        timeline: "Duration: 10 Weeks.",
        milestones: "Milestone 1 (Wk 3): UX visual mockups. Milestone 2 (Wk 7): Frontend components built.",
        next_steps: "Approve document ➔ UI design alignment ➔ Next.js code assembly."
      };
  }
}
