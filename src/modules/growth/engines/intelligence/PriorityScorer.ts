export class PriorityScorer {
  score(digitalPresenceScore: number, industry: string, businessCategory: string): { priority: 'High' | 'Medium' | 'Low', totalScore: number } {
    let totalScore = digitalPresenceScore;

    const highPriorityIndustries = ['Technology', 'Finance', 'Healthcare', 'Software'];
    if (highPriorityIndustries.some(i => industry.toLowerCase().includes(i.toLowerCase()))) {
      totalScore += 30;
    }

    if (businessCategory.toLowerCase().includes('enterprise') || businessCategory.toLowerCase().includes('corporate')) {
      totalScore += 20;
    }

    let priority: 'High' | 'Medium' | 'Low' = 'Low';
    if (totalScore >= 80) priority = 'High';
    else if (totalScore >= 50) priority = 'Medium';

    return { priority, totalScore };
  }
}
