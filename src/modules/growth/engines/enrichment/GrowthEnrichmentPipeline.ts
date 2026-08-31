import { EventBus } from '../../../../core/events/EventBus';
import { CompanyMetadataEngine } from './CompanyMetadataEngine';
import { SocialProfileEngine } from './SocialProfileEngine';
import { TechnologyDetectionEngine } from './TechnologyDetectionEngine';
import { BusinessCategoryEngine } from './BusinessCategoryEngine';
import { DomainAnalysisEngine } from './DomainAnalysisEngine';
import { ContactDiscoveryEngine } from './ContactDiscoveryEngine';
import { ConfidenceScoreEngine } from './ConfidenceScoreEngine';
import { ConflictResolutionEngine } from './ConflictResolutionEngine';
import { MergeEngine } from './MergeEngine';

export class GrowthEnrichmentPipeline {
  private eventBus: EventBus;
  private metadataEngine: CompanyMetadataEngine;
  private socialEngine: SocialProfileEngine;
  private techEngine: TechnologyDetectionEngine;
  private categoryEngine: BusinessCategoryEngine;
  private domainEngine: DomainAnalysisEngine;
  private contactEngine: ContactDiscoveryEngine;
  private confidenceEngine: ConfidenceScoreEngine;
  private conflictEngine: ConflictResolutionEngine;
  private mergeEngine: MergeEngine;

  constructor() {
    this.eventBus = EventBus.getInstance();
    this.metadataEngine = new CompanyMetadataEngine();
    this.socialEngine = new SocialProfileEngine();
    this.techEngine = new TechnologyDetectionEngine();
    this.categoryEngine = new BusinessCategoryEngine();
    this.domainEngine = new DomainAnalysisEngine();
    this.contactEngine = new ContactDiscoveryEngine();
    this.confidenceEngine = new ConfidenceScoreEngine();
    this.conflictEngine = new ConflictResolutionEngine();
    this.mergeEngine = new MergeEngine();
  }

  public async executeEnrichment(jobId: string, companyId: string, providerPayload: any, sourceId: string): Promise<any> {
    try {
      await this.eventBus.publish({ eventName: 'EnrichmentStarted', payload: { jobId, companyId }, timestamp: new Date().toISOString() });

      // 1. Validation
      this.validatePayload(providerPayload);

      // 2. Normalization
      const normalizedData = this.normalize(providerPayload);

      // 3. Conflict Detection
      const conflicts = await this.conflictEngine.detectConflicts(companyId, normalizedData, sourceId);

      // 4. Merge
      const mergedData = await this.mergeEngine.merge(companyId, normalizedData, conflicts);

      // 5. Score
      const confidenceScores = await this.confidenceEngine.calculateScores(mergedData, sourceId);

      // 6. Audit & Persist
      await this.persistEnrichment(companyId, mergedData, confidenceScores, conflicts);

      await this.eventBus.publish({ 
        eventName: 'EnrichmentCompleted', 
        payload: { jobId, companyId, status: 'Success' },
        timestamp: new Date().toISOString()
      });

      return {
        success: true,
        data: {
          companyId,
          mergedData,
          confidenceScores
        }
      };
    } catch (error: any) {
      await this.eventBus.publish({ eventName: 'EnrichmentFailed', payload: { jobId, companyId, error: error.message }, timestamp: new Date().toISOString() });
      return { success: false, error: error.message };
    }
  }

  private validatePayload(payload: any) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid provider payload');
    }
  }

  private normalize(payload: any) {
    // Delegates to specific engines
    return {
      metadata: this.metadataEngine.normalize(payload.metadata),
      social: this.socialEngine.normalize(payload.social),
      tech: this.techEngine.normalize(payload.tech),
      category: this.categoryEngine.normalize(payload.category),
      domain: this.domainEngine.normalize(payload.domain),
      contacts: this.contactEngine.normalize(payload.contacts)
    };
  }

  private async persistEnrichment(companyId: string, data: any, scores: any, conflicts: any) {
    // Repository calls to persist data in:
    // growth_enrichment_results, growth_company_metadata, growth_enrichment_history, etc.
  }
}
