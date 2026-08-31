# Provider Versioning

When APIs update (e.g. Google Places v1 to v2), we rely on `growth_provider_versions` to track changes safely.

- The older version class (`GooglePlacesV1Provider`) remains in the registry with `Deprecated` status.
- A new class (`GooglePlacesV2Provider`) is created.
- End-users or profiles migrate configurations over without downtime.
