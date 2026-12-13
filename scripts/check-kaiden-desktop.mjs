import assert from 'node:assert/strict';
import { readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';

const [phase, logPath, stagedArchive, playwrightModule = 'playwright-core'] = process.argv.slice(2);
if (!['install', 'restart'].includes(phase) || !logPath || (phase === 'install' && !stagedArchive)) {
  throw new Error('Usage: node scripts/check-kaiden-desktop.mjs install|restart KAIDEN_LOG STAGED_CDIX [PLAYWRIGHT_CORE_PATH]');
}

const { chromium } = createRequire(import.meta.url)(playwrightModule);
const log = await readFile(logPath, 'utf8');
const endpoint = log.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[^\s]+)/)?.[1];
assert.ok(endpoint, 'Expected a loopback DevTools endpoint in the isolated Kaiden log');

const extensionId = 'subscription-research.copilot-registration-probe';
const agentId = 'subscription-research.copilot-probe';
const browser = await chromium.connectOverCDP(endpoint, { timeout: 35000 });
try {
  const page = browser.contexts()[0].pages().find(page => page.url().includes('index.html'));
  assert.ok(page, 'Expected Kaiden main window');
  await page.waitForFunction(
    async () => (await window.getAgentInfos()).some(agent => agent.id === 'codex'),
    undefined,
    { timeout: 20000 },
  );
  if (phase === 'install') {
    await page.waitForFunction(
      async ({ extensionId, agentId }) =>
        (await window.listExtensions()).some(extension => extension.id === extensionId) &&
        (await window.getAgentInfos()).some(agent => agent.id === agentId),
      { extensionId, agentId },
      { timeout: 20000 },
    );
    console.log('PASS install, activate, register and coexist');
    await rm(stagedArchive);
    await page.evaluate(id => window.removeExtension(id), extensionId);
  }
  const agents = await page.evaluate(async () => (await window.getAgentInfos()).map(agent => agent.id));
  assert.ok(!agents.includes(agentId) && agents.includes('codex'));
  const listed = await page.evaluate(
    async id => (await window.listExtensions()).some(extension => extension.id === id),
    extensionId,
  );
  assert.equal(listed, false);
  console.log(phase === 'install' ? 'PASS uninstall and preserve built-in agent' : 'PASS probe remains removed after restart');
} finally {
  await browser.close();
}
