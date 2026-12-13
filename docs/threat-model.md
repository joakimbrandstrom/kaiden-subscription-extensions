# Threat model

This supplements the detailed [security review](security-review.md). No row below is a claim that the protection has passed a live test.

| Boundary | Threat | Required control and evidence |
| --- | --- | --- |
| Host extension | A malicious or replaced extension executes with host permissions before any sandbox exists. | Review and pin artifacts and dependencies; check provenance, install/remove behavior and upgrade rollback. Never treat OCI packaging as isolation. |
| Herdr to Kaiden | A stale workspace mapping or attach operation starts an unexpected agent or connects to a different sandbox. | Keep control tokens and sockets on the host. Require immutable identity, approved runtime and policy bound atomically to launch; fail closed on timeout or unavailable verification. Existing development PTY may start a session. |
| Host filesystem and Git | A mount exposes home, credentials, engine sockets, shared worktree metadata or attacker-controlled Git hooks/config. | Default to independent clones where stronger isolation is required; approve minimal source mounts. Test host and cross-sandbox denial and preserve uncommitted work. |
| CLI credential state | Native clients may store tokens in sandbox files or a keyring accessible to same-user processes; environment variables and alternate account stores may override native login. | Use only supported login and storage; test same-user and cross-workspace reads, precedence, logout, expiry and provider-side revocation separately. Never claim agent-inaccessible credentials without evidence. |
| Network and provider | Broad binary/host allowlists, direct IP connections or an initial permissive policy can permit exfiltration or unintended billing. | Verify default-deny and effective policy from creation through launch, binary paths, DNS/direct IP handling, authentication and inference endpoints, and negative tests. Do not inject a paid API route. |
| Runtime and lifecycle | Wrong gateway, unsupported runtime, failed policy update or session restart launches without intended protections. | Require Kaiden/OpenShell readiness, identity and isolation checks; reject unsupported versions and launch errors. No host fallback. Rootless Podman, SELinux, capabilities, resources and MicroVM support need per-platform verification. |
| Cleanup and logs | Login codes, credentials, terminal history or changes survive teardown or leak through logs. | Use dummy markers for CI, redact output, test explicit logout, revocation, restart, uninstall and deletion; never silently delete repository changes. |

Enforcement applies only to agents launched by this integration; unrelated host shells and manually launched agents are outside its boundary. Provider terms and the exact native storage model remain release gates. No claim is made that gateway storage is available for native OAuth without unsupported token extraction.
