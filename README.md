<div align="center">

# CROWNED

### A real-time multiplayer party game that turns physical and social activities into interactive mobile game experiences.

**MVP complete · iOS external beta through TestFlight · Production source private**

</div>

## Overview

CROWNED is a cross-platform mobile party game designed for groups sharing the same physical space. One player creates a room, friends join from their own phones with a code or QR scan, and the host launches a synchronized game for the group.

The product explores how phones can act as more than individual screens. Depending on the game, they become motion controllers, microphones, voting devices, physical building blocks, synchronized light surfaces, or shared game displays.

This repository is a product and engineering case study. The complete production application and backend configuration remain private. Only selected, reduced, and sanitized code examples are included.

## Status

- The feature-complete MVP contains six playable game experiences.
- The iOS build has been distributed through TestFlight for external beta testing.
- The app is not presented here as publicly available on the App Store.
- Current work focuses on beta feedback, device-level reliability, release hardening, and product presentation.

> A public TestFlight link will be added only if the beta is intentionally opened beyond the current tester group.

## Product flow

~~~mermaid
flowchart LR
    A[Choose a nickname] --> B[Create or join a room]
    B --> C[Invite by code or QR]
    C --> D[Realtime lobby]
    D --> E[Host selects a game]
    E --> F[Synchronized round]
    F --> G[Result reveal]
    G --> D
~~~

The current MVP uses anonymous sessions, so a group can start without creating accounts. The host owns room-level control, while individual devices contribute local input and presentation.

## Key features

- Host-created rooms with six-character codes and QR invitations
- Realtime lobby membership and synchronized game launches
- Host-authoritative round transitions and result validation
- Camera, motion sensor, microphone, haptic, and audio interactions
- Local microphone pitch analysis without uploading raw recorded audio as game state
- Shared countdown, result, music, and game-specific sound systems
- Reconnect and disconnect handling where physical game continuity requires it
- Persistent nickname, audio-volume, and vibration preferences
- Permission-aware QR and microphone experiences
- iOS and Android application configuration

## Six game experiences

| Game | Interaction | Experience |
| --- | --- | --- |
| **APT** | Physical phones + synchronized light | Players receive floors, physically stack their phones, and watch a shared elevator move through the stack. |
| **Tap Tap!** | Touch input | Every device counts local taps inside a synchronized round window; the host validates and ranks submissions. |
| **Animal Jukebox** | Performance + voting | Two players perform assigned animals while the rest of the room votes. |
| **Noonchi Game** | Motion sensor | Players raise their phones to claim a number; near-simultaneous claims are resolved by the host. |
| **Cleopatra** | Microphone + pitch analysis | Each player attempts a higher pitch than the previous accepted turn while all devices see the live contour. |
| **Hot Potato** | Physical host-phone handoff | The host phone acts as the bomb and is passed physically while participant devices follow the current holder and result. |

## Preview

> The approved multiplayer preview GIF will be added after the capture and
> privacy review described in ASSET_CAPTURE_PLAN.md.

<!-- PUBLIC_PREVIEW_START
![CROWNED multiplayer preview](assets/app-preview.gif)
PUBLIC_PREVIEW_END -->

Recommended supporting screenshots:

| Home | Realtime lobby | Game selection | Physical-device gameplay |
| --- | --- | --- | --- |
| assets/screenshots/home.png | assets/screenshots/lobby-host.png | assets/screenshots/multiplayer-sync.png | assets/screenshots/game-results.png |

## Technology

| Area | Technology |
| --- | --- |
| Mobile | React Native, Expo, Expo Router |
| Language | TypeScript |
| Multiplayer | Supabase Auth, Postgres, Realtime Broadcast, Presence, Postgres Changes |
| Local persistence | AsyncStorage |
| Device capabilities | Camera, DeviceMotion, microphone streaming, haptics, keep-awake |
| Audio and animation | Expo Audio, React Native Animated, Reanimated |
| Build and delivery | Expo Development Builds, EAS Build, TestFlight |

## Architecture

