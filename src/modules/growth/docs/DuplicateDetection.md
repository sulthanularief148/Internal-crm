# Duplicate Detection

The `DuplicateDetectionEngine` prevents the fragmentation of company and contact records.

## Strategy
- **Exact Domain Match**: If a company with the identical normalized domain exists, it flags it as an `ExactDomain` duplicate.
- **Exact Email Match**: If a contact with the identical normalized email exists, it flags it as an `ExactEmail` duplicate.
- **Fuzzy Name Match**: (Future) Levenshtein distance matching on company names.

## Prevention
The platform will **not** auto-merge conflicting data. Duplicates are flagged and skipped during automated imports (like CSV), requiring manual intervention if necessary.
