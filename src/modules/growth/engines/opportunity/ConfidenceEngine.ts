import { EngineResultDTO } from '../../models/OpportunityIntelligenceDTO';

export class ConfidenceEngine {
  evaluate(dataPointsCount: number): EngineResultDTO<number> {
    // A simple mock calculation. The more data points (e.g. from website intelligence), the higher confidence.
    let confidence = 50;
    confidence += Math.min(dataPointsCount * 5, 45); // cap at 95%

    return {
      reason: `Calculated confidence based on ${dataPointsCount} available data points.`,
      evidence: ['Data point counting logic applied.'],
      confidence: 100, // meta confidence is 100%
      data: confidence
    };
  }
}
