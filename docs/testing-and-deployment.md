# Testing and Deployment

## Testing strategy

CROWNED combines automated rule verification with physical-device testing. Unit tests are valuable for deterministic game logic, but they cannot prove that a phone stack is readable, a microphone behaves consistently, a motion threshold feels natural, or two real devices appear synchronized.

## Automated verification

The private repository includes targeted Node tests for:

- clock-offset estimation and deadline boundaries,
- result calculation and tie handling,
- host/player identity and stale-event rejection,
- APT floor assignment, path validation, and result consistency,
- Hot Potato sequence and explosion-boundary validation,
- deterministic visual planning and Reduce Motion behavior,
- Noonchi orientation, filtering, and gesture confirmation,
- Cleopatra PCM conversion, pitch analysis, outlier handling, and turn resolution,
- audio policy, loading, deduplication, retry, and cleanup,
- iOS audio-session transition ordering and native patch verification,
- QR join behavior and navigation exit confirmation.

Static verification uses strict TypeScript and Expo ESLint.

### Export-time result

On 2026-07-17:

- npm run lint passed.
- npx tsc --noEmit passed.
- Eighteen of nineteen targeted test files passed when executed sequentially.
- The remaining file had one stale assertion: it expected a result-effect volume of 0.6 while the current policy defines 0.9.
- An initial all-files Node test-runner command was blocked by the review environment's child-process permission with spawn EPERM; sequential execution isolated the actual repository result.

No code-coverage percentage is claimed.

## Physical-device testing

The repository contains manual checklists for the most physical games, but those checklists are not completed test records and contain some outdated audio notes. They should be treated as test design, not proof.

Recommended physical scenarios include:

- two or more devices joining one room,
- host and participant navigation occurring together,
- QR scan directly joining a room,
- leave/close behavior on both host and participant,
- countdown and result audio on each role,
- motion thresholds across different hand movements,
- microphone permission, repeated alternating turns, and lobby audio after recording,
- APT clock alignment, dropped-frame recovery, disconnect before/after plan start, and keep-awake cleanup,
- Hot Potato host loss, hidden timer boundary, rapid double taps, background/resume, and spectator consistency.

The owner reports successful two-device and iOS testing during development and an external TestFlight beta. A redacted test matrix or beta status screenshot should be added before using those details as visual proof.

## Development builds

The project uses native modules for audio streaming, camera, DeviceMotion, and other device behavior. Expo Go is not the acceptance environment.

Expo Development Builds are used to:

- include native dependencies,
- test on physical devices,
- reproduce platform-specific audio behavior,
- connect to Metro during development.

## EAS build workflow

The verified EAS configuration contains:

- a Development Build profile with internal distribution,
- an internal preview profile,
- a production profile,
- remotely managed app versions,
- production auto-increment,
- a production environment selection.

The owner worked from Windows, so EAS remote builders supplied the macOS/iOS compilation environment. The private repository does not store signing certificates, provisioning profiles, or App Store Connect credentials.

## iOS signing and TestFlight

The repository proves iOS application configuration and EAS build profiles. The owner confirms that the MVP was uploaded and distributed for external TestFlight beta testing.

Before making the public repository:

- confirm whether external beta review is approved and active,
- decide whether the invitation is private or public,
- redact Apple ID, team, tester, group, build, and invitation details,
- do not publish any signing or App Store Connect credential,
- do not state that CROWNED is on the App Store unless the public listing is verified.

## Version and build management

The private app declares a user-visible application version, while EAS is configured to own native build-number progression remotely and auto-increment production builds.

For public documentation, describe the workflow without publishing bundle IDs, EAS project IDs, build IDs, or signing metadata.

## Release-risk checklist

- Align beta/development minimum-player overrides with intended product recommendations.
- Update stale APT and Hot Potato test documentation.
- Align the result-audio test expectation with the intentional policy.
- Re-run all targeted tests after dependency installation.
- Re-verify the version-sensitive iOS audio patch after Expo Audio upgrades.
- Repeat multi-device tests after any Realtime, navigation, sensor, or audio change.
- Confirm asset licensing and public screenshot redaction.
