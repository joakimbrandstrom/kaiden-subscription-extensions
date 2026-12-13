# Architecture (proposed)

Status: design hypothesis, not verified compatibility.

For the pinned source investigation, implementation gates and observed tests, see [upstream analysis](upstream-analysis.md), [compatibility matrix](compatibility-matrix.md), [threat model](threat-model.md) and [ADR 0001](architecture-decisions/0001-agent-managed-sandboxes.md). None establishes subscription readiness.

## Structure
A monorepo with three independently packaged extensions:
- extensions/copilot-subscription
- extensions/codex-subscription
- extensions/claude-subscription

Use TypeScript if upstream confirms that is the supported extension tooling. Shared packages are optional and should be bundled independently. Do not commit generated scaffolding or dependencies before the extension contract is known.

## Target flow
1. User installs a provider extension in Kaiden.
2. User selects native subscription authentication and completes the provider's documented login flow.
3. Kaiden creates a workspace with the selected native agent and approved network policy.
4. Supported credential handling and agent execution occur within the documented Kaiden/OpenShell trust boundaries.
5. The native agent communicates with the provider using the eligible subscription; no API-key fallback.
6. Logout, expiration, workspace removal and extension uninstall trigger supported cleanup. Other extensions remain unaffected.

The preferred trust model keeps long-lived credentials out of untrusted workspace processes where supported. Do not claim gateway-managed refresh or isolation until verified; if the official client requires local credentials, evaluate that risk explicitly and obtain review before enabling.

## Discovery gate (blocks implementation)
- Confirm current upstream project URLs, release versions, license, third-party extension packaging/distribution, extension APIs and lifecycle hooks.
- Trace built-in agent configuration, workspace creation, provider selection, network policies, secrets and logout.
- Compare official native CLI/SDK authentication and OpenShell provider examples; document compatibility and restrictions by provider.
- Test a minimal external extension against pinned versions; prove install, activate, register, workspace launch and uninstall.
- If hooks are missing, document the exact gap and propose a minimal upstream change. Do not fork by default.

## Provider sequence
Copilot first (native GitHub sign-in), Codex second (native ChatGPT sign-in), Claude Code third (native Claude sign-in). Each is gated on official supported integration and eligibility. Review provider terms independently. Never convert personal subscription tokens into a general-purpose API.

## Test strategy
Mocked unit tests for auth state, policy and errors; integration tests against supported Kaiden/OpenShell versions; opt-in manual live tests using an eligible test account (never secrets in CI); verify login, successful workspace inference, logout, expiration, isolation, restart, update and uninstall. Maintain a compatibility matrix with evidence. No automatic release until review.
