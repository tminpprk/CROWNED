# Sanitized TypeScript Samples

These examples are small educational reconstructions of engineering patterns used in the private CROWNED application.

They are **not** copied production files. Product-specific identifiers, configuration values, event names, backend contracts, complete algorithms, and game rules have been removed or changed.

## Samples

### clock-sync-and-results.ts

Demonstrates:

- TypeScript domain modeling
- request/response clock-offset estimation
- selecting the lowest-round-trip sample
- validating a participant submission
- deterministic ranking with tie handling

Related private architecture: timed rounds use host timestamps and validate result submissions before host finalization.

### motion-gesture-filter.ts

Demonstrates:

- orientation gating
- exponential moving-average smoothing
- consecutive-sample confirmation
- single-event latching

The values are illustrative and intentionally differ from the private application's tuned configuration.

### serialized-media-session.ts

Demonstrates:

- serializing asynchronous media transitions
- generation tokens for stale-work rejection
- idempotent capture teardown
- playback restoration after recording

Related private architecture: repeated microphone turns must not allow old cleanup work to interfere with a newer turn.

### authoritative-transition-guard.ts

Demonstrates:

- host-only transition authority
- room and round identity validation
- monotonic sequence validation
- deadline and participant checks
- pure state transition application

The neutral token-handoff model is not a complete CROWNED game.

## Scope

The examples intentionally omit:

- Supabase setup and production channels
- database schema and security policies
- exact game timings and thresholds
- production UI, audio, and assets
- complete replay and reconnect behavior

They are provided to support technical discussion, not to recreate the application.

## Validation

The examples have focused Node tests and strict TypeScript checks:

~~~bash
npm install
npm run check
~~~

The tests cover accepted and rejected multiplayer transitions, deterministic
ranking, noisy-motion filtering, and serialized media-session cleanup.
