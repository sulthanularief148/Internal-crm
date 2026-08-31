export class DomainAnalysisEngine {
  public normalize(rawDomain: any): any[] {
    if (!rawDomain || !Array.isArray(rawDomain)) return [];
    return rawDomain.map(domain => ({
      domain: domain.domain || '',
      isPrimary: domain.isPrimary || false,
      domainAuthority: domain.domainAuthority || 0,
      monthlyTraffic: domain.monthlyTraffic || 0
    }));
  }
}
