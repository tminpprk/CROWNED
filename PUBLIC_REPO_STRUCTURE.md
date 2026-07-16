# Recommended Public Repository Structure

The public repository should be a deliberate product and engineering case study, not a partial copy of the production application.

~~~text
CROWNED/
├── README.md
├── COPYRIGHT.md
├── assets/
│   ├── app-preview.gif
│   ├── screenshots/
│   │   ├── home.png
│   │   ├── lobby-host.png
│   │   ├── multiplayer-sync.png
│   │   └── game-results.png
│   └── architecture/
│       ├── system-overview.svg
│       └── multiplayer-sequence.svg
├── docs/
│   ├── architecture.md
│   ├── multiplayer-system.md
│   ├── technical-challenges.md
│   ├── testing-and-deployment.md
│   └── privacy-and-security.md
└── samples/
    ├── README.md
    ├── clock-sync-and-results.ts
    ├── motion-gesture-filter.ts
    ├── serialized-media-session.ts
    └── authoritative-transition-guard.ts
~~~

## Purpose of each file

### README.md

The recruiter-facing landing page. It should explain the product, external beta status, six game experiences, high-level architecture, engineering highlights, and the intentionally limited scope of the public repository. It should link to the deeper case studies and sanitized samples.

### COPYRIGHT.md

A deliberate rights statement for the public showcase. The current private repository's Expo starter license is not sufficient. Until the owner selects a sample-code license, use a conservative statement that product assets and documentation are all rights reserved and that sample code is provided for portfolio review only.

### assets/app-preview.gif

A short, silent, optimized product walkthrough showing create/join, synchronized game selection, one device-input interaction, and a shared result. It must use demo names and codes and contain no TestFlight/Apple account data.

### assets/screenshots/

Only manually approved, redacted screenshots. Use consistent physical-device dimensions and show both host and participant views where synchronization matters.

### assets/architecture/

Optional rendered SVG/PNG versions of the Mermaid diagrams. Keep Mermaid source in the Markdown documents so the architecture remains reviewable.

### docs/architecture.md

Verified client/backend boundaries, route structure, state ownership, device APIs, and the difference between persistent room state and transient game state.

### docs/multiplayer-system.md

Room creation, joining, lobby updates, host authority, event validation, presence, timing, exit behavior, and reconnect limitations.

### docs/technical-challenges.md

Four or five concrete engineering case studies: multi-device time, physical-device state, motion filtering, microphone pitch analysis, and iOS audio-session recovery.

### docs/testing-and-deployment.md

Static checks, targeted Node tests, manual multi-device testing, Development Builds, EAS remote iOS builds, TestFlight external beta, and known verification gaps.

### docs/privacy-and-security.md

A short public description of anonymous identity, temporary room data, QR camera usage, local microphone analysis, permission boundaries, and the decision not to publish production infrastructure.

### samples/README.md

Explains that samples are small, standalone reconstructions of engineering ideas used in the private application. It must explicitly say they are not production files and omit product-specific values and complete rules.

### samples/clock-sync-and-results.ts

Shows TypeScript modeling, lowest-RTT clock-offset estimation, submission validation, and deterministic result calculation without exposing a complete game.

### samples/motion-gesture-filter.ts

Shows orientation gating, exponential smoothing, and consecutive-sample confirmation with intentionally non-production configuration.

### samples/serialized-media-session.ts

Shows queued asynchronous transitions and generation-based cancellation for record/playback lifecycle safety.

### samples/authoritative-transition-guard.ts

Shows validation of sender authority, round identity, sequence monotonicity, and deadline boundaries using a generic token-handoff model.

## Files intentionally excluded

- package.json and full dependency lock from production
- app.json, eas.json, environment files, native projects, build outputs
- Supabase migrations and backend policy code
- production route/component/service files
- proprietary audio and complete production assets
- private test files and physical acceptance checklists
- private Git history

## Creation workflow

1. Create a fresh CROWNED showcase folder outside the private repository.
2. Copy only the reviewed files from portfolio-export/.
3. Add manually captured and redacted assets according to ASSET_CAPTURE_PLAN.md.
4. Add an intentional copyright/license file.
5. Run a secret scan and inspect the staged file list.
6. Initialize Git only after the public folder contains no private material.
7. Create the GitHub repository only after the owner approves the final preview.
