export interface Contract {
  id: number;
  company_research_id: number;
  contract_number: string;
  contract_type: string;
  version: number;
  status: string;
  prepared_by: string;
  prepared_date: string;
  effective_date: string | null;
  expiry_date: string | null;
  proposal_id?: number | null;
  quotation_id?: number | null;
  sow_id?: number | null;
}

export interface ContractSection {
  id?: number;
  contract_id?: number;
  section_title: string;
  content_text: string;
  sort_order: number;
}

export interface ContractVersion {
  id: number;
  contract_id: number;
  version_number: number;
  snapshot_json: string;
  revision_notes: string;
  created_by: string;
  created_at: string;
}

export interface ContractTemplate {
  id: number;
  template_name: string;
  template_type: string;
  sections_json: string;
}
