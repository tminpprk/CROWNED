# Architecture

## Design goal

CROWNED coordinates several phones in the same physical room without requiring a traditional account-creation flow. The architecture therefore separates:

1. durable room identity and membership,
2. transient game events,
3. device-local input and media,
4. host-owned round authority,
5. local presentation and preferences.

## System overview

~~~mermaid
flowchart TB
    subgraph App[Expo React Native application]
        Router[Expo Router navigation]
        Screens[Room and game screens]
        Providers[Profile · settings · music contexts]
        Rules[Typed game events and pure rule modules]
        IO[Camera · DeviceMotion · mic · haptics · audio · 3D physics]
        Storage[AsyncStorage]
    end

    subgraph Supabase[Supabase boundary]
        Auth[Anonymous authentication]
        RPC[Room lifecycle functions]
        DB[(Room and player records)]
        Changes[Postgres Changes]
        Broadcast[Realtime Broadcast]
        Presence[Realtime Presence]
    end

    Router --> Screens
    Providers --> Screens
    Providers <--> Storage
    Screens --> Rules
    IO --> Rules
    Screens --> Auth
    Screens --> RPC
    RPC --> DB
    DB --> Changes
    Changes --> Screens
    Rules <--> Broadcast
    Screens <--> Presence
~~~

## Application structure

### Navigation

Expo Router provides file-based routes for:

- onboarding and home,
- create/join room,
- QR scanner,
- lobby,
- game guide, profile, and settings,
- game selection,
- seven game routes: the original six-game MVP plus the Ping Pong GO! expansion.

The root layout owns first-launch restoration, the animated splash, nickname gating, global settings, application music, status bar behavior, and native-stack configuration.

### State ownership

The application does not use a single global game store.

- **Profile context:** nickname and onboarding-related local state.
- **Settings context:** sound volume and vibration preference.
- **Music context:** route-based menu/lobby music, AppState recovery, and lobby participant audio.
- **Room state:** fetched at route entry from a small service boundary.
- **Game state:** local React state for rendering plus refs for event callbacks, timers, current round snapshots, deduplication, and authority decisions.
- **Pure modules:** deterministic validation, result calculation, sensor filters, pitch processing, clock estimation, and visual planning.

This keeps individual game logic testable, but several game routes still combine networking, state orchestration, timers, audio, and UI. Further extraction into explicit reducers/state machines would improve maintainability if the game catalog grows.

## Persistent and transient state

### Persistent

Supabase stores:

- a room with a host identity and lifecycle status,
- room players with anonymous user identity and display name.

Room create, join, leave, and close operations are performed through authenticated backend functions. Membership-protected reads and cascading cleanup remain private implementation details.

### Transient

Active rounds use Realtime Broadcast events. Events are typed by game and contain only the state required to coordinate that round, such as:

- round and sender identity,
- participant snapshot,
- authoritative timestamps,
- input submissions,
- phase transitions,
- validated results.

This favors low-overhead party sessions, but Broadcast is not a durable event store. Generic mid-round replay after a long disconnect is not currently part of the architecture.

## Host and participant responsibilities

### Host

- Creates and closes the room
- Selects the active game
- Creates authoritative round snapshots
- Publishes shared deadlines and phase transitions
- Validates submissions and event sequences
- Resolves and broadcasts results
- Sends all devices back to the lobby

### Participant

- Joins with a room code or QR scan
- Reports readiness and device capability
- Produces local interaction data
- Validates host identity and round context before applying events
- Derives local countdowns and visuals from authoritative timestamps

Some games give a participant a constrained command. For example, the highest APT floor may request elevator start, but the host still validates the request and generates the plan.

## Device-specific functionality

- **Tap:** counted locally inside a synchronized window.
- **Motion:** orientation and acceleration are filtered before emitting a claim.
- **Microphone:** PCM is processed locally into pitch frames and a compact summary.
- **Camera:** QR scan resolves a room code and joins directly.
- **Haptics and keep-awake:** used only in phases that require physical attention.
- **Audio:** organized into shared presentation hooks and game-specific controllers.
- **3D rendering and physics:** Ping Pong GO! renders a native React Three Fiber scene and advances a device-local Cannon-es simulation.

## Ping Pong GO! architecture

Ping Pong GO! adds a local real-time simulation without turning the network into a physics transport.

~~~mermaid
flowchart LR
    Gesture[Local swipe gesture] --> Physics[Cannon-es simulation]
    Physics --> Render[React Three Fiber scene]
    Physics -->|validated make only| Intent[Shot-made intent]
    Intent --> Host[Host reducer]
    Host --> Snapshot[Canonical target and holder snapshot]
    Snapshot --> Devices[All room devices]
~~~

The 3D scene owns ball position, velocity, collision response, shadows, and animation. Those values are never broadcast. A successful local shot produces a compact typed intent containing the current round, target, physical device owner, logical holder, and sequence. The host validates it and publishes the resulting canonical snapshot.

Two physical phones remain stable for the round while logical ownership moves around the seating order. This separation prevents authentication identity from changing when a phone is physically handed to the next player.

## Separation of concerns

The strongest separation exists in pure domain modules and media helpers:

- typed event unions define the network contract,
- rule modules validate transitions and calculate outcomes,
- hooks own device and audio lifecycles,
- screens connect these pieces to Realtime and UI.

The weakest separation is inside the largest game screens, where orchestration and view rendering still coexist. This is an honest beta-stage trade-off: the code prioritizes shipping and per-game clarity over a generalized game-engine abstraction.

## Build architecture

The application uses Expo Development Builds for native capabilities and EAS for remote iOS and Android builds. Production builds use remotely managed app versions with auto-increment. iOS artifacts are delivered through TestFlight, while Android production builds use the App Bundle workflow required by Google Play. A postinstall verification/patch step protects a known iOS audio-session integration from reappearing in EAS builds.

The public case study intentionally excludes native identifiers, signing configuration, production environment values, backend policy code, and the full source tree.
