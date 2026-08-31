# Proposal Mapping

## Future Extensibility
The `SalesRecommendationDTO` directly defines the interfaces necessary to pass context to automated document generators. 

When a recommendation is approved in the UI, the system will eventually pipe the `SalesRecommendationDTO` into `IProposalGenerator.generateProposal(dto)`.

This ensures that the rules engine (which decides *what* to sell) is fully decoupled from the generation engine (which decides *how to format* the document).
