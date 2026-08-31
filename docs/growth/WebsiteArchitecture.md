# Website Architecture

## Overview
The Website Intelligence Engine evaluates websites based on a rule-based assessment architecture. It avoids direct web crawling, Lighthouse, or AI integrations for now.

## Core Components
1. **WebsiteIntelligenceEngine**: The orchestrator that coordinates all assessment engines.
2. **Assessment Engines**: Six specialized engines (`SEO`, `Performance`, `Accessibility`, `Security`, `BusinessUX`, `Technical`) that implement `IWebsiteAssessmentEngine`.
3. **Pipeline Integration**: Implemented via `02b-WebsiteIntelligenceStage` inside the standard Growth Import Pipeline.

## Execution Flow
1. Data ingested into Pipeline context.
2. `WebsiteIntelligenceStage` intercepts and extracts `website_url`.
3. Passes to `WebsiteIntelligenceEngine.analyze()`.
4. Engine calls all 6 specialized engines asynchronously/synchronously.
5. `WebsiteAssessmentDTO` is returned and appended to context.
6. Pipeline finishes processing.
7. Orchestrator fires `CompanyImported` event.
8. Event listener calls `WebsiteIntelligenceEngine.store()` to persist results into 7 specific tables.