~~~mermaid
flowchart TB
    subgraph Devices[React Native clients]
        Routes[Expo Router screens]
        Domain[Game events and rules]
        DeviceIO[Tap · Motion · Mic · Haptics · Audio]
        Local[Local state and preferences]
    end

    subgraph Backend[Supabase]
        Auth[Anonymous Auth]
        Database[(Rooms and players)]
        RPC[Room lifecycle RPCs]
        Realtime[Broadcast · Presence · DB changes]
    end

    Routes --> Domain
    DeviceIO --> Domain
    Local --> Routes
    Routes --> Auth
    Routes --> RPC
    RPC --> Database
    Domain <--> Realtime
    Database --> Realtime
~~~

Persistent backend state is intentionally small: room membership and lifecycle. Active game rounds primarily use typed, room-scoped Realtime events. Hosts publish authoritative round snapshots, timestamps, transitions, and results; participant devices validate identity and round context before applying an event.

Read more in [Architecture](docs/architecture.md) and [Multiplayer System](docs/multiplayer-system.md).

## Engineering highlights

### Multi-device time coordination

Timed games cannot assume that phones share an exact clock. Selected games estimate host/client offset from request-response samples, then render from authoritative host timestamps rather than advancing independent local stopwatches.

### Typed authority boundaries

Each game defines a discriminated event model. Receivers check room, game, round, sender, participant, sequence, phase, and deadline constraints before changing local state.

### Local signal processing

The motion game filters device orientation and acceleration before accepting a gesture. The microphone game converts local PCM into a robust representative pitch and transmits compact pitch observations rather than raw captured audio.

### Physical-device state

APT converts an authoritative timeline into a light moving across physically stacked phones. Hot Potato keeps the host phone authoritative while spectator devices receive holder and result state.

### iOS audio-session recovery

Repeated microphone turns exposed an interaction between recording teardown and shared playback on iOS. The implementation serializes session transitions, rejects stale work, restores playback mode, recreates recoverable players, and verifies the native integration during installation.

See [Technical Challenges](docs/technical-challenges.md) for the constraints and trade-offs behind these decisions.

## Multiplayer flow

1. Supabase anonymous authentication establishes a durable client identity.
2. Room lifecycle operations run through constrained backend functions.
3. Lobby membership is persisted and reconciled after database-change notifications.
4. The host broadcasts game selection to the room.
5. The selected game opens a room-scoped Realtime channel.
6. Devices report readiness and local input.
7. The host validates events, advances the round, and broadcasts the result.
8. The host can replay or return the room to the lobby.

Game Broadcast events are transient rather than a durable event log. Presence-based disconnect handling exists for the most physically coordinated games, but generic mid-round state hydration remains a known limitation.

## Testing and deployment

The private project uses:

- Strict TypeScript and Expo ESLint checks
- Targeted Node tests for domain rules, event validation, sensor filtering, timing, audio policies, exit behavior, QR joining, and iOS audio-session integration
- Manual multi-device testing because physical stacking, microphone behavior, motion thresholds, audio routing, and network timing cannot be accepted from unit tests alone
- Expo Development Builds for native modules
- EAS remote builds and managed iOS delivery from a Windows development environment
- TestFlight for physical-device and external beta distribution

At the time of this case-study export, lint and TypeScript checks passed. Eighteen of nineteen targeted test files passed; the remaining file contained one stale expected-volume assertion that did not match the current audio policy. No coverage percentage or reliability metric is claimed.

See [Testing and Deployment](docs/testing-and-deployment.md).

## Current limitations and future direction

- Active game Broadcast events are not persisted for generic reconnect replay.
- Some game minimum-player settings remain beta/development-friendly and should be aligned with final product recommendations.
- A version-sensitive iOS audio patch must be reviewed when upgrading the audio dependency.
- Physical-device acceptance remains essential across different iPhone and Android models.
- The App Store release status and any public TestFlight invitation will be documented only when verified and intended for publication.

## Repository scope

Included:

- Product and architecture documentation
- Sanitized screenshots and diagrams after review
- Small educational TypeScript examples
- Testing and deployment case studies

Not included:

- Complete production source
- Production Supabase schema, policies, or migrations
- Environment variables, credentials, Apple/EAS identifiers, or private URLs
- Proprietary audio and full production assets
- Private Git history or user/tester data

The examples in [samples/](samples/) preserve engineering ideas, not the complete product implementation.

## Contact

Portfolio and contact links: **To be added**

For a deeper technical discussion, the most useful topics are multi-device timing, host-authoritative event validation, local pitch analysis, and iOS audio-session lifecycle management.
