# Test external agent launch on macOS

The registration probe established that Kaiden can install, activate and remove an external agent. The separate OpenShell echo check established that the sandbox boots. This test joins those paths. Kaiden launches a new test agent that writes a fixed marker inside its workspace sandbox. The command performs no inference.

Use the **issue-6/security-review** branch, Kaiden **0.4.4**, its bundled OpenShell **0.1.8**, the healthy `kaiden-local` gateway and a real local Ollama model visible in Kaiden. The test only needs model selection. If you have Ollama but no local model, `ollama pull smollm2:135m` downloads a small model while Ollama is running. Install Ollama from its official macOS installer if you choose to set it up. Leave Ollama bound to its default local address. [Ollama macOS setup](https://docs.ollama.com/macos) · [Local model](https://ollama.com/library/smollm2:135m)

## Install the launch probe

Install the packaged `.cdix` with the scan directory below. Kaiden v0.4.4's **Add a local folder extension** action still requires an `engines.podman-desktop` field. The Kaiden-specific probe declares `engines.kaiden`, so that action rejects the folder even though Kaiden can activate the packaged probe. The dialog refers to manifest compatibility. [Kaiden folder loader](https://github.com/openkaiden/kaiden/blob/0121e1f14a3240079f97bb1d0d62c99348b604b7/packages/main/src/plugin/extension/extension-development-folders.ts#L134-L147)

From your existing clone, quit Kaiden and run:

```sh
git fetch origin
git switch issue-6/security-review
git pull --ff-only
probe_scan_dir="${KAIDEN_HOME_DIR:-$HOME/.local/share/kaiden}/plugins-scanning"
mkdir -p "$probe_scan_dir"
zip -j "$probe_scan_dir/local-launch-probe.cdix" launch-probe/package.json launch-probe/extension.js
open -a Kaiden
```

Confirm **Local sandbox launch probe** is Active in **Extensions → Installed**.

## Start an empty workspace

Use the full **Continue** path in **Workspaces → New Workspace**. The test uses a new workspace with the following settings:

1. **Workspace**. Use `kaiden-local` and give the workspace a fresh name, such as `launch-probe-test`. Leave **Project folder** and **Saved project** empty.
2. **Agent & Model**. Select **Local sandbox launch probe** and an existing local **Ollama** model. Leave the image at its default.
3. **Tools & Secrets**. Expand the customization panel and clear selections for skills, MCP servers, secrets and knowledge. Leave the new agent's default workspace configuration unchanged.
4. **File System**. Select **No host filesystem access**.
5. **Networking**. Select **Deny All**, leave additional destinations blank, then click **Start Workspace**.

The startup hook rejects another model endpoint, visible workspace additions or a different network selection before sandbox creation. Kaiden handles model selection and some configuration work earlier. Use the full wizard so you can check everything it sends. Kaiden also adds the selected local Ollama endpoint to sandbox policy independently of **Deny All**. The probe grants no destinations of its own. [Workspace wizard](https://github.com/openkaiden/kaiden/blob/0121e1f14a3240079f97bb1d0d62c99348b604b7/packages/renderer/src/kaiden/lib/agent-workspaces/AgentWorkspaceCreate.svelte#L458-L515) · [Model endpoint policy](https://github.com/openkaiden/kaiden/blob/0121e1f14a3240079f97bb1d0d62c99348b604b7/packages/main/src/plugin/openshell-cli/openshell-network-policy.ts#L186-L227)

## Verify and clean up

Once the workspace is ready, run these from your Mac terminal. Substitute the workspace name you chose and adjust the binary path if Kaiden is installed outside `/Applications`.

```sh
kaiden_openshell="/Applications/Kaiden.app/Contents/Resources/openshell/openshell"
probe_workspace="launch-probe-test"
"$kaiden_openshell" --gateway kaiden-local sandbox exec --name "$probe_workspace" \
  --no-login-shell --no-tty -- /bin/cat /tmp/kaiden-launch-probe.ok
"$kaiden_openshell" --gateway kaiden-local sandbox provider list "$probe_workspace"
"$kaiden_openshell" --gateway kaiden-local policy get "$probe_workspace" --full -o json
```

The file should contain `kaiden-launch-probe-ok`. The provider list should be empty. Check the effective policy separately for unexpected endpoints, including inherited gateway rules. The selected model can account for a `kdn-model` entry for `host.openshell.internal:11434`. The marker proves command execution inside the identified sandbox. It does not establish a model-free launch or subscription login.

Delete the test workspace in Kaiden, then uninstall **Local sandbox launch probe**. Remove the staged `local-launch-probe.cdix` before restarting. Report the marker, provider count and any unexpected policy entries as a summary without posting full diagnostics.

## Development checks

`node tests/launch-probe.cjs` passed using Node 24.22.3 and a stubbed Kaiden extension API. It checks version and platform gating, registration and disposal, acceptance of the intended local connection and refusal of other endpoints or workspace settings. The live macOS workspace test remains pending.
