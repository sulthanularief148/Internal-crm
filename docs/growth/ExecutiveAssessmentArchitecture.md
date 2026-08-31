# Executive Assessment Architecture

## Overview
The Executive Assessment Engine translates raw, technical findings (Website Audit, Company Intelligence) into high-level business intelligence designed for C-Suite executives (CEO, Founder, MD).

## Rule-Based Constraint
The architecture STRICTLY prohibits AI or external API calls. All assessments are deterministic and driven by rules mapped to `CompanySize`, `Industry`, and `WebsiteAssessmentDTO`.

## Core Engines
1. **DigitalMaturityEngine**: Assesses automation readiness and scalable growth potential.
2. **BusinessRiskEngine**: Evaluates security, compliance, and performance vulnerabilities.
3. **ROIEngine**: Projects financial gains from implementing WebFarm services.
4. **PriorityRoadmapEngine**: Structures findings into an actionable 12-month transformation roadmap.
5. **ExecutivePdfEngine**: Compiles findings into a branded, printable Executive Briefing.

## Data Flow
`CompanyIntelligenceDTO` + `WebsiteAssessmentDTO` -> `ExecutiveAssessmentEngine` -> `ExecutiveAssessmentDTO` -> REST API / PDF Engine.
