# CROWNED Recruiter and Interview Summary

## 30-second explanation

CROWNED is a feature-complete Expo and React Native multiplayer party-game MVP currently in external TestFlight beta. A host creates a temporary room, players join from their phones by code or QR, and Supabase coordinates six games that use touch, motion, microphone pitch, synchronized audio, and physical phone interaction. The strongest engineering work is in host-authoritative event validation, multi-device timing, local signal processing, and an iOS audio-session reliability fix for repeated microphone turns.

## 2-minute interview explanation

I built CROWNED to explore multiplayer experiences where phones are both screens and physical game objects. The app uses Expo Router and TypeScript on the client, with Supabase anonymous Auth, Postgres room membership, RPC-based room lifecycle operations, and Realtime channels for game events.

The host owns the room and most game authority. Each game creates a participant snapshot and typed event contract. Participant devices send local input, while the host checks sender identity, round or turn identity, sequence, phase, and deadlines before publishing the next state or result. Timed games use authoritative timestamps, and selected games estimate host/client clock offset so each phone renders from the same timeline instead of running an independent stopwatch.

The six games exercise different device capabilities. Noonchi filters DeviceMotion data before accepting a deliberate raise. Cleopatra records PCM locally, estimates pitch, broadcasts bounded live pitch points, and submits a robust summary rather than raw audio. APT assigns floors and drives a light through physically stacked phones from one shared plan. Hot Potato uses the host phone as the physical bomb while participant devices track the authoritative holder.

One of the hardest problems was iOS audio after repeated microphone turns. I traced recording teardown to shared audio-session deactivation, added serialized media transitions and stale-work protection, restored playback after capture, and added a guarded postinstall native patch plus regression tests. The current MVP has been built through EAS and distributed to external testers through TestFlight.

## Three resume bullet points

- Built and shipped a six-game, real-time multiplayer React Native/Expo MVP to external iOS beta through TestFlight, using Supabase Auth, Postgres, RPC functions, Realtime Broadcast, Presence, and database-change subscriptions.
- Designed host-authoritative, typed multiplayer event flows with round identity, sender, sequence, deadline, and result validation; coordinated multi-device timers through authoritative timestamps and client/host clock-offset estimation.
- Implemented device-level gameplay with motion filtering and local microphone pitch analysis, then diagnosed and hardened repeated-turn iOS audio-session behavior through serialized lifecycle control, regression tests, and an EAS-safe native integration patch.

## LinkedIn project description

CROWNED is a real-time multiplayer mobile party game built with React Native, Expo, TypeScript, and Supabase. Players join host-created rooms from their own phones and play six social and physical games using touch, motion sensing, microphone pitch, synchronized audio, QR invitations, and shared device state. I designed the host-authoritative multiplayer model, game-specific event validation, local signal-processing flows, device lifecycle handling, and EAS/TestFlight delivery. The MVP is complete and currently distributed through TestFlight for external beta testing; the public repository is an engineering case study with sanitized examples while the production source remains private.

## Five strongest technical skills demonstrated

1. **TypeScript domain modeling** — discriminated event unions, participant snapshots, pure validators, and deterministic result functions.
2. **Realtime multiplayer design** — host authority, ephemeral event coordination, database-backed lobby reconciliation, Presence, and disconnect handling.
3. **Mobile device integration** — camera permissions, DeviceMotion filtering, microphone PCM streaming, vibration, keep-awake, AppState, and accessibility preferences.
4. **Audio and asynchronous lifecycle debugging** — preload/retry/dedup policies, serialized session transitions, stale generation protection, and iOS native integration.
5. **Cross-platform delivery** — Expo Development Builds, EAS remote iOS builds from Windows, version management, and TestFlight external beta preparation.

## Likely interview questions and grounded answers

### 1. Why did you make the host authoritative?

The sessions are short and physically colocated, so a host-authoritative model gives one place to create round snapshots, deadlines, and results without operating a custom game server. Participants still own local input, but the host validates it. The trade-off is that host loss ends authority; host migration is not implemented.

### 2. How do devices stay synchronized?

The host broadcasts absolute phase timestamps. Devices derive local countdowns and visuals from those timestamps rather than consuming per-second events. Tap Tap and APT add lightweight request-response clock estimation and choose the lowest-round-trip sample. This improves practical alignment, but I do not claim hard real-time guarantees.

### 3. How do you prevent stale or invalid events?

Handlers first filter room and game identity. Game-specific validators then check sender, participant membership, current round or turn, sequence, phase, deadline, and payload consistency. Sets and stable IDs prevent duplicate submissions or replayed presentation effects.

### 4. Why analyze microphone input locally?

The game needs pitch, not recordings. Local PCM processing reduces backend data transfer and avoids making raw voice recordings part of shared game state. The client broadcasts a bounded live contour and a compact summary; the host uses the summary to resolve the turn.

### 5. What was the hardest bug?

Repeated Cleopatra recording turns could mute or attenuate later audio on iOS. The issue crossed JavaScript and native audio-session behavior. I introduced serialized transitions, generation-based stale-work rejection, explicit playback restoration, recoverable player revisions, and a guarded patch preventing capture stop from deactivating the shared session. Tests cover alternating devices and repeated cycles.

## Three technical decisions to explain deeply

1. **Persistent lobby plus ephemeral game events:** why room membership belongs in Postgres while short rounds use Broadcast, and what reconnect limitations follow.
2. **Host timestamps and selective clock estimation:** how the app avoids independent stopwatches and why lowest RTT is used.
3. **Cleopatra media lifecycle:** PCM analysis, audio-session state transitions, stale async work, and why a guarded native patch was chosen.

## Three weaknesses or limitations to discuss honestly

1. Game Broadcast state is transient; there is no generic mid-round hydration or durable event replay.
2. Several large game routes combine UI, networking, timers, and audio and would benefit from reducer/state-machine extraction.
3. Beta/development two-player overrides and one stale audio-volume test expectation need alignment before describing the configuration as final release acceptance.

## Code areas to study before public interviews

- Host/participant branches in each game route
- Shared event channel and HTTP fallback behavior
- Tap Tap and APT clock-offset formulas
- APT plan generation, validation, and disconnect behavior
- Hot Potato sequence/boundary validation and host-only control model
- Noonchi orientation and smoothing pipeline
- Cleopatra YIN-style pitch estimator, robust summary, and live-sample validation
- Cleopatra audio-session controller and native patch reason
- App music recovery after microphone capture
- Supabase RLS/RPC room lifecycle at a conceptual level
- Difference between lobby reconstruction and game-state reconnection

## Claims to avoid

- Do not claim App Store availability.
- Do not claim seamless reconnect, guaranteed latency, scale, user counts, downloads, coverage percentage, or reliability percentage.
- Do not call the current backend a dedicated authoritative game server.
- Do not say Hot Potato passes a digital bomb between phones; the host phone itself is passed.
- Do not present unchecked physical test checklists as completed evidence.
