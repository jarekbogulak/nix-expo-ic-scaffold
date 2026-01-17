# ic-expo — IC + Expo Mobile dApp

This project is a mobile-first Internet Computer (IC) dApp combining a Rust canister backend with an Expo (React Native + TypeScript) client.

## Stack

- Backend: Rust canister using `ic-cdk` (`src/backend`)
- Mobile app: Expo + React Native + TypeScript (`mobile`)
- IC SDK: `@dfinity/agent`, `@dfinity/auth-client`, `@dfinity/candid`, `@dfinity/principal`
- Package manager: `pnpm`
- Dev env (optional): Nix flake + direnv; lightweight shell by default, full mobile tooling via `.#mobile`

## Project Structure

```
.
  dfx.json                 # IC canister config (outputs env to .env)
  package.json             # Workspace scripts (dfx + mobile)
  scripts/
    set-env.js             # Sync DFX env → mobile/.env (EXPO_PUBLIC_*)
  src/backend/             # Rust canister (greet example)
  src/declarations/        # dfx-generated JS/TS declarations
  mobile/                  # Expo app (TypeScript)
    src/
      config/canisters.ts  # IC agents + canister IDs
      services/ic-service.ts
      hooks/useCanister.ts
    metro.config.js        # RN polyfills/aliases, wasm support
    babel.config.js        # class static block transform
    tsconfig.json
```

## Prerequisites

- Node.js 18+
- pnpm
- DFINITY `dfx`
- Rust toolchain with `wasm32-unknown-unknown` target
- iOS/Android tooling as needed (Xcode / Android SDK)
- Optional: Nix + direnv (flakes enabled) for a preconfigured shell

## Nix + direnv (optional)

This repo includes a flake and `.envrc`. The default shell is lightweight; the `mobile` shell adds Android/iOS tooling.

```bash
# One-time setup
direnv allow

# Lightweight shell (Node, pnpm, rust, dfx, watchman)
nix develop

# Full mobile tooling (Android SDK, JDK, CocoaPods)
nix develop .#mobile
```

## Quick Start (Local)

From repo root:

```bash
# 1) Start replica, build+deploy canister, generate declarations, start Expo
pnpm start

# If you prefer manual steps
pnpm dfx:start
pnpm deploy:local
pnpm env:set        # writes EXPO_PUBLIC_* vars into mobile/.env
pnpm mobile:start
```

Expo DevTools will open; run on iOS simulator, Android, or web. The sample app calls the Rust canister `greet` method on load.

## Environment Variables

- `dfx deploy` writes canister variables to `.env` (see `dfx.json: output_env_file`).
- `pnpm env:set` reads the DFX block and appends Expo-ready variables to `mobile/.env` with `EXPO_PUBLIC_` prefix, e.g.:
  - `EXPO_PUBLIC_BACKEND_CANISTER_ID`
  - `EXPO_PUBLIC_DFX_NETWORK` (`local` or `ic`)
  - `EXPO_PUBLIC_IC_HOST` (`http://localhost:4943` or `https://ic0.app`)
- Mobile uses these in `mobile/src/config/canisters.ts` to create agents and actors.

Notes:
- Local development fetches the root key automatically when `EXPO_PUBLIC_DFX_NETWORK=local`.
- Internet Identity is handled via `@dfinity/auth-client`; local II URL is derived from the canister ID.

## Useful Scripts (`package.json`)

- `pnpm start`: Start `dfx` clean, deploy locally, start Expo
- `pnpm dfx:start`: Start local replica in background
- `pnpm dfx:stop`: Stop local replica
- `pnpm deploy:local`: Build, deploy, and generate declarations for local network
- `pnpm deploy:ic`: Build, deploy, and generate declarations for `--network ic`
- `pnpm env:set`: Sync DFX canister env to `mobile/.env` (Expo format)
- `pnpm mobile:start`: Start Expo dev server in `mobile`
- `pnpm mobile:install`: Install mobile deps in `mobile`

## Production Deploy (IC)

```bash
# From repo root
pnpm deploy:ic
pnpm env:set   # refresh EXPO_PUBLIC_* with ic canister IDs
```

Distribute the mobile app via Expo EAS or native builds; the app will point at IC (`https://ic0.app`) when `EXPO_PUBLIC_DFX_NETWORK=ic`.

## Troubleshooting

- If the mobile app can’t reach the replica, ensure `dfx start` is running and `EXPO_PUBLIC_IC_HOST` matches `http://localhost:4943`.
- If canister calls fail on local, confirm the root key is fetched (handled automatically in code when `NETWORK === 'local'`).
- If types/actors are missing, rerun `pnpm deploy:local` to regenerate declarations under `src/declarations/`.
- For React Native shims, see `mobile/src/polyfills.ts` and `metro.config.js`.

## References

- IC Rust: https://internetcomputer.org/docs/current/developer-docs/backend/rust/
- ic-cdk: https://docs.rs/ic-cdk
- Candid: https://internetcomputer.org/docs/current/developer-docs/backend/candid/
- Expo: https://docs.expo.dev/

## Testing

- Unit tests (Jest, Expo):
  - Install deps: `pnpm -C mobile install`
  - Run: `pnpm test` (or `pnpm test:watch`, `pnpm test:ci`)

- E2E tests (Detox):
  - Requires an Expo Dev Client for each platform (built via EAS).
  - Set bundle identifiers in `mobile/app.json` (`ios.bundleIdentifier`, `android.package`).
  - Build dev clients:
    - iOS: `pnpm -C mobile dlx eas build -p ios --profile development`
    - Android: `pnpm -C mobile dlx eas build -p android --profile development`
  - Download artifacts and update `binaryPath` in `mobile/.detoxrc.js` to your `.app`/`.apk`.
  - Run: `pnpm e2e:detox:ios` or `pnpm e2e:detox:android`
  - Docs: https://docs.expo.dev/guides/testing/#end-to-end-testing-with-detox

- E2E flows (Maestro):
  - Requires Maestro CLI: https://maestro.mobile.dev
  - iOS: `pnpm e2e:maestro:ios` (uses `mobile/maestro/basic.yaml`)
  - Android: `pnpm e2e:maestro:android` (uses `mobile/maestro/basic.android.yaml`)
  - For reliability, add `testID` props and assert by id.

## CI (GitHub Actions)

- EAS Dev Client builds: `.github/workflows/eas-build.yml`
  - Triggers on push to `main` and manual dispatch.
  - Requires `EXPO_TOKEN` secret configured in repo settings.
  - Uploads artifacts: `ios-dev-client` and `android-dev-client`.

- Detox E2E: `.github/workflows/detox-e2e.yml`
  - Manual dispatch.
  - Pulls latest EAS dev client via `EXPO_TOKEN` and runs Detox on macOS (iOS) and Ubuntu (Android emulator).
  - iOS runner installs `applesimutils` and `watchman` for Detox.
