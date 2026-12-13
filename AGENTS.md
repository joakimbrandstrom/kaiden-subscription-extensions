# Coding agent instructions

## Mission
Build three independently installable Kaiden extensions for native subscription authentication: GitHub Copilot, Codex and Claude Code. Do not promise support before it is demonstrated.

## Workflow
1. Read README.md, docs/architecture.md, SECURITY.md and the assigned issue.
2. First establish the actual upstream Kaiden and OpenShell repositories, pinned releases/commit SHAs, extension contract, packaging and agent launch mechanism. Inspect existing built-in extensions and open issues. Record evidence with links and line references. Treat prior architectural ideas as hypotheses, not API contracts.
3. For each provider, check official authentication documentation and terms. Prefer the native CLI or officially supported SDK and provider-owned sign-in flows. If the necessary capability is not exposed or permitted, stop and document the gap; propose upstream hooks rather than inventing a workaround.
4. Work on one issue per branch/PR. Keep changes small, testable and reviewable. Do not modify upstream repositories, push directly to main, merge PRs, or publish releases without approval.
5. Include commands, tested versions, actual test results, limitations, licensing/provenance of reused code and security implications in the PR.

## Hard constraints
- No API-key requirement for subscription mode; no paid API fallback or unofficial subscription-to-API proxy.
- Never reverse-engineer or replay private auth endpoints, impersonate clients, circumvent quotas or use unsupported token extraction.
- Never commit, print or expose credentials, auth files, real prompts or account identifiers. Use dummy secrets in tests.
- Fail closed on missing auth, unsupported versions, incompatible policies or expired credentials. Never silently disable sandbox isolation.
- Independent provider packages; shared utilities must not require another extension to be installed.
- Minimize dependencies and permissions; respect upstream licenses. No company-specific material in this public project.

## Definition of done
Documented install/update/uninstall; native login and logout/revocation; verified workspace launch and inference through an eligible subscription; provider-specific network policy; tested expired/revoked credentials and failure paths; no credentials leaked to logs or unauthorized sandbox processes; reproducible tests; explicit compatibility matrix. No claims of production readiness without evidence.
