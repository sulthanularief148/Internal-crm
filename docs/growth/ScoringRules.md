# Scoring Rules

Scoring is handled by the `PriorityScorer` and `DigitalPresenceAnalyzer`.

## Digital Presence Score (Max 100)
- Website Present: +40
- Professional Email (non-free): +20
- LinkedIn URL Present: +20
- Google Business URL Present: +10
- Other Social Links Present: +10

## Professional Score
- Professional Email Present: 100
- Free Email: 50

## Total Priority Score
Calculated by taking the Digital Presence Score and adding modifiers:
- +30 if Industry is in `['Technology', 'Finance', 'Healthcare', 'Software']`
- +20 if Business Category indicates `Enterprise` or `Corporate`

## Priority Assignment
- **High**: Total Score >= 80
- **Medium**: Total Score >= 50
- **Low**: Total Score < 50
