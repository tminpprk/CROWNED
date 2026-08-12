# Technical Challenges

## 1. Coordinating timed rounds across independent phones

### Context

Several games require multiple devices to enter countdown, active play, collection, and result phases at nearly the same time.

### Why it was difficult

Each phone has its own clock, rendering cadence, network delay, and foreground lifecycle. Starting independent local timers after receiving a message would accumulate visible differences and make scores or physical light movement difficult to trust.

### Constraints

- Mobile networks are not hard real-time.
- Game events use Supabase Realtime rather than a custom authoritative server loop.
- The experience must continue rendering without per-frame network traffic.
- A delayed frame should recover to the current phase instead of shifting the rest of the round.

### Implemented approach

- The host publishes absolute timestamps for phase boundaries.
- Devices render countdowns and visual state from deadlines.
- Tap Tap and APT collect request-response clock samples and use the lowest-round-trip sample to estimate host offset.
- APT distributes a complete immutable elevator plan and derives the active floor from estimated host time.
- Results are accepted only from the host and only for the current round/plan.

### Trade-offs

This provides practical alignment with low event volume, but it cannot guarantee exact simultaneous rendering. Clock estimation is intentionally lightweight and not a continuous synchronization service.

### Testing

- Pure tests cover offset calculations, boundary behavior, deterministic timelines, and recovery to an arbitrary active step.
- Manual multi-device testing is required to judge visible alignment and different device refresh behavior.

### Current limitations

- Not every game uses explicit ping-based clock estimation.
- No measured latency or synchronization percentile is claimed.
- Long disconnects cannot generically hydrate the current round.

## 2. Preventing stale or unauthorized multiplayer transitions

### Context

Every phone can send Realtime events, but only specific devices should be able to start rounds, advance phases, submit local input, or finalize outcomes.

### Why it was difficult

Mobile clients may reconnect, re-render, double-send, or receive delayed events from a prior round. A simple event-name handler would allow stale or malformed payloads to corrupt local state.

### Constraints

- The host is authoritative, but game input still originates on participants.
- The application uses ephemeral Broadcast rather than a backend state machine for each round.
- The game catalog contains different input and result contracts.

### Implemented approach

- Each game defines discriminated TypeScript event types.
- Handlers filter room and game identity before considering payloads.
- Rule modules validate host/player identity, round/turn identity, sequence, phase, participant snapshot, deadlines, and numeric fields.
- Sets and sequence counters deduplicate submissions, results, audio cues, and transitions.
- Replay commands must reference the active round and introduce a new round identity.

### Trade-offs

Validation is explicit and understandable per game, but some orchestration is duplicated across large route components. A generalized protocol might reduce duplication but would increase abstraction cost for a six-game MVP.

### Testing

Targeted tests cover impersonation, stale rounds, duplicates, old sequences, post-deadline input, and invalid result payloads.

### Current limitations

Client-side authority checks are not a substitute for a backend game authority service against a determined malicious client. They are designed primarily for consistency and accidental-invalid-event resistance in trusted party sessions.

## 3. Converting phone motion into a deliberate game action

### Context

Noonchi requires a player to raise a phone. Early motion logic was vulnerable to ordinary shakes and needed to avoid forcing an awkward raise-then-lower gesture.

### Why it was difficult

Accelerometer readings contain gravity, hand tremor, device-orientation changes, and short spikes. Thresholds that feel responsive on one device may be noisy on another.

### Constraints

- The gesture must be recognized on the player's own device.
- It should emit one claim, not a continuous stream.
- Flat or unsupported orientations should not trigger.
- Backgrounding must stop sensor work.

### Implemented approach

- Require a portrait/upright orientation range.
- Use an exponential moving average over vertical acceleration.
- Require consecutive samples above a raise threshold.
- Lock the gesture after one accepted claim for the current number.
- Reset smoothing when the orientation is invalid or the app leaves the foreground.
- Let the host decide whether claims fall inside the collision window.

### Trade-offs

The filter is deliberately small and explainable. It is not device-calibrated machine learning, and thresholds remain a physical-device tuning concern.

### Testing

Pure tests cover accepted upright angles, sustained raises, interrupted spikes, and single-claim behavior. Physical testing is still required across device models and holding styles.

### Current limitations

- No per-device calibration.
- No gyroscope fusion beyond the DeviceMotion orientation signal.
- The beta minimum-player configuration does not prove intended full-group behavior.

## 4. Analyzing voice pitch while preserving multiplayer audio

### Context

Cleopatra records the active player's voice, displays a live pitch contour on every phone, and determines whether the turn exceeded the previous accepted pitch.

### Why it was difficult

Speech and sustained vowels vary over time, raw microphone buffers are noisy, and repeated recording sessions on iOS can interfere with playback. A successful implementation needed signal analysis, network presentation, media-session coordination, and reliable cleanup.

### Constraints

- Analysis must run locally.
- Raw microphone audio should not become multiplayer state.
- Natural gaps and changing pitch should still produce one representative value.
- A stale turn must not stop or overtake the next turn's media work.
- Countdown/music playback must recover after recording.

### Implemented approach

