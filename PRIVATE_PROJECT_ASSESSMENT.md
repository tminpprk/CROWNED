# CROWNED Private Project Assessment

> Private review document. Do not publish this file without removing private-repository paths and internal findings.

## Review basis

- Source reviewed: current main branch at commit 6d3678c on 2026-07-17.
- Source of truth: current repository files, configuration, tests, and selected Git history.
- Owner-provided milestone: the MVP has been distributed through TestFlight for external beta testing. The repository proves the EAS/iOS configuration but does not independently prove the current App Store Connect beta status.
- No environment-variable values, credentials, private URLs, user records, or proprietary audio contents are reproduced here.

## 1. Concise application overview

CROWNED is a cross-platform, real-time multiplayer party game in which a host creates a temporary room, invites nearby players by a six-character code or QR code, and starts one of six activities. The application combines shared room state with device-local input: taps, motion sensing, microphone capture and pitch analysis, haptics, audio playback, and physical phone placement. The host is the authority for starting games and finalizing most round outcomes.

Evidence: src/app/index.tsx, src/app/create-room.tsx, src/app/join-room.tsx, src/app/qr-scanner.tsx, src/app/lobby.tsx, src/app/games/index.tsx, src/games/multiplayer/types.ts.

## 2. Verified technology stack

| Area | Verified implementation | Evidence |
| --- | --- | --- |
| Mobile framework | Expo 57, React Native 0.86, React 19 | package.json |
| Language | TypeScript 6 with strict mode | package.json, tsconfig.json |
| Navigation | Expo Router with typed routes and native-stack screens | app.json, src/app/_layout.tsx |
| Backend | Supabase Auth, Postgres, RPC functions, Realtime Broadcast, Presence, and Postgres Changes | src/utils/supabase.ts, src/services/, src/app/lobby.tsx, src/games/multiplayer/channel.ts |
| Local persistence | AsyncStorage for nickname, tutorial state, sound volume, and vibration preferences | src/providers/player-profile.tsx, src/providers/app-settings.tsx |
| Camera and QR | Expo Camera for scanning; react-native-qrcode-svg for room invitations | src/app/qr-scanner.tsx, src/app/lobby.tsx, app.json |
| Motion input | Expo DeviceMotion with orientation gating, smoothing, and confirmation samples | src/games/noonchi/use-raise-lower-gesture.ts, src/games/noonchi/gesture-signal.ts |
| Microphone and pitch | Expo Audio stream capture, local PCM decoding, YIN-style pitch estimation, robust pitch summary | src/games/cleopatra/use-cleopatra-capture.ts, src/games/cleopatra/pcm.ts, src/games/cleopatra/pitch.ts |
| Audio | Expo Audio with shared music policy, one-shot retry logic, game-specific hooks, and iOS session recovery | src/audio/, src/providers/app-music.tsx, src/games/ |
| Animation and visuals | React Native Animated, Reanimated, gradients, SVG, and custom visual planners | src/components/onboarding/animated-splash.tsx, src/games/tap-tap/tap-tap-impact-button.tsx, src/games/hot-potato/visual-plan.ts |
| Build and delivery | EAS development, preview, and production profiles; remote version source; production auto-increment | eas.json, app.json |

## 3. Verified MVP features

- First-launch nickname onboarding and locally editable profile.
- Anonymous Supabase authentication without a registration flow.
- Host-created rooms and participant joining by code or QR scan.
- Realtime lobby membership updates with join/leave audio feedback.
- Host-controlled game selection that routes all connected participants.
- Exit confirmation for lobby and active-game navigation.
- Built-in rules guide, audio volume, and vibration settings.
- Shared countdown and CROWNED result audio presentation.
- Six implemented games with game-specific event types, timing, validation, results, and replay/return flows.
- iOS and Android configuration with camera and microphone permissions.

Evidence: src/app/_layout.tsx, src/providers/, src/games/multiplayer/use-game-exit-confirmation.ts, src/audio/use-countdown-tick.ts, src/audio/use-crowned-result-audio.ts.

## 4. Implemented games

