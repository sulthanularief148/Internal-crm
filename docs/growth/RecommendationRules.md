# Recommendation Rules

The rules governing recommendations are entirely declarative and isolated within their respective sub-engines:

- **Template Engine**: Assigns Enterprise templates for clients >1000 employees. Assigns Healthcare templates if Industry == Healthcare.
- **Engagement Engine**: Recommends "Strategic Partnership" for Enterprises vs "Time & Materials" for Startups.
- **Case Study Engine**: Matches industry strings to known WebFarm case study document IDs.
