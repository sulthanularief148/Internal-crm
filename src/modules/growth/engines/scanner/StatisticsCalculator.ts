import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';

export class StatisticsCalculator {
  public calculate(context: WebsiteScanContext): void {
    const totalAssets = context.assets ? context.assets.length : 0;
    const brokenLinks = context.findings.filter(f => f.title === 'Broken Link').length;

    context.statistics = {
      totalPagesScanned: 1,
      totalAssets,
      totalBrokenLinks: brokenLinks,
      averageLoadTimeMs: 120, // Example metric
      metadataCompleteness: 85.5
    };
  }
}
