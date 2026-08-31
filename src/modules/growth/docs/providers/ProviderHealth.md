# Provider Health

The `ProviderHealthEngine` monitors integration stability.

### Health States
- **Healthy**: Response rate > 95%, latency < 1000ms.
- **Warning**: High latency or frequent 429s.
- **Offline**: Failing consistently (e.g. invalid credentials).
- **Deprecated**: Provider API version is sunset.
- **Disabled**: Manually paused by the administrator.

Health is checked synchronously prior to a batch, or asynchronously via scheduled cron jobs.
