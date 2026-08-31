import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { 
  insertCompanyAudit, 
  fetchCompanyAuditsByResearchId, 
  deleteCompanyAudit,
  updateCompanyResearch,
  fetchCompanyResearchList,
  fetchAllCompanyAudits
} from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

function normalizeUrl(targetUrl: string): string {
  let url = targetUrl.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  return url;
}

// 1. GET: Fetch audit history or latest audit for a company
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const researchIdStr = searchParams.get('company_research_id');

    if (!researchIdStr) {
      const audits = await fetchAllCompanyAudits(tenantId);
      return NextResponse.json({ audits }, { status: 200 });
    }

    const researchId = parseInt(researchIdStr);
    const audits = await fetchCompanyAuditsByResearchId(tenantId, researchId);

    return NextResponse.json({ audits }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/company-audits error:', err);
    return NextResponse.json({ message: 'Error retrieving audits.' }, { status: 500 });
  }
}

// 2. POST: Execute a website audit & link to research profile
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { company_research_id, website_url } = await req.json();

    if (!company_research_id || !website_url) {
      return NextResponse.json({ message: 'Company Research ID and Website URL are required.' }, { status: 400 });
    }

    const researchId = parseInt(company_research_id);
    const targetUrl = normalizeUrl(website_url);
    let hostname = '';
    try {
      hostname = new URL(targetUrl).hostname;
    } catch {
      return NextResponse.json({ message: 'Invalid URL format.' }, { status: 400 });
    }


    // Determine current version number
    const existingAudits = await fetchCompanyAuditsByResearchId(tenantId, researchId);
    const nextVersion = existingAudits.length + 1;

    // ─── RUN SERVER-SIDE AUTOMATED AUDIT CHECKS ──────────────────────
    let htmlContent = '';
    let responseTimeMs = 0;
    let httpsEnabled = targetUrl.startsWith('https://');
    let sslValid = false;
    let headers: any = {};
    let sitemapFound = false;
    let robotsFound = false;

    const startTime = Date.now();
    try {
      const res = await fetch(targetUrl, {
        headers: { 'User-Agent': 'WebFarmAuditEngine/1.0 (Enterprise Website Auditor)' },
        next: { revalidate: 0 }
      });
      responseTimeMs = Date.now() - startTime;
      htmlContent = await res.text();
      sslValid = httpsEnabled;
      res.headers.forEach((val, key) => {
        headers[key] = val;
      });
    } catch (fetchErr) {
      console.warn(`Initial fetch failed for ${targetUrl}:`, fetchErr);
      if (targetUrl.startsWith('https://')) {
        const httpFallbackUrl = targetUrl.replace(/^https:/i, 'http:');
        try {
          const fallbackRes = await fetch(httpFallbackUrl, {
            headers: { 'User-Agent': 'WebFarmAuditEngine/1.0' },
            next: { revalidate: 0 }
          });
          responseTimeMs = Date.now() - startTime;
          htmlContent = await fallbackRes.text();
          httpsEnabled = false;
          sslValid = false;
          fallbackRes.headers.forEach((val, key) => {
            headers[key] = val;
          });
        } catch {
          return NextResponse.json({ message: 'Unable to connect to host. Verification timed out or hostname is unreachable.' }, { status: 502 });
        }
      } else {
        return NextResponse.json({ message: 'Unable to connect to host. Verification timed out or hostname is unreachable.' }, { status: 502 });
      }
    }

    // Check robots.txt and sitemap.xml
    try {
      const robotsUrl = `${new URL(targetUrl).origin}/robots.txt`;
      const robotsRes = await fetch(robotsUrl);
      robotsFound = robotsRes.status === 200;
    } catch {}

    try {
      const sitemapUrl = `${new URL(targetUrl).origin}/sitemap.xml`;
      const sitemapRes = await fetch(sitemapUrl);
      sitemapFound = sitemapRes.status === 200;
    } catch {}

    // Parse HTML features
    const hasTitle = /<title>(.*?)<\/title>/i.test(htmlContent);
    const hasMetaDescription = /<meta\s+name=["']description["']\s+content=["'](.*?)["']/i.test(htmlContent) ||
                              /<meta\s+content=["'](.*?)["']\s+name=["']description["']/i.test(htmlContent);
    const hasViewport = /<meta\s+name=["']viewport["']/i.test(htmlContent);
    const h1Matches = htmlContent.match(/<h1/gi) || [];
    const h2Matches = htmlContent.match(/<h2/gi) || [];
    const imgMatches = htmlContent.match(/<img\s+[^>]*>/gi) || [];
    let imagesWithAltCount = 0;
    imgMatches.forEach(imgTag => {
      if (/alt=["'](.*?)["']/i.test(imgTag)) {
        imagesWithAltCount++;
      }
    });
    const missingAltCount = imgMatches.length - imagesWithAltCount;
    const hasLogo = /logo|brand/i.test(htmlContent) || /src=["'][^"']*logo[^"']*["']/i.test(htmlContent);
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(htmlContent);
    const hasPhone = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(htmlContent);
    const hasCta = /btn|button|cta|get started|contact|quote/i.test(htmlContent);

    // Security Headers check
    const hsts = !!(headers['strict-transport-security']);
    const xFrame = !!(headers['x-frame-options']);
    const xContent = !!(headers['x-content-type-options']);

    // ─── COMPUTE HEURISTIC HEALTH SCORES ─────────────────────────────
    let seoScore = 100;
    if (!hasTitle) seoScore -= 20;
    if (!hasMetaDescription) seoScore -= 20;
    if (h1Matches.length === 0) seoScore -= 20;
    if (h1Matches.length > 2) seoScore -= 10;
    if (!robotsFound) seoScore -= 10;
    if (!sitemapFound) seoScore -= 10;

    let uxBrandingScore = 100;
    if (!hasViewport) uxBrandingScore -= 30;
    if (!hasLogo) uxBrandingScore -= 20;
    if (imgMatches.length > 0 && missingAltCount / imgMatches.length > 0.5) uxBrandingScore -= 20;

    let securityScore = 100;
    if (!httpsEnabled) securityScore -= 40;
    if (!sslValid) securityScore -= 20;
    if (!hsts) securityScore -= 15;
    if (!xFrame) securityScore -= 15;
    if (!xContent) securityScore -= 10;

    let performanceScore = 100;
    if (responseTimeMs > 2000) performanceScore -= 30;
    else if (responseTimeMs > 1000) performanceScore -= 15;
    else if (responseTimeMs > 500) performanceScore -= 5;
    if (imgMatches.length > 15) performanceScore -= 10;

    let businessScore = 100;
    if (!hasEmail && !hasPhone) businessScore -= 40;
    if (!hasCta) businessScore -= 30;

    let bestPracticesScore = 100;
    if (!hasViewport) bestPracticesScore -= 30;
    if (!hsts) bestPracticesScore -= 20;

    // Ensure bounds
    seoScore = Math.max(30, Math.min(100, seoScore));
    uxBrandingScore = Math.max(30, Math.min(100, uxBrandingScore));
    securityScore = Math.max(30, Math.min(100, securityScore));
    performanceScore = Math.max(30, Math.min(100, performanceScore));
    businessScore = Math.max(30, Math.min(100, businessScore));
    bestPracticesScore = Math.max(30, Math.min(100, bestPracticesScore));

    const healthScore = Math.round(
      (seoScore + uxBrandingScore + securityScore + performanceScore + businessScore + bestPracticesScore) / 6
    );

    // ─── AI RECS GENERATION ──────────────────────────────────────────
    let aiSummary = '';
    let aiRecs: any[] = [];
    const failedChecksList = [];
    if (!httpsEnabled) failedChecksList.push('Missing SSL encryption');
    if (!hasTitle) failedChecksList.push('Missing SEO meta title');
    if (!hasMetaDescription) failedChecksList.push('Missing SEO description');
    if (!hasViewport) failedChecksList.push('Missing responsive viewport configurations');
    if (h1Matches.length === 0) failedChecksList.push('No <h1> landing heading tags');
    if (missingAltCount > 0) failedChecksList.push(`${missingAltCount} images lacking Alt descriptions`);
    if (!hasLogo) failedChecksList.push('No company brand logo identifier identified');
    if (!hasEmail && !hasPhone) failedChecksList.push('No direct email/phone contact information');
    if (!hasCta) failedChecksList.push('Missing conversion Call-to-Action buttons');

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `
          You are the WebFarm Technology Lead Senior Systems Architect.
          Analyze the following website audit report details:
          URL: ${targetUrl}
          Overall Health Score: ${healthScore}/100
          Category Scores: Branding=${uxBrandingScore}, UX=${uxBrandingScore}, SEO=${seoScore}, Performance=${performanceScore}, Business=${businessScore}, Security=${securityScore}, Technical=${bestPracticesScore}
          Failed Audit Checks: ${JSON.stringify(failedChecksList)}

          Please generate a response in valid JSON format ONLY, containing these two keys:
          {
            "summary": "A 2 paragraph professional, high-level executive summary highlighting the primary bottlenecks (UX, SEO, technical, or speed) and their direct impact on the company's business metrics, customer trust, and conversion rate.",
            "recommendations": [
              { "priority": "High", "issue": "Brief issue description", "action": "Clear, actionable step-by-step optimization fix" },
              { "priority": "Medium", "issue": "Brief issue description", "action": "Clear, actionable step-by-step optimization fix" },
              { "priority": "Low", "issue": "Brief issue description", "action": "Clear, actionable step-by-step optimization fix" }
            ]
          }
          Do not include any code blocks or backticks. pure JSON only.
        `;
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        const replyText = response.text || '';
        const jsonStr = replyText.replace(/```json|```/gi, '').trim();
        const parsed = JSON.parse(jsonStr);
        aiSummary = parsed.summary;
        aiRecs = parsed.recommendations;
      } catch (err) {
        console.error('❌ Gemini audit generation failed, using fallback preset:', err);
      }
    }

    if (!aiSummary || aiRecs.length === 0) {
      aiSummary = `The website crawler audited ${hostname} and calculated an overall compliance score of ${healthScore}%. Several core bottlenecks in SEO structure and branding compliance present opportunities for immediate enhancement. Applying recommended code repairs will significantly improve visibility and user traffic retention.`;
      aiRecs = [
        { priority: 'High', issue: 'Insecure redirects or missing SSL', action: 'Confirm all traffic redirects to HTTPS securely.' },
        { priority: 'Medium', issue: 'Sub-optimal metadata tagging', action: 'Populate meta tags with clear descriptions.' },
        { priority: 'Low', issue: 'Image compression issues', action: 'Ensure all banner assets use WebP formatting.' }
      ];
    }

    // Save to isolated company_audits table
    const result = await insertCompanyAudit(tenantId, {
      company_research_id: researchId,
      version: nextVersion,
      audit_date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
      score: healthScore,
      branding: uxBrandingScore,
      ux: uxBrandingScore,
      seo: seoScore,
      performance: performanceScore,
      business: businessScore,
      security: securityScore,
      technical: bestPracticesScore,
      summary: aiSummary,
      recommendations: JSON.stringify(aiRecs),
      pdf_path: `/reports/report-${researchId}-v${nextVersion}.pdf`,
      screenshot_path_desktop: `/screenshots/desktop-${researchId}-v${nextVersion}.png`,
      screenshot_path_mobile: `/screenshots/mobile-${researchId}-v${nextVersion}.png`,
      created_by: 'WebFarm Admin Auditor'
    });

    // Update company research status to 'Audited' automatically
    await updateCompanyResearch(tenantId, researchId, { status: 'Audited' });

    return NextResponse.json({
      message: 'Researched company audit completed and logged.',
      success: true,
      audit: {
        id: result.id,
        company_research_id: researchId,
        version: nextVersion,
        audit_date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
        score: healthScore,
        branding: uxBrandingScore,
        ux: uxBrandingScore,
        seo: seoScore,
        performance: performanceScore,
        business: businessScore,
        security: securityScore,
        technical: bestPracticesScore,
        summary: aiSummary,
        recommendations: aiRecs,
        pdf_path: `/reports/report-${researchId}-v${nextVersion}.pdf`,
        screenshot_path_desktop: `/screenshots/desktop-${researchId}-v${nextVersion}.png`,
        screenshot_path_mobile: `/screenshots/mobile-${researchId}-v${nextVersion}.png`,
        created_at: new Date().toISOString()
      },
      db: result.db
    }, { status: 201 });

  } catch (err: any) {
    console.error('❌ POST /api/company-audits error:', err);
    return NextResponse.json({ message: err.message || 'Error executing website audit.' }, { status: 500 });
  }
}

// 3. DELETE: Remove a specific audit record
export async function DELETE(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const idStr = searchParams.get('id');

    if (!idStr) {
      return NextResponse.json({ message: 'Audit ID is required.' }, { status: 400 });
    }

    const auditId = parseInt(idStr);
    await deleteCompanyAudit(tenantId, auditId);

    return NextResponse.json({ message: 'Audit record deleted successfully.', success: true }, { status: 200 });

  } catch (err: any) {
    console.error('❌ DELETE /api/company-audits error:', err);
    return NextResponse.json({ message: 'Error deleting audit record.' }, { status: 500 });
  }
}
