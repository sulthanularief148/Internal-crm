import { CompanyValidator } from '../validators/CompanyValidator';
import { CompanyNormalizer } from './normalization/CompanyNormalizer';
import { WebsiteNormalizer } from './normalization/WebsiteNormalizer';
import { PhoneNormalizer } from './normalization/PhoneNormalizer';
import { ContactNormalizer } from './normalization/ContactNormalizer';
import { CompanyDuplicateDetector } from './deduplication/CompanyDuplicateDetector';
import { ContactDuplicateDetector } from './deduplication/ContactDuplicateDetector';
import { CompanyImportService } from '../services/import/CompanyImportService';
import { ContactImportService } from '../services/import/ContactImportService';
import { LeadImportService } from '../services/import/LeadImportService';
import { AuditService } from '../services/audit/AuditService';
import { getPool } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export interface IImportSummary {
  sessionId: number;
  total: number;
  imported: number;
  updated: number;
  skipped: number;
  duplicates: number;
  errors: number;
  warnings: number;
  durationMs: number;
}

export class GrowthImportPipeline {
  private companyDup = new CompanyDuplicateDetector();
  private contactDup = new ContactDuplicateDetector();
  private companyImport = new CompanyImportService();
  private contactImport = new ContactImportService();
  private leadImport = new LeadImportService();
  private auditService = new AuditService();

  async runPipeline(connectorName: string, rawRecords: any[], userId?: string): Promise<IImportSummary> {
    const startTime = Date.now();
    const sessionId = await this.createImportSession(connectorName, rawRecords.length, userId);
    
    const summary: IImportSummary = {
      sessionId,
      total: rawRecords.length,
      imported: 0,
      updated: 0,
      skipped: 0,
      duplicates: 0,
      errors: 0,
      warnings: 0,
      durationMs: 0
    };

    for (const raw of rawRecords) {
      try {
        // 1. Normalize
        const normalizedCompany = CompanyNormalizer.normalizeName(raw.companyName);
        const normalizedDomain = WebsiteNormalizer.extractDomain(raw.website || raw.domain);
        const normalizedPhone = PhoneNormalizer.normalize(raw.phone);
        const normalizedEmail = ContactNormalizer.normalizeEmail(raw.email);
        
        // 2. Validate
        const valResult = CompanyValidator.validate({
          companyName: normalizedCompany,
          domain: normalizedDomain,
          phone: normalizedPhone
        });

        if (!valResult.isValid) {
          await this.auditService.logActivity(null, null, 'Rejected', `Validation failed: ${valResult.errors.join(', ')}`, sessionId);
          summary.errors++;
          continue;
        }

        // 3. Duplicate Detection
        const dupResult = await this.companyDup.detect(normalizedDomain, normalizedCompany);
        
        if (dupResult.isDuplicate) {
          await this.auditService.logActivity(dupResult.existingEntityId || null, null, 'Duplicate Found', `Duplicate company found: ${normalizedDomain}`, sessionId);
          summary.duplicates++;
          summary.skipped++;
          // For now, we skip. Future: merge or update.
          continue;
        }

        // 4. Import Company
        const companyId = await this.companyImport.importCompany({
          companyName: normalizedCompany,
          domain: normalizedDomain,
          phone: normalizedPhone,
          industry: raw.industry,
          address: raw.address,
          sourceConnector: connectorName
        });
        await this.auditService.logActivity(companyId, null, 'Company Created', `Created company ${normalizedCompany}`, sessionId);
        summary.imported++;

        // 5. Import Contact (if present)
        if (normalizedEmail || raw.firstName || raw.lastName) {
          const contactDupResult = await this.contactDup.detect(normalizedEmail);
          if (!contactDupResult.isDuplicate) {
            const contactId = await this.contactImport.importContact({
              companyId,
              firstName: raw.firstName,
              lastName: raw.lastName,
              email: normalizedEmail,
              phone: raw.contactPhone,
              title: raw.title,
              isPrimary: true
            });
            await this.auditService.logActivity(companyId, contactId, 'Contact Created', `Created contact ${normalizedEmail}`, sessionId);
          }
        }

        // 6. Import Lead
        await this.leadImport.importLead({
          companyId,
          leadStage: 'Discovered',
          leadScore: 10
        });
        await this.auditService.logActivity(companyId, null, 'Lead Created', `Lead initialized for company ${companyId}`, sessionId);

      } catch (error: any) {
        summary.errors++;
        await this.auditService.logActivity(null, null, 'Rejected', `Exception during import: ${error.message}`, sessionId);
      }
    }

    summary.durationMs = Date.now() - startTime;
    await this.updateImportSession(summary);

    return summary;
  }

  private async createImportSession(connectorName: string, total: number, user: string = 'System'): Promise<number> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const uuid = uuidv4();
    const now = new Date().toISOString();
    
    const [result]: any = await pool.execute(
      `INSERT INTO growth_import_sessions (uuid, connector_name, total_records, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [uuid, connectorName, total, 'Processing', user, now, now]
    );
    return result.insertId;
  }

  private async updateImportSession(summary: IImportSummary): Promise<void> {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    
    const now = new Date().toISOString();
    
    await pool.execute(
      `UPDATE growth_import_sessions 
       SET imported = ?, updated = ?, skipped = ?, duplicates = ?, errors = ?, warnings = ?, duration_ms = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      [
        summary.imported, summary.updated, summary.skipped, summary.duplicates, 
        summary.errors, summary.warnings, summary.durationMs, 'Completed', now, summary.sessionId
      ]
    );
  }
}
