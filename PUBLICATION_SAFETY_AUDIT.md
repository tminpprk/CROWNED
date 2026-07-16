# CROWNED Publication Safety Audit

> Private publication checklist. Findings describe paths and issue types without reproducing secret values.

## Audit scope

- Current tracked files and ignored configuration names
- Selected Git-history searches for credential and identifier patterns
- Application configuration, Supabase code/migrations, screenshots, native folders, audio, and documentation
- Review date: 2026-07-17

## Safe to publish as written

- A rewritten product overview that states the verified six-game scope.
- High-level diagrams that name Expo, React Native, TypeScript, Supabase Auth/Postgres/Realtime, and EAS.
- Generic descriptions of anonymous rooms, host authority, QR joining, device sensors, local pitch analysis, and TestFlight beta status.
- The newly written public case-study documents in this export after the owner confirms the items marked “Needs confirmation.”
- Sanitized educational samples in portfolio-export/samples/. They contain generic identifiers and altered values rather than production code.
- A statement that the production repository remains private and that the public repository is a case study.

## Safe after redaction

| Material | Required redaction |
| --- | --- |
| app.json excerpts | Remove the production bundle identifier, URL scheme, EAS project ID, and any project-specific permission wording not needed for the case study. |
| eas.json excerpts | Summarize profiles; do not copy project/account identifiers or future credential configuration. |
| Screenshots in docs/images/ | Replace room codes, nicknames, status-bar details, notification content, and any TestFlight/Apple identifiers. Confirm that every visible asset is owned. |
| TestFlight screenshots | Remove Apple ID, email, team name, tester names, group counts, invitation codes, build IDs, and private links. |
| Supabase client setup | Use neutral environment-variable placeholders only. Do not publish the real project URL or publishable key. |
| Error logs | Remove room UUIDs, player UUIDs, local file-system usernames, private endpoints, and device identifiers. |
| Git history excerpts | Quote only milestone subjects after checking them for personal or sensitive information. Do not publish hashes when unnecessary. |

## Better to summarize than publish

- **Supabase migrations:** summarize Room, Player, membership policy, and room lifecycle. Do not publish the SQL, exact policy predicates, security-definer functions, or RPC signatures. Paths: supabase/migrations/.
- **Realtime game routes:** explain host authority, typed events, validation, and timestamps. Do not publish full src/app/games/*.tsx files.
- **Cleopatra pitch implementation:** explain local PCM analysis and robust pitch aggregation. Publish only a generic signal-processing sample, not all thresholds and product rules. Paths: src/games/cleopatra/.
- **APT and Hot Potato algorithms:** describe deterministic timelines and sequence validation without publishing target selection, full path generation, exact timings, or visual seeds. Paths: src/games/apt/, src/games/hot-potato/.
- **Audio reliability system:** discuss playback policy, deduplication, session restoration, and lifecycle cleanup. Do not publish proprietary assets or the complete native patch. Paths: src/audio/, src/games/*/use-*-audio.ts, scripts/patch-expo-audio-stream-ios.mjs.
- **Physical-device checklists:** rewrite as a testing methodology. The current files are unchecked and contain outdated audio notes. Paths: docs/APT_PHYSICAL_TEST_CHECKLIST.md, docs/HOT_POTATO_PHYSICAL_TEST_CHECKLIST.md.

## Must remain private

- .env.local and every environment-specific value.
- Full production source tree and full production package lock.
- Full Supabase migrations and complete database schema/policies.
- All Apple/EAS credentials, certificates, provisioning profiles, signing material, App Store Connect records, and private TestFlight invitations.
- Proprietary audio files in assets/audio/.
- Complete production image/icon/design assets unless ownership and publication rights are confirmed.
- Native android/ or ios/ output, generated builds, caches, and development-client artifacts.
- .git directory, private repository remote, branches, reflogs, and complete private history.
- User data, room/player records, logs containing identifiers, test accounts, and beta-tester information.
- Exact production configuration in app.json and eas.json.

