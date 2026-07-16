# CROWNED

> A real-time multiplayer party game where every player uses their own phone.

CROWNED turns a group of phones into one shared party-game session. Anyone can
host a room, invite friends with a room code or QR code, and launch one of six
games from the lobby. When a player loses, they get **CROWNED**.

Built with Expo, React Native, TypeScript, Expo Router, and Supabase.

## Preview

![CROWNED app preview](docs/images/crowned-preview.png)

## How it works

```mermaid
flowchart LR
    A[Choose a nickname] --> B[Create or join a room]
    B --> C[Invite friends by code or QR]
    C --> D[Wait together in the realtime lobby]
    D --> E[Host chooses a game]
    E --> F[All devices enter the same round]
    F --> G[One player gets CROWNED]
    G --> D
```

- No account setup is required for the current MVP; players enter through
  anonymous Supabase sessions.
- The host creates the room and controls game selection.
- Players can join with a six-character room code or by scanning the room QR.
- Lobby membership and game events are synchronized through Supabase Realtime.

## The games

The MVP contains exactly six games.

| Game | Style | Players | Typical time | Objective |
| --- | --- | ---: | ---: | --- |
| **APT** | Physical | 3+ | 1–2 min | Stack phones in floor order, start the elevator, and avoid the floor where it stops. |
| **Tap Tap!** | Speed | 3+ | ~25 sec | Tap the crown as fast as possible. The lowest tap count gets CROWNED. |
| **Animal Jukebox** | Performance | 4+ | ~1 min | Perform as assigned animals and vote; the performer with more votes gets CROWNED. |
| **Noonchi Game** | Reaction | 3+ | 30–90 sec | Raise your phone and claim the shown number without colliding with another player. |
| **Cleopatra** | Voice | 3+ | 1–3 min | Raise the pitch each turn. The first player who cannot pass the bar gets CROWNED. |
| **Hot Potato** | Pass & hold | 3+ | ~1 min | Pass the potato between phones. Whoever holds it when it explodes gets CROWNED. |

APT is presented first in game selection as CROWNED's signature physical game:
players arrange their real phones into an apartment stack rather than building
a virtual one on screen.

## Main features

- Host-created multiplayer rooms with code and QR invitations
- Realtime lobby player list and synchronized game launches
- Six complete party games across speed, performance, reaction, voice, and
  physical play
- Camera, microphone, motion-sensor, haptic, and audio interactions where each
  game requires them
- Shared countdowns, result reveals, game-specific effects, and background music
- Neon party UI with an animated CROWNED splash experience
- Built-in game guide available from the home screen and lobby
- Locally persisted nickname, sound volume, and vibration preferences
- Confirmation prompts when leaving a room or active game
- Android and iOS support through Expo development and production builds

## Architecture

```mermaid
flowchart TB
    subgraph Mobile[Expo React Native clients]
        R[Expo Router screens]
        G[Game state and device input]
        A[Shared audio and settings]
    end

    subgraph Supabase[Supabase]
        AUTH[Anonymous Auth]
        DB[(Postgres rooms and players)]
        RT[Realtime channels]
        RPC[Room RPC functions]
    end

    R --> AUTH
    R --> RPC
    RPC --> DB
    G <--> RT
    RT <--> DB
    A --> G
```

The host is authoritative for room-level game selection and coordinated round
events. Each device handles its own local interaction—taps, movement, voice, or
physical placement—and shares only the state required by the active game.

### Repository layout

```text
assets/                 App icons, splash assets, music, and game audio
docs/                   Design references and future README screenshots
src/app/                Expo Router routes and game screens
src/audio/              Shared music, effects, and audio-session helpers
src/components/         Reusable UI, onboarding, QR, and game components
src/constants/          Game metadata and shared constants
src/games/              Game-specific state, timing, and sensor helpers
src/providers/          App-level settings and music providers
src/services/           Supabase room and multiplayer services
supabase/migrations/    Database schema, policies, and room RPC migrations
```

## Technology

| Area | Technology |
| --- | --- |
| Mobile | Expo, React Native, Expo Router |
| Language | TypeScript |
| Multiplayer | Supabase Postgres, Auth, Realtime, and RPC |
| Animation | React Native Reanimated |
| Audio | Expo Audio |
| Device input | Expo Camera, Sensors, Haptics, and audio recording |
| Builds | EAS Build and EAS Submit |

## Running the iOS app

CROWNED is currently being tested on iPhone through TestFlight. The public App
Store link and tester invitation can be added here as each distribution channel
becomes available.

| Distribution | Status | Link |
| --- | --- | --- |
| App Store | Coming soon | `Add App Store link here` |
| TestFlight | Internal testing | `Add tester invitation link here` |

<!-- IOS_LINKS_START
[Download CROWNED on the App Store](https://apps.apple.com/app/replace-with-crowned-app-id)

[Join the CROWNED TestFlight](https://testflight.apple.com/join/replace-with-invite-code)
IOS_LINKS_END -->

## Project status

The CROWNED v1 MVP implements the complete six-game set, multiplayer room flow,
game guide, settings, QR joining, and cross-platform audio/interaction layer.
Current work is focused on device testing, release hardening, and presentation.
