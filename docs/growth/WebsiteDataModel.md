# Website Data Model

The Website Intelligence Engine utilizes 7 isolated tables in the Growth schema:

1. `growth_website_profiles`: Stores the root profile, URL, and last scanned date.
2. `growth_website_assessments`: Stores the raw JSON results and high-level score/confidence per category.
3. `growth_website_scores`: Stores normalized integer scores for the 6 categories, plus `overall_score` and `priority`.
4. `growth_website_rules`: Stores JSON configurations to dictate how assessment engines evaluate raw data.
5. `growth_website_findings`: Stores individual line-item findings (Successes, Warnings).
6. `growth_website_recommendations`: Stores actionable services or tasks recommended to improve the website.
7. `growth_website_versions`: A historical snapshot table for tracking website changes over time (architecture prepped).
