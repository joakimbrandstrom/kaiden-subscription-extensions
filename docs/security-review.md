# Security review and compatibility · issue #6

The current artifact is the registration probe from PR #8. Its startup hook rejects every launch. The review below records what the probe demonstrates and what must be verified for each provider before release. See [repository security policy](../SECURITY.md) and [discovery](discovery.md).

## Trust boundaries

| Boundary | Assets and plausible failure | Evidence to collect |
| --- | --- | --- |
| Host → extension | A sideloaded extension is executable host code. A compromised archive, build dependency or action could access the user's files and credentials before OpenShell is involved. | Review the archive contents, manifest entry point, dependency pins, build workflow and provenance. Warm caches and upgrades must still load the intended artifact. [Kaiden archive loader](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/extension/extension-loader.ts#L329-L348) |
| Project → Kaiden | Repository-provided configuration, prompts, MCP definitions and agent tool results are untrusted. Workspace config is persisted before startup, can carry environment entries, and can affect sandbox creation and policy. A failed hook is not proof that no config or gateway resources were created. | Verify that untrusted config cannot weaken the approved policy, inject alternate credentials or select another execution mode. Observe cleanup after a failed start. [Config merge](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/workspace-config-writer.ts#L58-L119) · [Workspace creation](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/agent-workspace-manager.ts#L259-L289) |
| Kaiden → gateway | Gateway identity, provider bindings, images and mounts determine where workloads and credentials land. A wrong gateway or stale workspace binding could give one workspace access intended for another. | Compare the effective gateway, sandbox ID, image, mounts and bound provider resources with the approved request before launch and after reconnect. Verify isolation between two disposable workspaces with distinct dummy values. [Sandbox create options](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/agent-workspace-manager.ts#L356-L391) |
| Gateway → workload | Network controls and credential substitution are separate from visibility of CLI-managed state. A tool running alongside an agent might be able to read a credential stored by that CLI. Some filesystem policy modes depend on kernel support. | Inspect effective filesystem and network policy on each supported driver. Test reads from an untrusted process in the same workspace and from a second workspace. Block release where credentials are readable by unauthorized processes. [OpenShell policy guidance](https://github.com/ai-openshell/openshell/blob/2b9b535669d7348d109ca3193a8114eb30d53435/docs/security/best-practices.mdx#L27-L54) · [Filesystem compatibility](https://github.com/ai-openshell/openshell/blob/2b9b535669d7348d109ca3193a8114eb30d53435/docs/security/best-practices.mdx#L168-L194) |
| Workload → provider | An allowed host can still receive sensitive data. A broad binary pattern, wildcard host or uninspected endpoint may grant more access than intended. Login, inference and refresh may need different endpoints. | Run a positive native CLI request against an approved endpoint and negative checks with an unapproved endpoint and a separate test binary. Verify the initial policy during provisioning as well as policy after readiness. Keep provider login and inference permissions scoped to the installed CLI. [Network rule guidance](https://github.com/ai-openshell/openshell/blob/2b9b535669d7348d109ca3193a8114eb30d53435/docs/security/best-practices.mdx#L100-L110) · [Kaiden policy application](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/agent-workspace-manager.ts#L394-L423) |
| Cleanup and observability | CLI state, staged archives, project files or labeled secrets may survive teardown. Host logs include errors from sandbox startup and cleanup. Deletion waits and provider cleanup are best effort in some paths. | Verify local logout and separate provider-side revocation, then inspect restart, removal and uninstall for residual handles and credential values. Scan logs, arguments, temporary files, telemetry and diagnostic output with dummy markers. [Workspace deletion](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/agent-workspace-manager.ts#L638-L692) · [Extension deactivation](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/extension/extension-loader.ts#L2014-L2047) |

## Compatibility results

| Kaiden pin | Associated OpenShell pin | Evidence | Runtime status |
| --- | --- | --- | --- |
| v0.4.4 · `0121e1f14a3240079f97bb1d0d62c99348b604b7` | v0.1.8 · `f3d976590d3eb1379690a2abaf0f0e26c21d487d` | Registration probe passed with isolated upstream method and stubbed host services. [CLI pin](https://github.com/openkaiden/kaiden/blob/0121e1f14a3240079f97bb1d0d62c99348b604b7/extensions/openshell/package.json#L1-L9) | Linux x86_64 desktop install, activation, registration, uninstall and restart passed on the probe. Upgrade, rollback, sandbox and provider validation remain pending. |
| Development · `fe39847a4255801fbe24d92cc9572a3bec975c0c` | v0.1.12 · `2b9b535669d7348d109ca3193a8114eb30d53435` | Same probe passed. The manifest's Windows gateway version differs from the CLI pin. [CLI and gateway pins](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/extensions/openshell/package.json#L1-L10) | Pending desktop installation, upgrade, rollback, sandbox and provider validation |

A separate CLI-only smoke test connected OpenShell v0.1.8 to the temporary local gateway booted by Kaiden v0.4.4. `openshell --gateway kaiden-local sandbox create --name sub-arch-probe --no-keep -- /bin/echo SUBSCRIPTION_PROBE_SANDBOX` allocated a sandbox, pulled its image and waited for the VM supervisor. The VM provisioning process exited with status 1 before the command ran. OpenShell reported deleting the test sandbox. No `/dev/kvm` device was present in the environment. The test did not establish the cause of the VM exit or validate workspace isolation.

2026-12-13 · Linux x86_64, Node 24.22.3. Tested a new ZIP made from the probe source, validated ZIP integrity, compared both extracted files with the source, checked JavaScript syntax and reran the registry assertions. The assertions cover activation, duplicate rejection, preservation of a built-in registration, disposal and refusal to start. An engine declaration in the manifest is not a tested platform or version guarantee.

```sh
# Run from the repository root with a local Kaiden clone that has both pins.
probe_test_dir=$(mktemp -d)
zip -j "$probe_test_dir/probe.cdix" probe/package.json probe/extension.js
unzip -t "$probe_test_dir/probe.cdix"
unzip -Z -1 "$probe_test_dir/probe.cdix"
unzip -q "$probe_test_dir/probe.cdix" -d "$probe_test_dir/unpacked"
cmp probe/package.json "$probe_test_dir/unpacked/package.json"
cmp probe/extension.js "$probe_test_dir/unpacked/extension.js"
node --check "$probe_test_dir/unpacked/extension.js"
node --check check.mjs
node check.mjs /path/to/kaiden "$probe_test_dir/unpacked"
```

All commands passed for this artifact. Node emitted the expected warning about experimental type stripping. Kaiden and OpenShell runtime tests require a compatible host and working gateway. The probe itself exercises neither the loader nor any live workspace.

## Remaining verification

| Scenario | Check before claiming support |
| --- | --- |
| Install, update and rollback | In a disposable Kaiden profile, inspect the archive and install it. Verify the displayed version and exactly one registration. Update, restart, roll back and restart. Confirm there is no stale activation or automatic reimport from the staged archive. Repeat on each supported host pair. |
| Coexistence and uninstall | Install a second independent extension. Removing one must leave the other's registration and workspace resources intact. Restart and confirm removed entries, terminal sessions and labeled objects are gone. Verify the active-workspace uninstall behavior explicitly. |
| Workspace readiness and denial | With dummy settings, exercise unavailable gateway, rejected policy, missing binary, missing auth and startup failure. Verify no local process starts and no activation is reported on sandbox creation alone. Check provisioning and cleanup independently. |
| Credential scope and redaction | Verify both authorized and denied reads using dummy values in separate workspaces. Confirm state is outside shared project data, no stale credential is injected, and logs, temporary files, telemetry and CI output contain no marker values. |
| Expiry, refresh, revocation and restart | Test failure states first with dummy credentials. When a supported native flow exists, run an opt-in test with an eligible account outside CI. Confirm expiry or failed refresh blocks inference, provider revocation stops access, and restart restores only authorized sessions. |
| Egress and billing | Inspect the actual enforced policy and confirm a harmless native inference request through the selected account. Confirm that injected API keys, alternate account sources and unsupported policy inputs cannot select another route. Record outcome and policy version without secrets. |

## Provider release status

- **Copilot** · Pending native CLI flow, organizational eligibility, isolation and cleanup. Check CLI credential precedence and revocation as separate from local logout. Review the terms for the actual plan, including any usage charges. [CLI authentication](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli) · [GitHub additional product terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features)
- **Codex** · Pending native ChatGPT sign-in in a verified workspace. The OpenShell app-server sample is evidence of an upstream integration, but its credential-transfer steps are outside this project's requirements. Confirm account eligibility, device authorization and documented native credential storage before testing. [Codex authentication](https://developers.openai.com/codex/auth) · [OpenAI terms](https://openai.com/policies/terms-of-use/) · [OpenShell app-server sample](https://github.com/ai-openshell/openshell/blob/2b9b535669d7348d109ca3193a8114eb30d53435/examples/codex-app-server/README.md#L45-L73)
- **Claude Code** · Blocked for a third-party Claude.ai login integration under the published OAuth and credential intermediation restrictions. Only reconsider with official support for this integration. [Anthropic legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)

The reviewed ZIP contains exactly `package.json` and `extension.js`. Its single module reference, `@openkaiden/api`, is resolved by the host. There are no bundled third-party packages, credential files or release outputs. `check.mjs` reads pinned Apache-2.0 Kaiden source from a separate clone and is outside the ZIP. Release review of any provider bundle must cover its complete contents, licenses, dependency scan and tested versions. A subscription provider package still needs maintainer release approval. [Host API injection](https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/extension/extension-loader.ts#L352-L364)
