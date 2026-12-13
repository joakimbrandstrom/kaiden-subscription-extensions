# GitHub Copilot subscription feasibility

Issue #3 is blocked by [workspace discovery](../discovery.md) and #2 tooling. The Copilot CLI has a documented native sign-in flow. The pinned Kaiden sources lack a native-mode workspace choice that skips inference model selection and secret provisioning. The fixture below validates the existing wrapper's behavior. Packaging and live sign-in depend on proving a supported workspace path.

## Provider contract

- Target GitHub OAuth through `copilot login` or the interactive `/login` command. The CLI offers browser and device code flows. `/user` can verify the active account interactively. Confirm effective Copilot access before testing inference. Organization and enterprise administrators can disable Copilot CLI even for users who have a seat. Review the agreement for the account's plan and purchasing channel. [CLI authentication], [CLI prerequisites], [Organization policies], [GitHub product terms].
- Check the test account's Copilot usage limits and additional usage budget before inference. Copilot CLI consumes GitHub plan allowance. Additional GitHub charges are possible with a paid usage budget. A separate inference key and automatic BYOK switching are outside the subscription design. [Individual billing], [Organization billing].
- Native OAuth normally uses the OS keychain. Headless Linux without Secret Service can prompt to store the credential in plaintext. Verify an isolated supported keychain before using live credentials, and decline the plaintext prompt. An environment token or authenticated `gh` installation can select a different credential. Prevent inheritance of both and use a clean CLI profile. [CLI authentication].
- `/logout` removes local Copilot OAuth state for the login. Remote revocation is a separate GitHub account action. Validate that logout causes a subsequent `/user` or inference attempt to require login. Check residual credentials after restart and with other workspaces still active. [CLI authentication].

## Pinned upstream evidence

| Component | Evidence and consequence |
| --- | --- |
| Kaiden v0.4.4 and development commit | Both built-in Copilot extensions generate a shell wrapper that conditionally maps vault keys into `COPILOT_PROVIDER_API_KEY`. The workspace hook can set `COPILOT_PROVIDER_BASE_URL` using selected provider metadata and endpoint. The built-in registers agent ID `copilot` and profile ID `copilot`. A separate extension needs unique IDs. [Stable Copilot source], [Development Copilot source], [Registration and disposal]. |
| Kaiden workspace renderer and manager | The development wizard requires a selected model and submits its ID. The manager rejects a missing model before looking up the agent. It provisions the model secret before the pre-start hook and passes selected secret names to OpenShell. A hook alone cannot guarantee native login or suppress the earlier provisioning. [Wizard], [Workspace manager], [Providers binding]. |
| OpenShell v0.1.8 and v0.1.12 | The Copilot examples are identical in both tags. They require a token credential, constrain executable paths and list Copilot service endpoints. GitHub's published allowlist includes authentication on github.com and user management on api.github.com, both absent from the sample. Treat the allowlist as upstream evidence for review. Validate actual initiating binaries and destinations for the selected flow inside the sandbox. [v0.1.8 profile], [v0.1.12 profile], [Copilot allowlist]. |
| Copilot CLI v1.0.125 | Latest stable GitHub release found on 2026-12-13. Tag resolves to `10bd9d3b484fb6b27ebe403952f59c9510c288c2`. This is a candidate for live validation. The binary version and path in Kaiden's effective agent image remain unverified. [CLI release]. |

## No-auth fixture

Run with Node 24 and a trusted Kaiden checkout containing the v0.4.4 tag and development commit `fe39847a4255801fbe24d92cc9572a3bec975c0c`.

```sh
node --check tests/copilot-command.mjs
node tests/copilot-command.mjs /path/to/kaiden
```

Both revisions passed with Node 24.22.3. The test extracts the pinned source's command builder and evaluates its output in a shell with a clean environment and temporary executable search path. A stub stands in for Copilot. Four cases verified that a standalone provider key leaves the bridge idle, a provider base URL activates it, and explicit BYOK or GitHub token environment variables survive the wrapper. The fixture uses synthetic values and performs no network or authentication operation. The source remains in the upstream checkout.

## Acceptance checks for a native workspace

1. Verify Kaiden can launch a user-selected native agent through an explicit route with zero inference providers bound and approved policy in effect. If no such route is available, take the workspace hook proposal from #1 upstream. Avoid a dummy model or synthetic inference provider.
2. On the supported route, prove that the effective image and binary are pinned and that the CLI has a workspace-scoped keychain. With dummy inputs, reject inherited token variables, BYOK settings, host account stores and GitHub CLI fallback. Check that project settings and untrusted same-user processes cannot read credentials or change the launch mode. Verify policy before execution, and deny unapproved egress with the actual executable paths.
3. In an opt-in disposable test workspace, use the native login flow and check the active account inside the sandbox. Confirm one harmless inference succeeds on the expected GitHub plan. Record versions, policy pass/fail and subscription usage outcome with account data omitted. Test missing and revoked auth, incompatible policy, restart after logout, and separate workspace identities.
4. Verify install, upgrade and removal for the independent package. During removal verify state and process cleanup, provider-side revocation separately, and continued operation of unrelated workspaces. Record results with #6 before release.

[CLI authentication]: https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli
[CLI prerequisites]: https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli
[Organization policies]: https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-organization/manage-policies
[GitHub product terms]: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#github-copilot
[Individual billing]: https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing
[Organization billing]: https://docs.github.com/en/copilot/concepts/billing-and-usage/organizations-and-enterprises/billing
[Copilot allowlist]: https://docs.github.com/en/copilot/reference/copilot-allowlist-reference
[CLI release]: https://github.com/github/copilot-cli/releases/tag/v1.0.125
[Stable Copilot source]: https://github.com/openkaiden/kaiden/blob/0121e1f14a3240079f97bb1d0d62c99348b604b7/extensions/copilot/src/extension.ts#L94-L172
[Development Copilot source]: https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/extensions/copilot/src/extension.ts#L94-L172
[Registration and disposal]: https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/extensions/copilot/src/extension.ts#L205-L212
[Wizard]: https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/renderer/src/kaiden/lib/agent-workspaces/AgentWorkspaceCreate.svelte#L469-L509
[Workspace manager]: https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/agent-workspace-manager.ts#L203-L279
[Providers binding]: https://github.com/openkaiden/kaiden/blob/fe39847a4255801fbe24d92cc9572a3bec975c0c/packages/main/src/plugin/agent-workspace/agent-workspace-manager.ts#L333-L369
[v0.1.8 profile]: https://github.com/ai-openshell/openshell/blob/f3d976590d3eb1379690a2abaf0f0e26c21d487d/providers/copilot.yaml#L26-L73
[v0.1.12 profile]: https://github.com/ai-openshell/openshell/blob/2b9b535669d7348d109ca3193a8114eb30d53435/providers/copilot.yaml#L26-L73
