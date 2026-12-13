# Copilot instructions

Follow [AGENTS.md](../AGENTS.md), [architecture](../docs/architecture.md) and [SECURITY.md](../SECURITY.md). Start with the assigned GitHub issue. Validate upstream APIs and provider terms before writing integration code. Do not invent extension hooks or authentication flows. Use official native agents; never build a subscription-to-API proxy. Use test doubles for credentials and fail closed. Keep each PR scoped to one issue and include evidence, test commands, version compatibility and remaining risks.
