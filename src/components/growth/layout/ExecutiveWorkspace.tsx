'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, Menu, Search, ShieldCheck } from 'lucide-react';
import { GlobalSidebar, GrowthModule } from './GlobalSidebar';
import { CompanyIntelligenceDashboard } from '../CompanyIntelligenceDashboard';
import { WebsiteIntelligenceDashboard } from '../WebsiteIntelligenceDashboard';
import { OpportunityDashboard } from '../OpportunityDashboard';
import { LeadQualificationDashboard } from '../LeadQualificationDashboard';
import { ProposalRecommendationDashboard } from '../ProposalRecommendationDashboard';
import { AuditReportDashboard } from '../AuditReportDashboard';
import { ExecutiveAssessmentDashboard } from '../ExecutiveAssessmentDashboard';
import { RevenueForecastDashboard } from '../analytics/RevenueForecastDashboard';
import { CampaignExecutionDashboard } from '../CampaignExecutionDashboard';

export function ExecutiveWorkspace() {
  const [activeModule, setActiveModule] = useState<GrowthModule>('revenue-forecast');
  const [navigationOpen, setNavigationOpen] = useState(false);

  const content = {
    'revenue-forecast': <RevenueForecastDashboard />,
    'company-intel': <CompanyIntelligenceDashboard />,
    'website-intel': <WebsiteIntelligenceDashboard />,
    opportunities: <OpportunityDashboard />,
    qualification: <LeadQualificationDashboard />,
    recommendations: <ProposalRecommendationDashboard />,
    'audit-reports': <AuditReportDashboard />,
    'exec-assessments': <ExecutiveAssessmentDashboard />,
    'outreach-automation': <CampaignExecutionDashboard />,
  } satisfies Record<GrowthModule, React.ReactNode>;

  return <div className="flex h-screen w-full overflow-hidden bg-[#050816] text-white">
    {navigationOpen && <button aria-label="Close navigation overlay" onClick={() => setNavigationOpen(false)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" />}
    <GlobalSidebar activeModule={activeModule} onSelectModule={setActiveModule} open={navigationOpen} onClose={() => setNavigationOpen(false)} />
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 bg-[#090d18]/70 px-4 backdrop-blur-xl md:px-8">
        <div className="flex items-center gap-3"><button onClick={() => setNavigationOpen(true)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button><div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-500 md:flex"><Search className="h-4 w-4" /><span>Search workspace</span><kbd className="ml-16 rounded border border-white/10 px-1.5 py-0.5 text-[10px]">⌘ K</kbd></div></div>
        <div className="flex items-center gap-2"><div className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/5 px-3 py-1.5 text-xs font-medium text-emerald-300 sm:flex"><ShieldCheck className="h-3.5 w-3.5" />Secure workspace</div><button className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Notifications"><Bell className="h-5 w-5" /></button><Link href="/dashboard" className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-blue-50">Admin portal</Link></div>
      </header>
      <main className="relative flex-1 overflow-y-auto hide-scrollbar"><div className="pointer-events-none absolute left-0 top-0 h-[560px] w-full bg-[radial-gradient(ellipse_at_top_left,_rgba(37,99,235,0.16),_transparent_52%),radial-gradient(ellipse_at_80%_0%,_rgba(124,58,237,0.12),_transparent_42%)]" /><div className="relative z-10 mx-auto w-full max-w-[1600px] p-5 md:p-8 xl:p-10 animate-fade-in">{content[activeModule]}</div></main>
    </div>
  </div>;
}