1. **Tap Tap!** — Each device counts accepted local taps during a host-timestamped 20-second window. Participants submit counts; the host validates submissions, ranks results, and CROWNs the lowest score, including ties. It includes four-sample host clock estimation. Evidence: src/app/games/tap-tap.tsx, src/games/tap-tap/rules.ts, src/games/tap-tap/types.ts.
2. **Animal Jukebox** — The host selects two performers using a fairness cycle, assigns distinct animals, drives timed performance phases, collects eligible votes, and resolves the performer with the most votes as CROWNED. Evidence: src/app/games/animal-jukebox.tsx, src/games/animal-jukebox/rules.ts, src/games/animal-jukebox/types.ts.
3. **Noonchi Game** — DeviceMotion detects a deliberate upward phone motion. The host receives claims, groups claims within a collision window, marks one caller safe, or CROWNs colliding/remaining/timed-out players. Evidence: src/app/games/noonchi-game.tsx, src/games/noonchi/gesture-signal.ts, src/games/noonchi/rules.ts.
4. **Cleopatra** — The active player records microphone audio locally. The client estimates a representative pitch, streams live pitch points, and submits a summary. The host verifies the submission and requires a pitch increase from the prior accepted turn. Evidence: src/app/games/cleopatra.tsx, src/games/cleopatra/pitch.ts, src/games/cleopatra/rules.ts.
5. **APT** — Players receive unique floor assignments and physically stack phones. The Rooftop player requests elevator start; the host generates and broadcasts a timed plan whose final floor selects the CROWNED player. Evidence: src/app/games/apt.tsx, src/games/apt/rules.ts, src/games/apt/types.ts.
6. **Hot Potato** — The host phone is physically passed while all devices receive holder updates. The host phone alone controls toss selection and the authoritative hidden explosion timer; participant phones act as synchronized spectator displays. Evidence: src/app/games/hot-potato.tsx, src/games/hot-potato/rules.ts, docs/HOT_POTATO_PHYSICAL_TEST_CHECKLIST.md.

## 5. High-level user flow

1. Restore or choose a nickname.
2. Create a room as host or join an existing room by code/QR.
3. Wait in a realtime lobby; the host shares the code/QR and sees participant membership.
4. Once at least two players are present, the host opens game selection.
5. The host broadcasts a game-selection event; participants enter the selected route.
6. The active game establishes readiness, creates a round snapshot, and exchanges typed Realtime events.
7. The host validates inputs and publishes the authoritative result.
8. The host starts another round or returns everyone to the lobby.

Evidence: src/providers/player-profile.tsx, src/services/rooms.ts, src/app/lobby.tsx, src/app/games/index.tsx, src/games/multiplayer/use-game-exit-confirmation.ts.

## 6. High-level application architecture

- **Route/UI layer:** Expo Router pages in src/app/; game routes currently own substantial orchestration and rendering.
- **Shared presentation layer:** neon UI, pitch graph, bomb visual, splash, audio hooks in src/components/ and src/audio/.
- **Domain/game layer:** event unions, pure rule functions, timing constants, sensor helpers, and visual plans in src/games/.
- **Client state layer:** React local state/refs plus Context providers for profile, settings, and app music/lobby participants.
- **Backend boundary:** src/services/auth.ts, src/services/rooms.ts, and src/utils/supabase.ts.
- **Persistent backend:** rooms and players in Supabase Postgres; anonymous identities in Supabase Auth.
- **Ephemeral multiplayer:** game events over room-scoped Supabase Realtime Broadcast channels.

Evidence: src/app/_layout.tsx, src/providers/, src/games/, src/services/, src/utils/supabase.ts.

## 7. Multiplayer synchronization approach

### Persistent lobby state

- Room creation/join/leave/close use security-definer RPC functions.
- Room and player reads are protected by Row Level Security membership checks.
- Lobby player changes are observed through Postgres Changes, followed by an authoritative list re-query.
- Closing a room deletes it, cascading player rows; participant clients observe the room deletion and return home.

Evidence: src/services/rooms.ts, src/providers/lobby-participants.tsx, src/app/lobby.tsx, supabase/migrations/.

### Ephemeral game state

- Games share a room-scoped channel and common broadcast event name, then filter typed payloads by room, game, round, sender, and phase.
- sendGameEvent uses WebSocket broadcast when joined and HTTP delivery when the channel is not joined.
- Host clients create round snapshots and authoritative timestamps; participants derive local UI from the received snapshot.
- Tap Tap and APT explicitly estimate host clock offset from the lowest-round-trip sample.
- APT and Hot Potato use Presence for disconnect awareness. Other games expose reconnecting/offline status but do not hydrate missed game events.
- Result and replay validation generally rejects stale round IDs, unauthorized senders, duplicate sequences, and invalid participants.

