# Kaiden Subscription Extensions

Independent community extensions for Kaiden, intended to let users authenticate native coding agents with existing eligible subscriptions instead of separate inference API keys.

**Status: design / feasibility. No installable extensions are available yet.** This project is unofficial and is not affiliated with Kaiden, OpenAI, GitHub, Anthropic or NVIDIA.

| Extension | Authentication target | Status |
| --- | --- | --- |
| GitHub Copilot Subscription | Native Copilot CLI sign-in | Planned |
| Codex Subscription | Native Codex ChatGPT sign-in | Planned |
| Claude Code Subscription | Native Claude Code sign-in, subject to provider terms | Planned |

## Goals

- Three independently installable, upgradable and removable extensions.
- Reuse supported native agent authentication and existing Kaiden/OpenShell capabilities where compatible.
- No separate inference API key required for the subscription path; no automatic paid API fallback. Subscription limits and provider-specific charges still apply.
- Preserve sandbox isolation, least privilege and provider-specific network controls.
- Avoid a Kaiden fork; propose missing extension hooks upstream if needed.

## Development

Start with the [architecture](docs/architecture.md), [security policy](SECURITY.md) and [issues](https://github.com/joakimbrandstrom/kaiden-subscription-extensions/issues). The first milestone is verifying the extension contract and building a Copilot proof of concept. Codex and Claude follow independently. See [AGENTS.md](AGENTS.md) for coding-agent instructions.

Do not install or rely on this repository for production authentication until the relevant extension has passed integration and security tests.

## References to investigate

- [Kaiden](https://github.com/openkaiden/kaiden)
- [OpenShell](https://github.com/NVIDIA/OpenShell)
- [Codex authentication](https://developers.openai.com/codex/auth)
- [GitHub Copilot CLI authentication](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli)
- [Claude Code documentation](https://code.claude.com/docs/en/overview)

Provider compatibility and terms must be rechecked against current official documentation before implementation or release.
