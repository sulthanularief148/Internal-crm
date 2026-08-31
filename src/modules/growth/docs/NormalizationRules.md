# Normalization Rules

The `NormalizationEngine` applies standard formatting to incoming raw data to ensure consistency.

## Rules Applied
- **Company Name**: Removes duplicate whitespace and uses Title Case.
- **Email**: Trims whitespace and converts to lowercase.
- **Phone**: Removes all non-numeric characters (except leading `+`).
- **Website**: Ensures URL has an `http://` or `https://` prefix.
- **Domain**: Extracts the core hostname (strips `www.`, `https://`, paths, etc.) for deduplication.