Evidence: src/games/multiplayer/channel.ts, src/games/tap-tap/rules.ts, src/app/games/apt.tsx, src/app/games/hot-potato.tsx, src/games/hot-potato/rules.ts.

### Reconnection limitation

Game state is not persisted to Postgres and Broadcast events are transient. A device that misses a round-start, phase, or result event has no generic state-replay endpoint. APT and Hot Potato handle some disconnect cases through Presence, but this is not full state recovery. This should be described honestly as a current limitation rather than as seamless reconnection.

Evidence: src/games/multiplayer/channel.ts, src/games/multiplayer/use-game-room.ts, all six src/app/games routes.

## 8. State-management approach

- Global preferences are Context-based: PlayerProfileProvider, AppSettingsProvider, and AppMusicProvider.
- Room data is fetched through service functions and stored in route/provider state.
- Game state uses local useState for rendering and useRef mirrors for event callbacks, timers, deduplication, active rounds, and authority checks.
- Pure functions isolate important deterministic logic for Tap Tap, APT, Hot Potato, Noonchi, Cleopatra pitch resolution, and audio policies.
- No Redux/Zustand-style global store is present.

Evidence: src/app/_layout.tsx, src/providers/, src/app/games/, src/games/.

## 9. Supabase usage

- Anonymous Auth session creation and AsyncStorage persistence.
- rooms and players Postgres records.
- RPC calls for create, join, leave, and host close.
- RLS-protected room membership reads.
- Realtime Postgres Changes for lobby membership and room closure.
- Realtime Broadcast for game selection and game events.
- Presence only in APT and Hot Potato.

The full migrations should remain private. A public architecture description can safely summarize the model as Room, Player, membership policy, and room lifecycle without publishing SQL or exact policies.

Evidence: src/utils/supabase.ts, src/services/auth.ts, src/services/rooms.ts, supabase/migrations/.

## 10. Device APIs used

- Camera: QR-only scanning with explicit permission handling; no video/audio recording in the scanner.
- DeviceMotion: Noonchi gesture detection with portrait/upright gating and foreground cleanup.
- Microphone: Cleopatra PCM stream recording and local analysis.
- Vibration: settings feedback, APT target feedback, and Hot Potato explosion feedback.
- Keep awake: APT and Hot Potato active phases.
- AppState and accessibility Reduce Motion: audio lifecycle, sensor cleanup, visual reduction, and foreground recovery.

Evidence: src/app/qr-scanner.tsx, src/games/noonchi/use-raise-lower-gesture.ts, src/games/cleopatra/use-cleopatra-capture.ts, src/app/games/apt.tsx, src/app/games/hot-potato.tsx, app.json.

## 11. Audio and microphone architecture

- Route-based menu/lobby music policy with fade and crossfade controllers.
- AppState-aware pause/recovery and global sound-volume scaling.
- Reusable countdown and result hooks with stable event identities and deduplication.
- Reliable one-shot playback that verifies playback progress and retries bounded attempts.
- Game-local audio controllers preload assets and isolate cleanup.
- Cleopatra owns a serialized audio-session controller with generation tokens to reject stale turn work.
- A shared playback-session revision causes music players to be recreated after microphone-session restoration.
- An idempotent postinstall patch removes iOS AudioStream.stop() session deactivation that previously muted or attenuated later playback.

Evidence: src/providers/app-music.tsx, src/audio/, src/games/cleopatra/audio-session-controller.ts, scripts/patch-expo-audio-stream-ios.mjs, tests/cleopatra-audio-session-patch.test.mjs.

## 12. iOS deployment workflow

Verified repository configuration:

- iOS application identity and permissions are configured in app.json.
- EAS uses remote app-version management and production auto-increment.
- Development, preview, and production profiles exist.
- The native audio patch runs during dependency installation, including EAS builds.
- expo-dev-client is installed, consistent with native-module device testing rather than Expo Go.

Owner-provided but not independently provable from Git:

- Development/build orchestration was performed from Windows using EAS remote iOS builds.
- The MVP was uploaded to TestFlight and is in external beta testing.
- Exact signing-certificate ownership, App Store Connect roles, external group/review status, and submission commands: **Needs confirmation**.

Evidence: app.json, eas.json, package.json, scripts/patch-expo-audio-stream-ios.mjs.

