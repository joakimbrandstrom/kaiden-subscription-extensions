'use strict';

const { agents } = require('@openkaiden/api');

exports.activate = async function activate(context) {
  const registration = agents.registerAgent({
    id: 'subscription-research.copilot-probe',
    name: 'Copilot probe (launch disabled)',
    description: 'Registration only. No account or model support.',
    command: 'false',
    configurationFiles: [],
    destinationSkillsFolder: '${HOME}/.copilot/skills',
    isSupportedModelType: () => false,
    async preWorkspaceStart() {
      throw new Error('Subscription launch disabled by probe');
    },
  });
  context.subscriptions.push(registration);
};
