# Development tooling

Node 24.22.3 and its bundled npm 11.19.1 run the registration probe and its test harness. The npm lockfile records a dependency-free development package. Python 3 builds the archive using its standard library. Git and unzip are required for testing. [Node release](https://nodejs.org/en/blog/release/v24.22.3)

The probe ships as CommonJS because Kaiden loads the declared JavaScript entry point and provides the extension API. Keep the host API external when adding TypeScript after interface discovery. Kaiden's upstream pnpm and Vite monorepo tooling is useful as a reference. The probe has no build-time JavaScript dependencies. [Extension API and packaging findings](discovery.md)

## Build and test locally

Run from the repository root in a clean checkout.

```sh
npm ci --ignore-scripts --offline --no-audit --no-fund
npm run lint
npm run package

probe_test_dir=$(mktemp -d)
git init "$probe_test_dir/kaiden"
git -C "$probe_test_dir/kaiden" fetch --no-tags --depth=1 \
  https://github.com/openkaiden/kaiden.git \
  0121e1f14a3240079f97bb1d0d62c99348b604b7 \
  fe39847a4255801fbe24d92cc9572a3bec975c0c
unzip -q dist/copilot-registration-probe.cdix -d "$probe_test_dir/probe"
npm test -- "$probe_test_dir/kaiden" "$probe_test_dir/probe"
npm audit --audit-level=moderate
```

The archive contains only `package.json` and `extension.js` at its root. The packer normalizes metadata to make the archive reproducible from the same file contents. Pass a different path with `npm run package -- path/to/probe.cdix`. The current lint step checks JavaScript syntax. The test invokes Git from Node and needs an environment that permits subprocess creation.

## CI scope

The workflow checks pull requests and pushes to main. It runs the packaged probe in isolation, audits the npm lockfile, and scans reachable commit history from the checked-out revision with Gitleaks v8.30.1 and redacted findings. Each job clones the public event branch at its expected commit. Git selects the remote object format during clone. The workflow pins the Node setup action and verifies the Gitleaks archive against the official release checksum. Each job has read-only repository access. The workflow uses no repository secrets and has no publishing step. Add an independent build and test job for a provider when its implementation is ready for CI. [Workflow](../.github/workflows/development.yml) · [Gitleaks release](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1)

Local verification used Node 24.22.3, npm 11.19.1 and Python 3.12.14. Both pinned registry checks passed, two probe builds were byte-identical, and npm audit reported zero vulnerabilities in the current lockfile. A synthetic commit containing the probe and tooling passed the checksum-verified Gitleaks scan. The hosted registration, dependency and secret-scan jobs passed. The optional Linux desktop check and live provider validation run separately. [Hosted CI results](https://github.com/joakimbrandstrom/kaiden-subscription-extensions/actions/runs/49111094144) · [Discovery test scope](discovery.md)

## Licensing

Apache-2.0 is proposed for this project and awaits the maintainer's confirmation on issue #2. The probe and tooling are original. Tests fetch a pinned copy of Kaiden and read the registry method locally. The package contains no Kaiden or OpenShell code. Both upstream projects use Apache-2.0. If future changes redistribute upstream source or assets, identify the exact revision and preserve the applicable license and notices. [Issue #2](https://github.com/joakimbrandstrom/kaiden-subscription-extensions/issues/2) · [Kaiden license](https://github.com/openkaiden/kaiden/blob/0121e1f14a3240079f97bb1d0d62c99348b604b7/LICENSE) · [OpenShell license](https://github.com/ai-openshell/openshell/blob/2b9b535669d7348d109ca3193a8114eb30d53435/LICENSE)