## 13. Notable technical challenges visible in the repository

1. **Host/device time alignment:** Tap Tap and APT use RTT-based host-offset estimates; other games use authoritative timestamps and local deadlines. Evidence: src/games/tap-tap/rules.ts, src/games/apt/rules.ts, src/games/multiplayer/use-deadline.ts.
2. **Physical-device game authority:** APT broadcasts one immutable elevator plan and derives every screen from host time; Hot Potato validates pass sequence and explosion boundaries on the host. Evidence: src/games/apt/rules.ts, src/games/hot-potato/rules.ts.
3. **Motion false-positive control:** Noonchi combines orientation, EMA smoothing, and consecutive samples. Evidence: src/games/noonchi/gesture-signal.ts, tests/noonchi-gesture.test.mjs.
4. **Local audio analysis:** Cleopatra decodes PCM, uses YIN-style estimation, filters pitch outliers in log space, and publishes only compact pitch data. Evidence: src/games/cleopatra/pitch.ts, src/games/cleopatra/use-cleopatra-capture.ts.
5. **iOS audio-session lifecycle:** Recording stop, playback restoration, player recreation, and a version-sensitive native patch are coordinated to prevent repeated-turn audio loss. Evidence: src/audio/audio-session.ts, src/games/cleopatra/audio-session-controller.ts, scripts/patch-expo-audio-stream-ios.mjs.

## 14. Strongest engineering accomplishments

- A coherent host-authoritative event model across six distinct game mechanics.
- Good use of discriminated TypeScript event unions and validation before applying network events.
- Deterministic, testable APT and Hot Potato rule modules separated from rendering.
- Local microphone analysis instead of sending raw recorded audio through the backend.
- A carefully serialized Cleopatra audio lifecycle with tests for alternating devices and repeated turns.
- Bounded deduplication and replay protection for audio and multiplayer events.
- Physical-device-aware handling of keep-awake, AppState, permissions, accessibility, and disconnects.
- Practical EAS-based iOS delivery from a non-macOS development environment, based on owner confirmation.

Evidence: src/games/, src/audio/, tests/, eas.json.

## 15. Experimental, fragile, duplicated, incomplete, or hard-to-explain areas

- **Development player minimums remain enabled:** APT and Hot Potato explicitly say to restore minimum players from two to three before production acceptance. Noonchi, Cleopatra, Tap Tap, and Animal Jukebox also permit two in route logic despite higher recommendation metadata. Evidence: src/games/apt/constants.ts, src/games/hot-potato/constants.ts, game routes, src/constants/games.ts.
- **Transient game events:** no backend game-state persistence or generic reconnect hydration. Evidence: src/games/multiplayer/channel.ts, src/games/multiplayer/use-game-room.ts.
- **Room status is not advanced:** waiting, in_game, and closed exist, but current source only creates/joins waiting rooms and deletes on close. Evidence: src/services/rooms.ts, supabase/migrations/.
- **Large route components:** game screens mix UI, Realtime subscriptions, timers, authority, audio, and state transitions. Evidence: src/app/games/apt.tsx, src/app/games/hot-potato.tsx, src/app/games/tap-tap.tsx, src/app/games/cleopatra.tsx.
- **Duplicated route/game mapping:** game IDs are translated to routes in more than one location. Evidence: src/app/games/index.tsx, src/app/lobby.tsx, src/constants/games.ts.
- **Native patch coupling:** the iOS fix intentionally fails install when upstream source changes; every Expo Audio upgrade requires review. Evidence: scripts/patch-expo-audio-stream-ios.mjs.
- **Outdated physical-test docs:** APT and Hot Potato checklists still claim audio assets do not exist, while assets and hooks are present. Evidence: docs/APT_PHYSICAL_TEST_CHECKLIST.md, docs/HOT_POTATO_PHYSICAL_TEST_CHECKLIST.md, assets/audio/games/apt/, assets/audio/games/hot-potato/.
- **Tutorial is disabled:** tutorial code remains but the feature flag is false. It should not be described as an active feature. Evidence: src/app/index.tsx.
- **Hot Potato positioning:** production behavior passes the host phone; it is not a phone-to-phone digital transfer. Evidence: src/app/games/hot-potato.tsx, docs/HOT_POTATO_PHYSICAL_TEST_CHECKLIST.md.

