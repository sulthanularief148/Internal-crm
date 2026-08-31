# Assessment Categories

The engine divides evaluation into six main categories, providing specialized `AssessmentResultDTO` for each.

1. **SEO**: Search Engine Optimization readiness.
2. **Performance**: Speed and load optimizations.
3. **Accessibility**: Compliance with web accessibility standards (WCAG concepts).
4. **Security**: Data protection and SSL configuration.
5. **BusinessUX**: User experience related to business objectives (Contact, Privacy, Social).
6. **Technical**: Technical readiness (Robots, Sitemaps, Analytics).

Each category yields:
- A `score` (0-100)
- A `confidence` interval (0-100)
- `findings` (Success/Info messages)
- `warnings`
- `recommendations` (Actionable tasks)
