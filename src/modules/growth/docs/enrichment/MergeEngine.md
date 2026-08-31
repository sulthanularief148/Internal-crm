# Merge Engine

The `MergeEngine` is responsible for fusing normalized provider data into the existing company record.

## Strategies
- **High Confidence Wins**: The value with the higher confidence score is retained.
- **Append**: For arrays (e.g., Social Profiles, Technologies), new distinct values are appended.
- **Manual Intervention**: If confidence is identical and values conflict, it flags for manual review.
