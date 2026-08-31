"use client";

import React, { useState, useEffect } from 'react';
import ContractDashboard from './ContractDashboard';
import ContractList from './ContractList';
import ContractBuilder from './ContractBuilder';
import { Contract, ContractSection } from './types';
import { apiClient } from "@/lib/apiClient";

interface WorkspaceProps {
  token: string;
}

export default function CrmContractWorkspace({ token }: WorkspaceProps) {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Builder state
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [sections, setSections] = useState<ContractSection[]>([]);

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    try {
      setLoading(true);
      const res = await apiClient.fetch('/api/contracts', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.contracts) setContracts(data.contracts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContract = async () => {
    const payload = {
      company_research_id: 1, // Defaulting for demo
      contract_type: 'Master Service Agreement',
      prepared_by: 'Admin'
    };
    
    try {
      const res = await apiClient.fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        fetchContracts();
        loadTemplateSections(data.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadTemplateSections = async (contract_id: number) => {
    const template = [
      { section_title: '1. Agreement Overview', content_text: 'This Master Service Agreement governs the relationship...', sort_order: 1 },
      { section_title: '2. Parties', content_text: 'WebFarm Technology ("Service Provider") and [Client] ("Client").', sort_order: 2 },
      { section_title: '3. Payment Terms', content_text: 'Net 30. Late fees of 1.5% per month apply.', sort_order: 3 },
      { section_title: '4. Intellectual Property', content_text: 'Upon full payment, IP transfers to Client.', sort_order: 4 },
      { section_title: '5. Confidentiality', content_text: 'Both parties agree to standard mutual NDA terms.', sort_order: 5 },
      { section_title: '6. Limitation of Liability', content_text: 'Liability capped at the total amount paid under this agreement.', sort_order: 6 },
    ];

    for (const sec of template) {
      await apiClient.fetch('/api/contract-sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ contract_id, ...sec })
      });
    }
    
    const res = await apiClient.fetch(`/api/contracts?id=${contract_id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    handleOpenContract(data.contract);
  };

  const handleOpenContract = async (contract: Contract) => {
    setSelectedContract(contract);
    const secRes = await apiClient.fetch(`/api/contract-sections?contract_id=${contract.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const secData = await secRes.json();
    setSections(secData.sections || []);
  };

  const handleSaveDraft = async () => {
    alert("In a production environment, this triggers a PATCH to /api/contract-sections for each modified section.");
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="p-8 text-white">Loading Contracts...</div>;

  if (selectedContract) {
    return (
      <ContractBuilder 
        contract={selectedContract}
        sections={sections}
        setSections={setSections}
        onBack={() => {
          setSelectedContract(null);
          fetchContracts(); // Refresh list to get latest status if changed
        }}
        onSave={handleSaveDraft}
        onPrint={handlePrint}
      />
    );
  }

  return (
    <div className="space-y-6 text-left">
      <ContractDashboard contracts={contracts} onCreateNew={handleCreateContract} />
      <ContractList contracts={contracts} onSelect={handleOpenContract} />
    </div>
  );
}
