# Frontend Guidelines: Expo + React Native + TypeScript

## Prime Directives
- Expo managed-first. Prefer managed workflow; drop to prebuild/bare only if a dependency requires it. If you prebuild, keep config parity with managed settings.
- TypeScript everywhere. Strict types; functional React; hooks > classes.
- Web is first-class. All new code should run on iOS/Android/Web unless explicitly platform-gated.

## TypeScript & Validation
- Use **TypeScript** everywhere with `strict` mode enabled.
- Use **type aliases** by default; use **interface** when extending or declaration merging.
- Prefer literal unions or `as const` objects over `enum`.
- Avoid validating large arrays on every keystroke; validate on submit or when data crosses a boundary.

## UI, Styling & Accessibility
- Build with React Native core components (`View`, `Text`, etc.).
- Use **NativeWind** for Tailwind-style utilities and dark mode (`useColorScheme`).
- For **Safe areas**:
  - Wrap your app's root component with **`SafeAreaProvider`**.
  - Use the **`useSafeAreaInsets`** hook to get inset values and apply them manually as padding or margins. This provides more control than wrapping every screen in a `SafeAreaView`.
- Avoid hardcoding status bar height or notch dimensions; always rely on the provider and hooks.
- For **Accessibility**:
  - Use RN props: `accessibilityRole`, `accessibilityLabel`, `accessibilityHint`, etc.
  - Test with VoiceOver (iOS) and TalkBack (Android).

## Navigation & Deep Links
- Use **expo-router** for file-based navigation, built on React Navigation.
- Deep links and Universal/App Links work automatically with expo-router; configure schemes and domains in app config.
- For authentication (e.g., Internet Identity), use **expo-auth-session** to open system browser and capture the redirect via scheme.

## Performance
- **Startup**: Use `expo-splash-screen` (not `expo-app-loading`) to preload fonts/assets and hide splash once ready.
- **Images**: Use `expo-image` with dimensions, placeholders, caching, and modern formats (WebP/AVIF).
- **State**: colocate UI state; minimize `useEffect`; start with built-in hooks, Context; introduce Redux or similar only if you hit scaling pain points; use TanStack Query for server state.
- **Memoization**: Use `React.memo`, `useMemo`, `useCallback` only when measured re-render costs justify it.
- **Profiling**: Use Expo DevTools and RN performance monitors.

## Security
- Store secrets, tokens, and delegations in **expo-secure-store**.
- Never commit secrets; environment handled via `EXPO_PUBLIC_*`.
- Use HTTPS boundary nodes (`https://ic0.app` on mainnet).
- Validate and sanitize any untrusted input.
- Integrate **sentry-expo** for error reporting and **expo-error-recovery** for app recovery.

## Error Handling
- Validate early with Zod; use `safeParse` to produce user-friendly messages.
- Wrap all Service Layer calls in `try-catch`.
- Expose normalized error states from hooks.
- Implement a global error boundary for uncaught exceptions.

## Testing
- Unit tests: **Jest** + **React Native Testing Library** (`jest-expo` preset).
- E2E tests: Prefer **Maestro** for Expo managed projects; Detox if prebuilding.
- Mock canister interactions in unit tests; reserve live calls for E2E.

## IC Integration
- Use `@dfinity/agent` and `@dfinity/identity` (compatible with React Native after noble-based crypto).
- Store and rehydrate identities from `expo-secure-store`.
- Support anonymous reads with `AnonymousIdentity`.
- Query/mutation key conventions:
  - `['canister', <name>, <method>, ...params]`.
  - Invalidate only affected keys after updates.

## Environment & Configuration
- Environment lives in `app.config.(ts|js)` under `expo.extra`.
- Read at runtime via `Constants.expoConfig`.
- Scripts (`scripts/set-env.js`) promote `.env` values into Expo’s `EXPO_PUBLIC_*` for mobile.
- Do not hardcode canister IDs; always import from generated declarations.

## Updates & Distribution
- Use **expo-updates** with **EAS Update** for OTA delivery.
- Rebuild when native configuration changes (deep links, permissions).
- Follow Expo distribution guides for EAS Build/Submit.

## Quick Checklists
**New Canister Query**
- Add typed function in Service Layer.
- Add TanStack Query hook with stable key & tuned `staleTime`.
- Handle errors gracefully.

**New Update Call**
- Add Mutation in a hook.
- Invalidate affected query keys.
- Only implement optimistic UI if reversible.

**Auth Flow (Internet Identity)**
- Use `expo-auth-session` to open II flow in browser.
- Capture redirect via app scheme.
- Persist delegation/identity in `expo-secure-store`.

**Safe Areas**
- `SafeAreaProvider` at root.

**Permissions**
- Use module-specific APIs (`expo-camera`, `expo-location`, etc.).
- Do not use `expo-permissions`.
