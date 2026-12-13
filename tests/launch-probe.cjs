'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(path.join(__dirname, '../launch-probe/extension.js'), 'utf8');

function loadFixture({ isMac = true, version = '0.4.4' } = {}) {
  const registrations = [];
  const api = {
    agents: {
      registerAgent(agent) {
        registrations.push(agent);
        return { dispose() { registrations.length = 0; } };
      },
    },
    env: { isMac },
    version,
  };
  const extension = {};
  runInNewContext(source, {
    exports: extension,
    require(id) {
      assert.equal(id, '@openkaiden/api');
      return api;
    },
  });
  return { extension, registrations };
}

const localModel = {
  llmMetadata: { name: 'ollama' },
  endpoint: 'http://host.openshell.internal:11434/v1',
};
const emptyWorkspace = { network: { mode: 'deny' } };

test('registers on macOS with Kaiden 0.4.4 and accepts the empty local test workspace', async () => {
  const { extension, registrations } = loadFixture();
  const context = { subscriptions: [] };
  await extension.activate(context);
  assert.equal(registrations.length, 1);
  const [agent] = registrations;
  assert.equal(agent.isSupportedModelType({ name: 'ollama' }), true);
  assert.equal(agent.isSupportedModelType({ name: 'openai' }), false);
  await agent.preWorkspaceStart({ model: localModel, workspace: emptyWorkspace });
  context.subscriptions[0].dispose();
  assert.equal(registrations.length, 0);
});

test('refuses other host releases and platforms before registration', async () => {
  for (const fixtureOptions of [{ version: '0.6.0-next' }, { isMac: false }]) {
    const { extension, registrations } = loadFixture(fixtureOptions);
    await assert.rejects(extension.activate({ subscriptions: [] }), /requires Kaiden 0.4.4 on macOS/);
    assert.equal(registrations.length, 0);
  }
});

test('refuses other connections and additional workspace settings', async () => {
  const { extension, registrations } = loadFixture();
  await extension.activate({ subscriptions: [] });
  const [agent] = registrations;

  for (const model of [
    { ...localModel, llmMetadata: { name: 'openai' } },
    { ...localModel, endpoint: 'http://other.example:11434/v1' },
    { ...localModel, endpoint: 'http://host.openshell.internal:11434/v1?unexpected' },
    {},
  ]) {
    await assert.rejects(agent.preWorkspaceStart({ model, workspace: emptyWorkspace }), /built-in local Ollama/);
  }

  for (const network of [undefined, { mode: 'allow' }, { mode: 'deny', hosts: ['other.example'] }]) {
    await assert.rejects(agent.preWorkspaceStart({ model: localModel, workspace: { network } }), /Select Deny All/);
  }

  for (const extra of [
    { environment: [{ name: 'EXAMPLE', value: 'dummy' }] },
    { mounts: [{ host: '/example', target: '/example' }] },
    { secrets: ['fixture'] },
    { skills: ['fixture'] },
    { mcp: { servers: [{ name: 'fixture' }] } },
    { features: { fixture: true } },
    { image: 'registry.example/fixture' },
  ]) {
    const workspace = { ...emptyWorkspace, ...extra };
    await assert.rejects(agent.preWorkspaceStart({ model: localModel, workspace }), /Use a clean workspace/);
  }
});
