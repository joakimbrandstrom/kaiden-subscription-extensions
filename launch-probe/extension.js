'use strict';

const { agents, env, version } = require('@openkaiden/api');

const ollamaEndpoint = 'http://host.openshell.internal:11434/v1';

// Kaiden types the command into the sandbox shell, which can echo the input.
// Verify the marker file independently through OpenShell.
const command = 'umask 077; (set -C; printf "%s-%s\\n" kaiden launch-probe-ok > /tmp/kaiden-launch-probe.ok)';

function isEmptyList(value) {
  return value === undefined || (Array.isArray(value) && value.length === 0);
}

exports.activate = async function activate(context) {
  if (!env.isMac || version !== '0.4.4') {
    throw new Error('Local sandbox launch probe requires Kaiden 0.4.4 on macOS');
  }

  context.subscriptions.push(agents.registerAgent({
    id: 'subscription-research.local-launch-probe',
    name: 'Local sandbox launch probe',
    description: 'Writes a fixed marker in a disposable sandbox. Select a local Ollama model.',
    command,
    configurationFiles: [],
    destinationSkillsFolder: '/tmp/kaiden-launch-probe-skills',
    isSupportedModelType: type => type.name === 'ollama',
    async preWorkspaceStart({ model, workspace }) {
      if (model.llmMetadata?.name !== 'ollama' || model.endpoint !== ollamaEndpoint) {
        throw new Error('Select a model from Kaiden’s built-in local Ollama connection');
      }

      if (workspace.network?.mode !== 'deny' || !isEmptyList(workspace.network.hosts)) {
        throw new Error('Select Deny All with no additional destinations');
      }

      if (
        ![workspace.environment, workspace.mounts, workspace.secrets, workspace.skills].every(isEmptyList) ||
        workspace.mcp !== undefined ||
        workspace.features !== undefined ||
        workspace.image !== undefined
      ) {
        throw new Error('Use a clean workspace with no environment settings, mounts, secrets, skills, MCP or custom image');
      }
    },
  }));
};
