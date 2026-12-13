// Run from the repository root with a local Kaiden clone as the first argument.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';

const dir = process.argv[3] ?? 'probe';
const read = file => readFileSync(dir + '/' + file, 'utf8');
const manifest = JSON.parse(read('package.json'));
const source = read(manifest.main);
const registry = 'packages/main/src/plugin/agent-registry.ts';
for (const sha of [
  '0121e1f14a3240079f97bb1d0d62c99348b604b7',
  'fe39847a4255801fbe24d92cc9572a3bec975c0c',
]) {
  // Exercise the pinned method in isolation. Stub Electron events and disposal.
  const ts = execFileSync('git', ['-C', process.argv[2], 'show', sha + ':' + registry], { encoding: 'utf8' });
  const method = ts.match(/^  registerAgent\(agent: Agent\): Disposable \{[\s\S]*?^  \}/m);
  assert.ok(method, 'review changed registry signature');
  const agents = runInNewContext(stripTypeScriptTypes('({' + method[0] + '})'), {
    Disposable: { create: dispose => ({ dispose }) },
  });
  const events = [];
  const registrations = new Map([['copilot', {}]]);
  Object.assign(agents, {
    agentRegistrations: registrations,
    apiSender: { send: event => events.push(event) },
    _onDidRegisterAgent: { fire() {} },
    _onDidUnregisterAgent: { fire() {} },
  });
  const extension = {};
  runInNewContext(source, {
    exports: extension,
    require(id) {
      assert.equal(id, '@openkaiden/api');
      return { agents };
    },
  });
  const context = { subscriptions: [] };
  await extension.activate(context);
  const { agent } = registrations.get('subscription-research.copilot-probe');
  assert.equal(agent.isSupportedModelType({ name: 'openai' }), false);
  await assert.rejects(agent.preWorkspaceStart({}), /launch disabled/);
  await assert.rejects(extension.activate(context), /already registered/);
  for (const handle of context.subscriptions) handle.dispose();
  assert.deepEqual([...registrations.keys()], ['copilot']);
  assert.deepEqual(events, ['agent-registry:create', 'agent-registry:remove']);
  console.log(sha, 'PASS');
}
