export interface INormalizationEngine {
  normalizeData(rawData: any): Promise<any>;
}
