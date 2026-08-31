# Confidence Scoring Engine

Confidence scores (0-100) are assigned to every enriched field.

## Calculation Factors
1. **Source Reliability**: A direct API (e.g., Clearbit) has a higher base reliability than a generic web scraper.
2. **Data Completeness**: A contact with First Name, Last Name, Email, and LinkedIn gets a higher score than a contact with just an Email.
3. **Cross-Validation**: If Provider A and Provider B return the same Phone Number, the confidence for that field increases.
