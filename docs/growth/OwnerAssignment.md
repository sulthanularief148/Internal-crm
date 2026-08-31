# Owner Assignment

## Routing Logic
Recommends the best internal resource to handle the lead based on company size and urgency.

## Strategies
- `Enterprise Consultant`: Target is Enterprise or Employee Count > 500.
- `Founder`: Target is Enterprise AND Temperature is Hot/Very Hot.
- `CEO`: Target is Startup AND Temperature is Very Hot.
- `Sales Executive`: Default routing.

*Note: Assignments are currently recommended only. Auto-assignment will be handled by `IAutomaticCrmAssignment` in future extensions.*