- Capture mono PCM buffers locally.
- Estimate frame pitch with a YIN-style difference function and confidence threshold.
- Remove low-energy frames and robustly reject pitch outliers in log-frequency space.
- Use a median representative pitch and voiced-duration/ratio checks.
- Broadcast bounded live pitch points for shared visualization; submit only the summary for authority.
- Serialize audio-session transitions in a controller.
- Use generation tokens to reject stale async work.
- Restore playback mode and recreate recoverable audio players after microphone capture.
- Apply an idempotent, verified native iOS patch so stopping microphone capture does not deactivate the shared playback session.

### Trade-offs

The native patch is pragmatic and version-sensitive. It is protected by a postinstall check that fails when the upstream source changes, but every Expo Audio upgrade needs review.

### Testing

- Synthetic PCM tests cover silence, short input, natural gaps, moving pitch, outliers, and semitone comparison.
- Controller tests cover repeated local turns, alternating devices, idempotent cleanup, stale generations, and transition ordering.
- A native-source test confirms the patch marker and absence of session deactivation.
- Physical-device testing remains necessary because simulator audio behavior is not representative.

### Current limitations

- Acoustic environments, microphones, and vocal technique can affect detection.
- The current code is tuned for the implemented game, not general speech analysis.

## 5. Making audio reliable across routes, phases, and app lifecycle

### Context

CROWNED uses splash audio, two route-scoped music loops, lobby join/leave effects, countdown cues, result reveals, and game-specific sounds.

### Why it was difficult

Mobile audio players load asynchronously, first playback can be late, AppState changes invalidate playback, duplicate renders can replay effects, and microphone recording changes the iOS audio session.

### Constraints

- Audio must never own game authority.
- Failure should degrade silently rather than block a round.
- A repeated event should not replay an effect.
- Settings volume must affect every presentation layer.
- Route changes and unmounts must release local work.

### Implemented approach

- Central route-to-music policy with crossfade controllers.
- Bounded one-shot playback verification and retries.
- Stable keys and bounded deduplication ledgers.
- Preloaded/persistent players and small pools for rapidly repeated effects.
- AppState-aware pause and recovery.
- Game-local cleanup so one route does not dispose unrelated players.
- Shared playback-session revision after microphone restoration.

### Trade-offs

The result is more lifecycle code than a simple “play sound” implementation. It remains dependent on native player behavior and requires real-device regression testing.

### Testing

Audio policy tests inspect route eligibility, dedupe, loading behavior, cleanup, and wiring. Repeated physical-device regression testing remains necessary because native audio behavior differs from simulator behavior.

### Current limitations

- Native audio behavior still requires regression testing on real devices after dependency upgrades.
- Production audio assets remain private and are not distributed through this showcase.

## 6. Combining a native 3D skill game with a physical phone relay

### Context

Ping Pong GO! adds a gesture-driven 3D ball-and-target interaction to the same room system used by the original six-game MVP. Two physical phones act as persistent target devices while their logical holders move around a real seating circle.

### Why it was difficult

A responsive 3D throw needs frame-by-frame simulation and immediate touch feedback, while multiplayer correctness needs stable identity, ordered transitions, duplicate protection, and a shared result. Broadcasting physics frames would add latency and unnecessary network state; trusting an unvalidated local success would let stale or duplicated actions corrupt the relay.

### Constraints

- The 3D scene must run on both iOS and Android native builds.
- Touch handling must remain reliable across the React Native and GL composition boundary.
- Ball position, velocity, and collision frames should stay device-local.
- Physical device ownership must not change when the phone is passed.
- Two near-simultaneous successful shots must not produce an order-dependent false catch.

### Implemented approach

- Render the scene with React Three Fiber's native renderer and Expo GL.
- Run a reusable Cannon-es world with fixed-step simulation and explicit cleanup.
- Convert normalized swipe distance and velocity into bounded launch vectors.
- Detect a descending mouth-plane crossing locally, with constrained mobile-friendly scoring assistance.
- Send only a typed shot-made intent after a local success.
- Let the host validate round, target, physical owner, logical holder, state version, event identity, and shot sequence.
- Keep Target A and Target B bound to their original authenticated devices while advancing logical holders through the circular seat order.
- Batch valid near-simultaneous successes before resolving catch state.

### Trade-offs

The host validates the multiplayer transition, but the active client still reports the local physics outcome. This is appropriate for a trusted in-person party session, not an anti-cheat competitive service. Tuned physics and scoring values are device-experience decisions and remain private.

### Testing

- Pure tests cover gesture normalization, launch bounds, score-plane crossing, front/rear boundaries, duplicate scoring, and deterministic reset behavior.
- Controller tests cover world reuse, collision handling, one active shot, timer cancellation, round changes, and disposal.
- Multiplayer tests cover stable physical ownership, logical handoff, simultaneous success, catch resolution, duplicate events, and disconnect pause behavior.
- Physical-device testing verifies touch coverage, perceived depth, target readability, and performance on both platforms.

### Current limitations

- Physics feel still requires real-device tuning across screen sizes and refresh rates.
- The local-success model assumes trusted players in the same physical room.
- A richer 3D asset pipeline and automated device-level rendering tests are outside the current release scope.
