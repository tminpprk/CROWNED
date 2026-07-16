# Privacy and Security

CROWNED's public showcase intentionally omits production infrastructure, complete backend policies, credentials, and user data.

## Data categories

- A locally saved nickname and app preferences
- An anonymous authentication identifier
- Temporary room membership and display name
- Game events required for the active multiplayer round

## Device permissions

- **Camera:** used to scan a room QR code. The scanner does not intentionally record video or audio.
- **Microphone:** used during the pitch game. Pitch analysis runs on the device; the game exchanges pitch observations and a summary rather than raw microphone audio.
- **Motion:** used to recognize the deliberate phone movement required by the motion game.
- **Haptics/vibration:** used for optional gameplay feedback.

## Backend boundary

Persistent backend data is limited to room and player membership. Room lifecycle operations are authenticated, and membership-protected reads are implemented in the private backend.

Active game communication uses room-scoped Realtime events. The public repository does not publish complete event implementations, database policies, or production configuration.

## Publication boundary

This showcase excludes:

- Environment files and project-specific keys or URLs
- Apple and EAS credentials or identifiers
- Complete database migrations
- Private TestFlight invitations and tester information
- Raw production logs and room/player identifiers
- Proprietary audio and complete application assets

Data retention for anonymous Auth accounts, abandoned rooms, platform logs, and beta diagnostics should be documented before a public App Store release.
