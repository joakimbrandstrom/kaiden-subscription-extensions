# Security policy

This project handles authentication and is currently in design/feasibility. No version is supported for production use yet.

## Reporting
Use GitHub private vulnerability reporting if enabled: https://github.com/joakimbrandstrom/kaiden-subscription-extensions/security/advisories/new. If unavailable, open a public issue requesting a private contact channel without including exploit details, logs or credentials. Do not disclose vulnerabilities or secrets publicly.

## Security requirements
- Use only provider-documented native authentication and permitted integration mechanisms; never proxy subscription credentials to generic inference endpoints.
- Keep secrets out of source, logs, command arguments, screenshots, telemetry and CI artifacts. Prefer supported host credential stores and least privilege; assess the actual credential exposure of native agents.
- Explicit provider-specific outbound network policies, no broad wildcard exceptions without review.
- No silent API billing fallback, policy bypass, or downgrade of sandbox protections.
- Support logout/revocation and cleanup; isolate accounts/workspaces where supported.
- Test credential expiration, revoked access, injection attempts, unauthorized workspace reads and failed refresh. Use dummy credentials for automated tests.
- Pin dependencies and upstream versions, check licenses and vulnerabilities, review release artifacts. Never use real credentials in public CI.

Treat all workspace files, prompts, tool results and external content as untrusted. Document unresolved threats before release.
