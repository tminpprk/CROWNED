# Testing and Deployment

## Testing Strategy

CROWNED combines automated rule verification with physical-device testing.

Automated tests are effective for deterministic rules, validation, timing boundaries, and media lifecycle policy. They cannot prove that a physical phone stack is readable, a motion threshold feels natural, a microphone behaves consistently, or multiple real devices appear synchronized.

## Automated Verification

The private production repository uses strict TypeScript, Expo ESLint, and targeted tests for:

- host/client clock-offset estimation,
- round deadlines and boundary behavior,
- result calculation and tie handling,
- host/player identity and stale-event rejection,
- replay and sequence validation,
- APT floor assignment and timeline validation,
- Hot Potato holder and explosion boundaries,
- Noonchi orientation and motion filtering,
- Cleopatra PCM conversion, pitch analysis, and audio-session transitions,
- audio eligibility, deduplication, retry, and cleanup,
- Ping Pong GO! gesture mapping, 3D score detection, physics lifecycle, authoritative relay transitions, and disconnect handling,
- QR joining and confirmed navigation exits.

The public repository contains smaller tests for the four sanitized TypeScript samples. They verify the engineering ideas without publishing the complete production implementation.

Run the public checks:

~~~bash
npm install
npm test
npm run typecheck
~~~

No code-coverage percentage, latency target, or reliability percentage is claimed.

## Physical-Device Testing

The most important manual scenarios include:

- multiple devices joining the same room,
- host and participant navigation occurring together,
- QR scan joining directly,
- host and participant leave behavior,
- countdown and result audio on different roles,
- motion thresholds across different hand movements,
- microphone permission and repeated alternating turns,
- lobby audio recovery after microphone capture,
- APT floor alignment, dropped-frame recovery, and disconnect behavior,
- Hot Potato host loss, rapid taps, background/resume, and spectator consistency.
- Ping Pong GO! circular seating setup, both active-phone roles, 3D throwing, physical handoff, simultaneous successes, catch resolution, and iOS/Android touch behavior.

Physical testing remains part of beta acceptance because simulator behavior is not representative for microphone routing, motion sensing, haptics, or multi-phone physical interaction.

## Development Builds

The app uses native modules for camera, audio streaming, motion input, and device lifecycle behavior. Expo Development Builds provide the native runtime used for device testing; Expo Go is not the acceptance environment.

Development Builds support:

- physical-device testing,
- native dependency inclusion,
- Metro-connected iteration,
- reproduction of platform-specific audio behavior.

## EAS and Store Delivery

Development and build orchestration were performed from a Windows environment. EAS remote builders provided the macOS/iOS build environment.

The production workflow uses:

- development and internal preview build profiles,
- a production build profile,
- remotely managed native build numbers,
- production auto-increment,
- TestFlight distribution for external beta testing.
- Android production App Bundles for the Google Play release workflow.

Signing certificates, provisioning profiles, Apple credentials, App Store Connect records, project IDs, and private TestFlight links are intentionally excluded from this repository.

## TestFlight Status

The feature-complete MVP has been distributed to external testers through TestFlight.

Version 1.1.0 adds Ping Pong GO! and is being prepared as the next iOS build. Android production delivery is also being prepared for its first Google Play release; this document does not claim that the app is already publicly available on either store.

CROWNED is not described as publicly available on the App Store. A public beta or App Store link should only be added after the distribution status and intended audience are confirmed.

## Release Considerations

- Repeat multi-device tests after Realtime, navigation, sensor, or audio changes.
- Repeat Ping Pong GO!'s 3D interaction checks on both iOS and Android physical devices after Expo GL, Three.js, React Three Fiber, or physics changes.
- Recheck the version-sensitive iOS audio integration after dependency upgrades.
- Keep production environment and signing configuration outside public source.
- Review screenshots and logs for room codes, user identifiers, and account details.
- Confirm ownership of every visual or audio asset before public redistribution.
