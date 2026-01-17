# Maestro E2E

This repo includes a minimal Maestro flow as a starting point.

Prereqs
- Install Maestro: https://maestro.mobile.dev
- Have Expo running (`pnpm start` in `mobile`) and an iOS Simulator or Android Emulator booted.

Run (iOS example)
```
maestro test mobile/maestro/basic.yaml
```

Notes
- The sample flow targets iOS and uses the Expo Go bundle id `host.exp.exponent`.
- For Android, change `platform: ANDROID` and set `appId: host.exp.exponent`.
- For reliability, prefer selecting by `id`/`testID` rather than text; add `testID` props in your components and update the flow accordingly.

