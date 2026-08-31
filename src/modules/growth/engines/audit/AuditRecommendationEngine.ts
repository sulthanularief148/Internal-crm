import { AuditRecommendationDTO } from '../../models/WebsiteAuditReportDTO';
import { WebsiteAssessmentDTO } from '../../models/WebsiteIntelligenceDTO';

export class AuditRecommendationEngine {
  generate(assessment: WebsiteAssessmentDTO): AuditRecommendationDTO[] {
    const recommendations: AuditRecommendationDTO[] = [];

    if (assessment.seo.score < 75) {
      recommendations.push({
        title: 'Technical SEO Overhaul',
        description: 'Address missing meta tags, broken links, and optimize site structure.',
        evidence: assessment.seo.weaknesses?.[0] || 'Meta descriptions missing or not optimized.',
        businessImpact: 'Increase organic traffic and reduce reliance on paid acquisition.',
        priority: 'High',
        estimatedBenefit: '20-30% increase in organic visibility.',
        recommendedService: 'SEO & Web Modernization Package',
        estimatedTimeline: '2-4 weeks',
        estimatedComplexity: 'Medium',
        confidence: 85
      });
    }

    if (assessment.performance.score < 70) {
      recommendations.push({
        title: 'Core Web Vitals Optimization',
        description: 'Optimize image loading, reduce JavaScript execution time, and leverage edge caching.',
        evidence: assessment.performance.weaknesses?.[0] || 'LCP (Largest Contentful Paint) exceeds 2.5 seconds.',
        businessImpact: 'Lower bounce rates and improve user retention.',
        priority: 'High',
        estimatedBenefit: 'Faster load times leading to higher conversion rates.',
        recommendedService: 'Performance Optimization Retainer',
        estimatedTimeline: '2 weeks',
        estimatedComplexity: 'Medium',
        confidence: 90
      });
    }

    if (assessment.security.score < 80) {
      recommendations.push({
        title: 'Security Hardening',
        description: 'Implement strict CSP, update dependencies, and configure secure headers.',
        evidence: assessment.security.weaknesses?.[0] || 'Content Security Policy (CSP) header is missing.',
        businessImpact: 'Mitigate risk of data breaches and maintain compliance.',
        priority: 'Critical',
        estimatedBenefit: 'Enterprise-grade security posture.',
        recommendedService: 'Security Audit & Remediation',
        estimatedTimeline: '1-2 weeks',
        estimatedComplexity: 'High',
        confidence: 95
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        title: 'Continuous Optimization',
        description: 'Maintain high standards through regular audits and A/B testing.',
        evidence: 'Baseline scores are healthy; shifting focus to iterative conversion optimization.',
        businessImpact: 'Sustained growth and market leadership.',
        priority: 'Low',
        estimatedBenefit: 'Incremental revenue growth.',
        recommendedService: 'Growth Partnership Retainer',
        estimatedTimeline: 'Ongoing',
        estimatedComplexity: 'Low',
        confidence: 80
      });
    }

    return recommendations;
  }
}