## Potential secrets or sensitive configuration

| Path | Finding | Treatment |
| --- | --- | --- |
| .env.local | Contains production Supabase URL and publishable client key. It is ignored and was not found in tracked history. | Never copy. Use placeholders. |
| src/utils/supabase.ts | Reads client environment variables and documents production variable names. No literal value was found. | Summarize or show a neutral example only. |
| app.json | Contains a production bundle identifier, URL scheme, and EAS project ID. These are identifiers rather than passwords, but they tie the public repo to production infrastructure. | Redact or omit. |
| .git/config | Contains the private repository remote. | Never copy .git. |
| README.md | Contains example App Store/TestFlight URLs and environment-variable names, but the current file does not contain a concrete Supabase value. | Rewrite; remove operational placeholders that are not intended for public use. |
| screenshots | A lobby screenshot visibly includes a room code; future screenshots may include nicknames or system status details. | Recapture with demo data or edit safely before publication. |

No tracked private keys, certificates, provisioning profiles, service-role keys, Apple passwords, emails, or phone numbers were found by the current filename/pattern scan. This is not a substitute for running a dedicated secret scanner before publication.

## Historical secret exposure risks

- Git history was searched for Supabase variable/key patterns, service-role/JWT/private-key patterns, Apple/EAS identifiers, and .env filenames.
- .env.local was not found in tracked history.
- README-related history hits contained variable names/placeholders; a masked inspection did not find a concrete Supabase URL or key in the identified commits.
- app.json history contains the project-specific bundle identifier and EAS project ID.
- Because the private history contains production implementation and identifiers, **do not fork, mirror, filter, or change the visibility of the private repository**. Create a fresh directory and fresh Git history for the showcase.
- Before the public repository is pushed, run a dedicated scanner such as Gitleaks or TruffleHog against the new public directory only.

## Licensing or asset concerns

- The current LICENSE is the Expo starter MIT license naming 650 Industries. It does not clearly grant rights to the CROWNED application, screenshots, docs, or sanitized samples.
- Choose a deliberate public-repository policy:
  - COPYRIGHT.md / all rights reserved for a portfolio-only case study, or
  - a specific license covering only the sanitized sample files.
- Proprietary audio has no visible per-file license metadata and should not be published.
- Ownership/licensing for the app icon, splash art, neon design references, and generated preview composition requires confirmation.
- Do not publish docs/design-reference/ without proving permission to redistribute it.
- Screenshots of the application may be publishable if the owner controls the UI assets and all visible personal data is removed.

## User-data or privacy concerns

- The app stores a nickname locally and sends a display name plus anonymous user ID into a temporary room player record.
- The camera is used for QR scanning; current code does not record video/audio in the scanner.
- Cleopatra processes microphone PCM locally and broadcasts pitch samples/summaries rather than raw audio.
- No analytics, ad SDK, crash-reporting SDK, contact access, location access, or social account integration was found.
- Host room closure deletes the room and cascades player rows. Participant leave removes that participant row.
- Data-retention behavior for abandoned rooms, Supabase logs, Auth anonymous users, and beta diagnostics is not documented in the repository: **Needs confirmation**.
- A public privacy document should describe categories and processing at a high level without publishing schema or security policy details.

## Pre-publication gate

- [ ] Create a fresh folder and fresh Git repository; do not copy .git.
- [ ] Include only files listed in PUBLIC_REPO_STRUCTURE.md.
- [ ] Replace all URLs, IDs, keys, account references, and room codes with placeholders.
- [ ] Confirm ownership for every screenshot, icon, diagram, and audio-related image.
- [ ] Do not include audio files or design-reference originals.
- [ ] Review every sample against the production file to ensure it is reduced and sanitized.
- [ ] Run secret scanning on the new repository.
- [ ] Manually inspect Git staged files before the first commit.
- [ ] Confirm external TestFlight wording and whether any beta link is intended to be public.
- [ ] Select an explicit copyright/license policy.