## 16. Code-quality issues that should not be exposed publicly

- Full route files are too coupled and reveal most product behavior.
- Some UI copy and comments are informal or contain grammar issues; do not use raw screen files as public samples.
- Exact thresholds, timing constants, audio policy values, game algorithms, and SQL policies materially simplify cloning.
- The current test suite has one known assertion mismatch: tests/crowned-result-audio.test.mjs expects 0.6, while src/audio/crowned-result-audio-policy.ts defines 0.9.
- Current physical acceptance checklists are unchecked and partly stale; they should be rewritten, not published as proof of completed testing.
- The root LICENSE is inherited from the Expo starter and names 650 Industries; it is not a clear license for CROWNED's own showcase content.

## 17. Strong public code-sample candidates

1. Generic clock synchronization and authoritative submission validation, derived from src/games/tap-tap/rules.ts and src/games/apt/rules.ts.
2. Reusable motion gesture filter, derived from src/games/noonchi/gesture-signal.ts and src/games/noonchi/use-raise-lower-gesture.ts with altered thresholds.
3. Serialized media-session coordinator, derived from src/games/cleopatra/audio-session-controller.ts, with project names and native details removed.
4. Authoritative transition guard, derived from src/games/hot-potato/rules.ts and its sequence validation, generalized to a neutral token handoff.

These should be rewritten educational examples, not copied production files.

## 18. Modules that should remain private

- All src/app/games full routes.
- Full Supabase migrations and exact RLS/RPC implementation.
- src/utils/supabase.ts with environment conventions tied to the production project.
- Exact audio-session patch and installed native source.
- Full pitch thresholds/algorithm configuration if cloning risk is a concern.
- Full APT path generation and Hot Potato timing/visual algorithms.
- Proprietary audio files and complete production assets.
- app.json, eas.json, .env.local, native folders, credentials, and .git history.

## 19. Existing README claims that are verified

- CROWNED is a realtime multiplayer party game with a host and individual phones.
- Six games are implemented.
- Rooms support six-character codes and QR joining.
- Anonymous Supabase sessions are used.
- Lobby membership and game events use Supabase Realtime.
- The host controls game selection and most round outcomes.
- APT physically stacks phones.
- Camera, microphone, motion, haptic, audio, settings, game guide, and exit confirmations exist.
- Android and iOS are configured.

Evidence: README.md cross-checked against src/, app.json, and package.json.

## 20. README claims that are outdated, unclear, exaggerated, or unsupported

- **“Pass the potato between phones”** is inaccurate. The host phone is passed physically; participant phones observe holder state.
- **Recommended player counts versus executable minimums** are inconsistent, especially APT and Hot Potato development overrides.
- **“Each device handles its own physical placement”** is too broad for Hot Potato and not meaningful for every game.
- **TestFlight status** in the private README says internal testing, while the owner now states external beta. The public version should use the owner's current status but request a redacted status screenshot.
- **App Store availability** is not verified and must not be implied.
- **“Complete”** is defensible as feature-complete MVP, but should be paired with known beta limitations and the remaining test/config inconsistencies.

## 21. Details requiring owner confirmation

1. Exact external TestFlight status: approved external group, invitation type, and whether a public beta link exists.
2. Whether the current two-player development overrides were included in the external beta intentionally.
3. Whether all audio, icons, and design-reference assets are owned or licensed for public display.
4. Whether screenshots in docs/images may be publicly reused after room-code review.
5. Whether the CROWNED name/logo has trademark or ownership constraints.
6. Whether Android production builds were physically tested or only development/emulator builds.
7. Exact EAS signing and App Store Connect submission workflow used; credentials must remain private.
8. Whether external beta feedback has been collected and may be summarized without user data.
9. Preferred portfolio/contact URL and public TestFlight link, if any.
10. License choice for sanitized samples: permissive open-source license, source-available notice, or all-rights-reserved showcase.

## Verification snapshot

- npm run lint: passed.
- npx tsc --noEmit: passed.
- Nineteen targeted Node test files were executed sequentially because the sandbox blocked the test runner's child-process mode.
- Eighteen test files passed. tests/crowned-result-audio.test.mjs had one expected-volume mismatch (0.6 expected versus current 0.9 policy).
- The initial all-files node test attempt failed with environment-level spawn EPERM; this was not counted as a code failure.

Evidence: current terminal verification on 2026-07-17; test sources under tests/.
