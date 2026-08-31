export class TechnologyDetectionEngine {
  public normalize(rawTech: any): any[] {
    if (!rawTech || !Array.isArray(rawTech)) return [];
    return rawTech.map(tech => ({
      category: tech.category || 'Unknown',
      technologyName: tech.technologyName || '',
      version: tech.version || null
    }));
  }
}
