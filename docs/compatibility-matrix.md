# Compatibility matrix

This matrix separates observed tests from source review. No provider subscription or Herdr–Kaiden end-to-end integration is supported yet. Details and commands are in [discovery](discovery.md), [security review](security-review.md), and [Herdr feasibility](herdr-feasibility.md).

| Component | Version / platform | Evidence | Status and remaining work |
| --- | --- | --- | --- |
| External registration probe | Kaiden v0.4.4, Linux x86-64 | Existing desktop test installed, activated, registered, uninstalled and checked restart. | Registration only; archive cleanup was incomplete. No authentication or agent workspace launch. |
| External registration probe | Kaiden v0.4.4, macOS | Existing report confirms activation and removal/restart of the packaged probe. | Desktop registration only. macOS version and hardware were not recorded. |
| Current local smoke extension | Kaiden v0.4.4, macOS | Maintainer reported local Development Mode start in the issue #16 worktree. | Separate, uncommitted OCI smoke package; no workspace launch, inference or uninstall proof in this test. |
| Registry harness | Kaiden `0121e1f` and `fe39847`, Node 26.12.0, macOS | `node check.mjs <pinned-source> <probe>` passed both pinned registry methods on 2026-12-13. | Stubbed registry, not a desktop or sandbox integration test. Node differs from the project's documented 24.22.3 baseline. |
| OpenShell | v0.1.8, macOS | Existing separate CLI-only echo and cleanup reported by maintainer. | Does not prove Kaiden extension launch or network-policy enforcement. |
| OpenShell | v0.1.8, Linux x86-64 | Existing sandbox attempt failed because `/dev/kvm` was unavailable. | No successful Linux sandbox execution recorded; rootless Podman and stronger isolation still require host-specific tests. |
| Kaiden development | `26b303c`, OpenShell 0.1.12 manifest | Source review only; model requirement and launch/policy gaps remain. | No compatibility or desktop runtime claim. |
| Herdr | v0.9.5, Linux x86-64 | Existing report tested repository worktree and snapshot commands with a fixture. | Kaiden provisioning, attach, policy verification and restart are untested. macOS and Windows untested. |
| Copilot / Codex | Native CLI login | Official provider flows documented; no live account used. | Subscription inference, storage, revocation and isolation unverified. |
| Claude Code | Native CLI login | Anthropic published restrictions and conditional hosting terms reviewed. | Blocked until the exact integration and terms are confirmed. |

No update, rollback, parallel isolation, expired/revoked credential, direct-IP policy bypass or performance results are claimed. CI must use dummy credentials; live tests require an explicitly authorized disposable environment.
