# CROWNED Public Asset Capture Plan

## Goal

Create visuals that prove:

- the application exists and runs on physical iPhones,
- host and participant devices synchronize,
- games use real device capabilities,
- the product reached external TestFlight beta,
- the public case study reflects the actual application rather than a mockup.

Do not automatically copy production screenshots. Use demo rooms, demo names, and redacted platform status.

## Existing assets: review before use

| Private asset | Potential use | Risk / action |
| --- | --- | --- |
| docs/images/crowned-home.png | Home screenshot | Check status bar and ownership; recapture if possible. |
| docs/images/crowned-lobby.png | Lobby screenshot | Contains a visible room code; recapture with a disposable demo room or replace the code. Check player names. |
| docs/images/crowned-game-selection.png | Game catalog | Generally useful, but verify status bar and final UI accuracy. |
| docs/images/crowned-gameplay.png | Tap Tap countdown | Useful if it matches the current build; verify no development overlay. |
| docs/images/crowned-preview.png | Wide composition | Review text fidelity, room-code visibility, source ownership, and whether it accurately represents the current build. Prefer a deterministic composition from approved screenshots. |
| assets/images/ | App icon/splash candidates | Publish only after ownership and brand-rights confirmation. |
| docs/design-reference/ | Internal visual references | Do not publish without redistribution rights. |
| assets/audio/ | Production audio | Do not copy to the public repository. |

## Exact screens to capture

### Product foundation

1. Animated splash at the stable lit-crown moment.
2. Nickname onboarding with a neutral name such as “PLAYER ONE.”
3. Home screen with Create Game, Join Game, Profile, Rules, and Settings.
4. Game Guide with one expanded entry.
5. Settings with volume and vibration controls.

### Multiplayer room flow

6. Host room with a disposable room code and QR.
7. Participant QR scanner aimed at the host phone, with no surrounding personal details.
8. Two- or three-device lobby showing the same player list.
9. Host game-selection screen and participant waiting lobby side by side.
10. Both phones entering the selected game after one host action.

### Game proof

11. Tap Tap: active crown button on two devices.
12. Animal Jukebox: performer assignment on one phone and voting on another.
13. Noonchi: phone-raise action plus the synchronized “safe” result.
14. Cleopatra: active phone speaking while both phones display the pitch contour.
15. APT: three physical phones stacked in floor order, then one illuminated elevator floor.
16. Hot Potato: host phone being handed to another player while a participant phone shows the same holder.
17. One shared CROWNED result displayed across multiple devices.

## Recommended GIF/video sequences

### Hero preview

Sequence:

1. Create room
2. Second iPhone scans QR
3. Lobby player count updates
4. Host selects a game
5. Both devices transition
6. Short interaction
7. Shared result

Keep the capture short, silent, loopable, and readable at GitHub width. Use a disposable room and neutral names.

### Multi-device synchronization

Use a fixed camera showing two iPhones together. Record one host action causing both screens to change. APT floor lighting or Tap Tap countdown is stronger evidence than separate screen recordings.

### Sensor demonstration

Record the physical motion and the screen response in the same shot. A screen-only Noonchi recording does not prove DeviceMotion use.

### Microphone demonstration

Show the active player's phone and a second phone at once while the pitch line updates. Do not record identifiable conversation; use a short neutral vocalization.

### APT signature sequence

Capture:

- floor assignment,
- physical stacking,
- Rooftop start action,
- light movement across real phones,
- stopped floor and CROWNED result.

This is the clearest visual differentiator for the project.

## Architecture assets

Render the Mermaid diagrams from:

- docs/architecture.md
- docs/multiplayer-system.md

Export as SVG with a dark neutral theme. Do not include private file paths, schema names, keys, IDs, or infrastructure URLs.

## TestFlight proof

Capture one of:

- the CROWNED TestFlight app page on a physical iPhone, or
- a redacted App Store Connect external-testing status page.

Redact:

- Apple ID and email,
- team/developer name if private,
- tester names and group membership,
- build IDs and invitation codes,
- private links,
- crash or feedback content,
- account avatars and notifications.

Show only what is necessary to support “external beta through TestFlight.” Do not imply App Store availability.

## Device combinations

Priority:

1. Two physical iPhones for basic synchronization.
2. Three physical iPhones for APT's intended visual proof.
3. iPhone plus Android for cross-platform compatibility, only if both have been verified.
4. Emulator screenshots only for diagrams or fallback documentation, not as the main product proof.

Avoid claiming cross-platform physical acceptance until an Android/iOS mixed session has been confirmed.

## Capture hygiene

- Use neutral nicknames: HOST, PLAYER TWO, PLAYER THREE.
- Create a new disposable room for every session.
- Hide notifications and enable a clean status bar.
- Do not show QR codes that remain valid.
- Avoid real faces unless participants consent.
- Remove audio from public GIFs unless every sound is licensed for publication.
- Keep screenshots at consistent dimensions.
- Preserve the real UI; do not use generated or retyped interfaces as product proof.
- Verify every image at full resolution before committing.

## Deliverable checklist

- [ ] One wide hero GIF
- [ ] Four matching portrait screenshots
- [ ] One two-device synchronization clip
- [ ] One APT physical-stack clip
- [ ] One sensor/microphone capability clip
- [ ] One redacted TestFlight external-beta screenshot
- [ ] System architecture SVG
- [ ] Multiplayer sequence SVG
- [ ] Written confirmation of asset ownership/licensing
