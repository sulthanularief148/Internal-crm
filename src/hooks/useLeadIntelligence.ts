import { useState, useEffect } from 'react';
import { apiClient } from "@/lib/apiClient";
import { 
  CompanyResearch, 
  CompanyAudit, 
  CompanyContact, 
  CommunicationLog, 
  Followup, 
  MeetingNotes, 
  CompanyDocument 
} from '../types/crm-intelligence';

export function useLeadIntelligence(token: string) {
  const [researches, setResearches] = useState<CompanyResearch[]>([]);
  const [unlinkedAudits, setUnlinkedAudits] = useState<any[]>([]);
  const [allCompanyAudits, setAllCompanyAudits] = useState<CompanyAudit[]>([]);
  const [contactsList, setContactsList] = useState<CompanyContact[]>([]);
  const [communicationsList, setCommunicationsList] = useState<CommunicationLog[]>([]);
  const [followupsList, setFollowupsList] = useState<Followup[]>([]);
  const [meetingsList, setMeetingsList] = useState<MeetingNotes[]>([]);
  const [documentsList, setDocumentsList] = useState<CompanyDocument[]>([]);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);

  const loadWorkspaceData = async () => {
    setWorkspaceLoading(true);
    try {
      const [
        resCompanies, resUnlinked, resCompanyAudits, resContacts,
        resComms, resFollowups, resMeetings, resDocs
      ] = await Promise.all([
        apiClient.fetch('/api/company-research', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/audits', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/company-audits', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/company-contacts', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/communications', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/followups', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/meetings', { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch('/api/company-documents', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (resCompanies.ok) setResearches((await resCompanies.json()).companies || []);
      if (resUnlinked.ok) setUnlinkedAudits((await resUnlinked.json()).audits || []);
      if (resCompanyAudits.ok) setAllCompanyAudits((await resCompanyAudits.json()).audits || []);
      if (resContacts.ok) setContactsList((await resContacts.json()).contacts || []);
      if (resComms.ok) setCommunicationsList((await resComms.json()).logs || []);
      if (resFollowups.ok) setFollowupsList((await resFollowups.json()).followups || []);
      if (resMeetings.ok) setMeetingsList((await resMeetings.json()).meetings || []);
      if (resDocs.ok) setDocumentsList((await resDocs.json()).documents || []);
    } catch (err) {
      console.error('Failed to load database state:', err);
    } finally {
      setWorkspaceLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, [token]);

  return {
    researches, setResearches,
    unlinkedAudits, setUnlinkedAudits,
    allCompanyAudits, setAllCompanyAudits,
    contactsList, setContactsList,
    communicationsList, setCommunicationsList,
    followupsList, setFollowupsList,
    meetingsList, setMeetingsList,
    documentsList, setDocumentsList,
    workspaceLoading,
    loadWorkspaceData
  };
}
