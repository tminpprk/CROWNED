# Multiplayer System

## Overview

CROWNED combines persistent room membership with transient, room-scoped game events. The host is the authority for room-level control and most round outcomes. Participant devices remain responsible for local input and presentation.

## Room lifecycle

### Create

1. The client restores or creates an anonymous authenticated user.
2. The host submits a validated display name.
3. A backend function creates a room with a unique six-character code.
4. The host is inserted as the first player.
5. The app navigates to the lobby with the returned room identity.

### Join

1. A participant enters a code or scans the host QR.
2. The client validates the code format and nickname.
3. A backend function finds an open room and inserts or refreshes the player's membership.
4. The participant navigates directly to the lobby.

### Leave and close

- A participant exit removes that player's room membership.
- A host exit closes the room rather than transferring authority.
- Room deletion is observed by participants, who are informed and returned home.
- Native-stack removal is intercepted so the confirmation and backend action complete before navigation.

## Lobby synchronization

The player list is durable state, not a collection of presence-only events.

1. A player-table change notification arrives.
2. The client re-queries the authoritative player list.
3. UI state is reconciled from the returned rows.
4. Join/leave sound is derived from the difference between stable user-ID sets.

This avoids treating a missed database-change notification as the player list itself. Foreground return triggers a silent reconciliation to prevent stale join/leave sounds.

## Game selection

The host sends a room-scoped selection event containing the game identity, room context, sender identity, and timestamp. Participant lobbies accept the event only when it matches the current room and known host.

The host then enters the selected route. For an intro-sensitive game, the selection includes a shared future start timestamp so all devices schedule the same opening cue.

## Ping Pong GO! relay model

Ping Pong GO! uses two stable physical devices and a room-wide logical pass order.

1. The host arranges players in a circular seating order and selects the second active phone.
2. The host phone becomes Target A; the selected participant phone becomes Target B.
3. Both physical device owners confirm readiness before the synchronized countdown.
4. A successful local 3D shot sends a typed shot-made intent to the host.
5. The host validates the round, state version, target identity, physical device owner, logical holder, and shot sequence.
6. The canonical holder advances to the next seat and the active device is physically passed to that player.
7. The active device owner confirms the handoff before another shot is accepted.
8. If one target advances onto the other target’s current holder, that destination player is CROWNED.

Near-simultaneous valid shots are evaluated as a pair so two adjacent phones can advance without creating an order-dependent false catch. Ball coordinates and animation frames remain local to the two active devices.

## Round communication

~~~mermaid
sequenceDiagram
    participant H as Host device
    participant R as Supabase Realtime
    participant P as Participant device

    H->>R: Game selected
    R-->>P: Game selected
    H->>R: Ready request
    R-->>P: Ready request
    P->>R: Capability and ready state
    R-->>H: Capability and ready state
    H->>R: Round snapshot and deadlines
    R-->>P: Round snapshot and deadlines
    P->>P: Capture local input
    P->>R: Typed submission
    R-->>H: Typed submission
    H->>H: Validate sender, round, phase, sequence, deadline
    H->>R: Authoritative transition or result
    R-->>P: Authoritative transition or result
    P->>P: Render from host timestamps
~~~

## Authority and validation

Events are not trusted merely because they arrive through the correct channel. Depending on the game, receivers validate:

- room and game identity,
- host or active-player sender identity,
- round and turn identity,
- participant membership,
- monotonic sequence,
- current phase,
- submission deadline,
- payload shape and finite numeric values,
- result consistency with the current snapshot.

This prevents stale events, duplicates, accidental cross-round updates, and participant impersonation from mutating the current local state.

## Timing model

Hosts publish absolute timestamps rather than sending one event per visible timer tick. Devices derive countdowns and active phases locally.

Two games perform explicit request-response clock estimation and select the sample with the lowest round-trip time. Other games estimate offset from authoritative start events. This improves perceived alignment without claiming hard real-time guarantees.

## Player presence

Presence is used selectively:

- **APT:** the host detects missing phones before the elevator starts and either stops the round or lets an already-running immutable plan finish with a warning.
- **Hot Potato:** spectator devices detect host loss; the host uses online readiness before taking a round snapshot.
- **Ping Pong GO!:** both active device owners must be online and ready; losing an active device pauses the round rather than silently changing physical ownership.

Other games display channel connection status but do not use Presence as a general membership or replay mechanism.

## Reconnection and disconnect behavior

Verified behavior:

- Lobby state can be reconstructed from Postgres after a reconnect or foreground return.
- Realtime channels report reconnecting/offline states.
- APT and Hot Potato react to important participant/host disconnects.
- Ping Pong GO! can request the current canonical snapshot when entering late and pauses when an active device disconnects.
- Timed visuals derive from absolute timestamps, so short rendering delays can jump to the current state.
- Host exits return all active-game clients to the lobby when the exit event is delivered.

Known limitations:

- Broadcast events are transient and active game state is not durably persisted.
- There is no generic cross-game “give me the current round” hydration endpoint; Ping Pong GO! implements a game-specific state request.
- A device that misses the only round snapshot may not recover without a replay.
- Host migration is not implemented; closing or losing the host ends room/round authority.
- Delivery is best-effort application coordination, not a deterministic lockstep protocol.

## Why this model fits the MVP

Party sessions are short, nearby, and host-led. A small persistent room model plus transient typed events reduced backend complexity while supporting distinct device interactions. Ping Pong GO! demonstrates that the same room model can support a more explicit canonical snapshot and local 3D simulation without introducing a per-frame game server. The trade-off is still limited cross-game mid-round recovery, which should be revisited before claiming seamless network resilience.
