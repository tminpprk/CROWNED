# CROWNED

CROWNED is a real-time multiplayer mobile party game that turns physical and social activities into interactive experiences across a group of phones.

One player hosts a temporary room, friends join with a code or QR scan, and the group launches one of seven game experiences. Depending on the game, phones become tap controllers, motion sensors, microphones, voting devices, synchronized light surfaces, 3D skill-game controllers, or a physical object shared by the group.

The original six-game MVP is complete and the iOS build has been distributed through TestFlight for external beta testing. Version 1.1.0 extends that foundation with Boom Cup, a real-time two-phone relay built around a native 3D physics scene.

## Preview

![CROWNED app screens](docs/images/crowned-preview.png)

## What CROWNED Does

Most mobile party games ask everyone to look at one screen or passively answer prompts. CROWNED is built around a different question:

**How can a group use the capabilities and physical presence of their phones as part of the game itself?**

CROWNED supports a short, account-free party flow:

1. Choose a nickname.
2. Create a room or join one with a code or QR scan.
3. See everyone arrive in the realtime lobby.
4. Let the host choose a game.
5. Play a synchronized round across multiple devices.
6. Reveal who got CROWNED and return to the lobby.

## Product Workflow

~~~mermaid
flowchart LR
    A["Choose a nickname"] --> B["Create or join a room"]
    B --> C["Invite friends by code or QR"]
    C --> D["Realtime lobby"]
    D --> E["Host selects a game"]
    E --> F["Synchronized round"]
    F --> G["CROWNED result"]
    G --> D
~~~

The current MVP uses anonymous Supabase sessions, so players do not need to register before starting a room. The host controls room-level progression while each phone contributes the local input required by the selected game.

## Main Features

- Host-created multiplayer rooms
- Six-character room codes and direct QR joining
- Realtime lobby membership and synchronized game launches
- Host-authoritative round transitions and result validation
- Touch, camera, DeviceMotion, microphone, vibration, and keep-awake integration
- Local microphone pitch analysis with shared live visualization
- Shared countdowns, game-specific sound effects, and route-aware background music
- A native 3D skill-game scene with gesture-driven ball physics and collision handling
- Persistent nickname, volume, and vibration preferences
- Confirmed room and game exits
- iOS and Android application architecture
- Expo Development Build and EAS delivery workflow

## Game Experiences

The initial MVP shipped with six games. Version 1.1.0 adds Boom Cup as the first post-MVP game expansion.

| Game | Interaction | Recommended group | Experience |
| --- | --- | ---: | --- |
| **APT** | Physical phones + synchronized light | 3+ | Players receive floor assignments, physically stack their phones, and watch an elevator move through the stack. |
| **Tap Tap!** | Touch input | 3+ | Every phone counts local taps inside the same timed round; the lowest score gets CROWNED. |
| **Animal Jukebox** | Performance + voting | 4+ | Two players perform assigned animals and the rest of the room votes. |
| **Noonchi Game** | Motion sensor | 3+ | Players raise their phones to claim a number without colliding with another player. |
| **Cleopatra** | Microphone + pitch | 3+ | Players take turns producing a higher pitch while every device sees the live contour. |
| **Hot Potato** | Physical host-phone handoff | 3+ | The host phone acts as the potato bomb and is passed physically while participant phones track the current holder. |
| **Boom Cup** | 3D physics + two-phone relay | 4+ | Two selected phones race around a host-arranged seating circle. Players make a gesture-driven 3D shot, pass the phone to the next person, and try to catch the other cup. |

APT is positioned as CROWNED's signature physical game. Instead of representing an apartment only on screen, the phones themselves become the floors.

## Technology

| Area | Technology |
| --- | --- |
| Mobile | React Native, Expo, Expo Router |
| Language | TypeScript |
| Multiplayer | Supabase Auth, Postgres, Realtime Broadcast, Presence, Postgres Changes |
| Local persistence | AsyncStorage |
| Device capabilities | Expo Camera, DeviceMotion, microphone streaming, vibration, keep-awake |
| Audio and animation | Expo Audio, React Native Animated, Reanimated |
| 3D gameplay | React Three Fiber, Three.js, Cannon-es, Expo GL |
| Build and distribution | Expo Development Builds, EAS Build, TestFlight, Android App Bundle workflow |

## High-Level Architecture

~~~mermaid
flowchart TB
    subgraph Devices["Expo React Native clients"]
        Router["Expo Router screens"]
        Rules["Typed game events and rules"]
        DeviceIO["Tap · Motion · Mic · Camera · Audio"]
        Local["Local state and preferences"]
    end

    subgraph Backend["Supabase"]
        Auth["Anonymous Auth"]
        Database[("Rooms and players")]
        RPC["Room lifecycle functions"]
        Realtime["Broadcast · Presence · DB changes"]
    end

    Router --> Rules
    DeviceIO --> Rules
    Local --> Router
    Router --> Auth
    Router --> RPC
    RPC --> Database
    Rules <--> Realtime
    Database --> Realtime
~~~

Persistent backend state is intentionally small: room identity, host identity, and player membership. Active rounds primarily use typed, room-scoped Realtime events.

The host publishes authoritative round snapshots, timestamps, phase transitions, and results. Participant devices validate the room, game, round, sender, sequence, and deadline before applying an event.

