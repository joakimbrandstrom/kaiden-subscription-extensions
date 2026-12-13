# ADR 0001: Agent-managed subscription workspaces

Status: proposed, 2026-12-13.

## Context

Kaiden's workspace wizard and manager require an inference model before invoking the registered agent's pre-start hook. Existing provider connections and profiles do not establish an official native subscription session. Herdr's external attach path can start an agent and does not provide an atomic policy-and-identity check. See [upstream analysis](../upstream-analysis.md).

## Decision to propose upstream

Add an explicit opt-in agent-managed mode, leaving existing agents' model-required behavior unchanged. In that mode the wizard and backend accept no inference model, skip automatic inference credentials and endpoint injection, and pass an explicitly model-free context to the agent. Do not represent a fake model as an inference connection. Exact API naming and backwards-compatible representation require upstream review; this proposal does not claim that such hooks exist.

Separately, expose a supported way to provision or identify a Kaiden-managed sandbox, verify its effective runtime, identity and approved policy, and bind that verification to agent launch or attach without a time-of-check gap. Expose lifecycle and failure states sufficient for cleanup and reattachment. No bridge may fall back to a host agent. Evaluate [Kaiden #3358](https://github.com/openkaiden/kaiden/issues/3358) and [#3360](https://github.com/openkaiden/kaiden/issues/3360) for overlap.

Retain independently installed provider packages and use native provider-owned sign-in. Do not build a generic OAuth-to-inference proxy or extract private credentials. Treat approved provider-specific network policy and credential lifecycle as separate gates.

## Acceptance criteria

- Existing agents still reject missing models; an opted-in agent needs no inference provider, credentials or endpoint.
- An unavailable gateway, wrong runtime or image, denied policy, missing authentication or launch failure produces an actionable failure and no host agent process.
- Tests cover policy binding before execution, sandbox identity changes, expired/revoked auth, lifecycle events, reconnect and explicit teardown. Use dummy secrets in CI.
- Demonstrate a harmless sandbox command first, then an opt-in eligible subscription login and inference; separately verify isolation, logout and provider-side revocation.

## Consequences

This requires upstream design and implementation before the full integration can be claimed. It avoids a maintained fork and avoids adding an unrelated sandbox runtime, but it does not guarantee upstream acceptance or host-side credential isolation. No upstream change or publication is made by this decision.
