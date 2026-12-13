import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const checkout = process.argv[2];
if (!checkout) throw new Error('Usage: node tests/copilot-command.mjs <trusted Kaiden checkout>');

const revisions = [
  '0121e1f14a3240079f97bb1d0d62c99348b604b7',
  'fe39847a4255801fbe24d92cc9572a3bec975c0c',
];
const sourcePath = 'extensions/copilot/src/extension.ts';
const bin = mkdtempSync(join(tmpdir(), 'copilot-command-test-'));

try {
  // Restrict PATH to this stub. Other environment variables are set per test.
  writeFileSync(join(bin, 'copilot'), `#!/bin/sh
[ "\${COPILOT_PROVIDER_BASE_URL:-}" = "https://example.invalid" ] &&
  [ "\${COPILOT_PROVIDER_API_KEY:-}" = "fixture-vault-key" ] && exit 41
[ "\${COPILOT_PROVIDER_API_KEY:-}" = "fixture-explicit-key" ] && exit 42
[ "\${GH_TOKEN:-}" = "fixture-github-token" ] && exit 43
[ -z "\${COPILOT_PROVIDER_BASE_URL:-}" ] &&
  [ -z "\${COPILOT_PROVIDER_API_KEY:-}" ] && exit 40
exit 127
`, { mode: 0o700 });

  for (const sha of revisions) {
    const source = execFileSync('git', ['-C', checkout, 'show', `${sha}:${sourcePath}`], { encoding: 'utf8' });
    const mappings = source.match(/^const VAULT_API_KEY_ENV_VAR: Record<string, string> = \{[\s\S]*?^\};/m);
    const commandBuilder = source.match(/^export function buildCopilotCommand\(\): string \{[\s\S]*?^\}/m);
    assert.ok(mappings && commandBuilder, 'Review changed Copilot source before updating the test');
    const command = runInNewContext(stripTypeScriptTypes(
      `${mappings[0]}\n${commandBuilder[0].replace(/^export /, '')}\nbuildCopilotCommand()`,
    ), {}, { timeout: 1_000 });

    function runStub(overrides, expectedExit) {
      const result = spawnSync('/bin/sh', ['-c', command], {
        env: { PATH: bin, ...overrides },
        timeout: 3_000,
      });
      assert.ifError(result.error);
      assert.equal(result.status, expectedExit);
    }

    // A standalone provider key doesn't trigger the bridge.
    runStub({ OPENAI_API_KEY: 'fixture-vault-key' }, 40);
    // A configured base URL activates the bridge.
    runStub({
      COPILOT_PROVIDER_BASE_URL: 'https://example.invalid',
      OPENAI_API_KEY: 'fixture-vault-key',
    }, 41);
    // Explicit credentials survive the wrapper, even without a base URL.
    runStub({ COPILOT_PROVIDER_API_KEY: 'fixture-explicit-key' }, 42);
    // GitHub token environment also survives the wrapper.
    runStub({ GH_TOKEN: 'fixture-github-token' }, 43);

    console.log(`${sha} Copilot command fixtures passed`);
  }
} finally {
  rmSync(bin, { recursive: true, force: true });
}