Read more:

- [Application architecture](docs/architecture.md)
- [Multiplayer system](docs/multiplayer-system.md)
- [Technical challenges](docs/technical-challenges.md)
- [Testing and deployment](docs/testing-and-deployment.md)
- [Privacy and security](docs/privacy-and-security.md)

## Multiplayer Design

CROWNED combines two synchronization models:

1. **Persistent lobby state** — Room membership is stored in Postgres. Database-change notifications trigger a fresh player-list query.
2. **Transient game state** — Short rounds exchange typed Supabase Realtime events containing participant snapshots, input submissions, deadlines, transitions, and results.

Selected games estimate host/client clock offset and render from shared host timestamps rather than advancing independent local stopwatches. The most physically coordinated games also use Presence to detect important disconnects.

Broadcast events are not a durable event log, so generic mid-round hydration after a long disconnect is a known limitation of the current MVP.

## Engineering Highlights

### Multi-device timing

Timed games use authoritative deadlines. Tap Tap and APT estimate clock offset from request-response samples and select the lowest-round-trip observation, reducing visible drift without sending per-frame network updates.

### Typed event validation

Each game defines its own event contract. Receivers check identity, active round or turn, participant membership, sequence, phase, deadlines, and numeric validity before mutating state.

### Motion processing

Noonchi combines device orientation checks, exponential smoothing, and consecutive-sample confirmation to distinguish a deliberate phone raise from a short shake.

### Local pitch analysis

Cleopatra records mono PCM locally, estimates frame pitch, removes unreliable and outlier frames, and derives a representative pitch. The multiplayer layer receives bounded pitch observations and a compact summary rather than raw microphone audio.

### iOS audio-session reliability

Repeated microphone turns exposed an interaction between recording teardown and shared playback on iOS. The implementation serializes media transitions, rejects stale asynchronous work, restores playback state, and verifies a guarded native integration step during builds.

### Local 3D physics with multiplayer authority

Boom Cup keeps high-frequency ball simulation, collision response, and rendering on the active device while the room exchanges only validated gameplay outcomes and canonical holder state. Two stable physical devices represent Cup A and Cup B, but their logical holders move around a host-arranged seating circle. This keeps animation responsive without broadcasting physics frames and lets the host validate shot, handoff, sequence, and catch transitions.

## What's New in Version 1.1.0

- **Boom Cup:** a seventh game experience and the first post-MVP expansion
- **Real 3D playfield:** native React Three Fiber rendering backed by Cannon-es physics
- **Physical seating setup:** a randomized circular pass order that the host can rearrange by dragging player cards
- **Two-phone relay:** the host phone and one selected participant phone act as persistent Cup A and Cup B devices
- **Authoritative catch resolution:** successful shots advance logical holders; reaching the other cup's holder produces the CROWNED result
- **Lifecycle-aware audio:** synchronized intro and countdown cues, an active-round music loop, and clean result-phase shutdown
- **Cross-platform release preparation:** iOS 1.1.0 delivery and the first Google Play production workflow are being prepared

The 3D simulation parameters, tuned scoring values, complete reducer, production assets, and private multiplayer implementation remain outside this public repository.

## App Availability

| Distribution | Status | Link |
| --- | --- | --- |
| App Store | Coming soon | `Coming soon` |
| TestFlight | External beta | `https://testflight.apple.com/join/vnXxE2rn` |
| Google Play | Release preparation | `Coming soon` |

## Selected Code Samples

The [samples](samples/) directory contains four small TypeScript examples derived from engineering patterns used in the private application:

- [Clock synchronization and results](samples/clock-sync-and-results.ts)
- [Motion gesture filtering](samples/motion-gesture-filter.ts)
- [Serialized media-session coordination](samples/serialized-media-session.ts)
- [Authoritative transition validation](samples/authoritative-transition-guard.ts)

These are reduced educational examples, not production files. Product-specific identifiers, tuned values, backend contracts, and complete game rules have been removed or changed.

Run the public sample checks:

~~~bash
npm install
npm test
npm run typecheck
~~~

## Public Repository Structure

~~~text
CROWNED/
├── README.md
├── COPYRIGHT.md
├── docs/
│   ├── images/
│   ├── architecture.md
│   ├── multiplayer-system.md
│   ├── privacy-and-security.md
│   ├── technical-challenges.md
│   └── testing-and-deployment.md
└── samples/
    ├── README.md
    ├── selected TypeScript examples
    └── tests/
~~~

## Repository Scope

Included:

- Product screenshots
- Architecture and engineering case studies
- Sanitized TypeScript examples and tests
- Testing, deployment, privacy, and security documentation

Not included:

- Complete production application source
- Production Supabase schema, policies, migrations, or environment values
- Apple/EAS credentials and project identifiers
- Proprietary audio and complete production assets
- Private Git history, logs, user data, or beta-tester information

The goal of this repository is to make the product and engineering decisions reviewable without publishing everything required to clone the application.

## Support and Privacy

- Support: https://minnpprk.github.io/CROWNED/support/
- Privacy Policy: https://minnpprk.github.io/CROWNED/privacy/

## Status

**Six-game MVP complete · Boom Cup expansion complete · External TestFlight beta · Production source private**
