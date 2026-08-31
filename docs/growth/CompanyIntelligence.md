# Company Intelligence Engine

## Overview
The Company Intelligence Engine enriches imported company data by inferring intelligence through a strict rule-based system. It generates an intelligence profile, calculates scores, and recommends services.

## Core Principles
1. **Rule-Based**: Relies purely on configurable business rules. No AI or external APIs are used.
2. **Pipeline Integration**: Acts as a standalone stage (`02a-IntelligenceStage`) within the Growth Import Pipeline.
3. **Immutability of Source**: Does not modify the raw imported data, only appends intelligence via `PipelineContext.intelligence`.

## Key Components
- **BusinessClassifier**: Infers industry, category, and region.
- **DigitalPresenceAnalyzer**: Evaluates website, email, and social links to score digital maturity.
- **PriorityScorer**: Calculates lead priority based on industry relevance and digital presence.
- **ServiceRecommendationEngine**: Suggests services like SEO, CRM, and Redesign based on rules.

## Architecture
Data flows through the pipeline -> Engine analyzes data -> Pipeline completes Import -> Orchestrator intercepts `CompanyImported` event -> Orchestrator calls `Engine.store` to persist to Database.
