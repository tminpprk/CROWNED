/**
 * Sanitized educational example.
 *
 * Applies a generic host-authoritative token handoff only when identity,
 * sequence, participant, and deadline constraints are satisfied.
 */

export type SharedRound = {
  roomId: string;
  roundId: string;
  hostId: string;
  participantIds: readonly string[];
  currentOwnerId: string;
  sequence: number;
  lockedUntilHostMs: number;
  closesAtHostMs: number;
};

export type OwnerChangedEvent = {
  roomId: string;
  roundId: string;
  senderId: string;
  previousOwnerId: string;
  nextOwnerId: string;
  sequence: number;
  changedAtHostMs: number;
  nextLockedUntilHostMs: number;
};

export function isValidOwnerChange(
  event: OwnerChangedEvent,
  round: SharedRound,
  holdDurationMs: number,
): boolean {
  return event.roomId === round.roomId
    && event.roundId === round.roundId
    && event.senderId === round.hostId
    && event.previousOwnerId === round.currentOwnerId
    && event.nextOwnerId !== round.currentOwnerId
    && round.participantIds.includes(event.nextOwnerId)
    && event.sequence === round.sequence + 1
    && event.changedAtHostMs >= round.lockedUntilHostMs
    && event.changedAtHostMs < round.closesAtHostMs
    && event.nextLockedUntilHostMs === event.changedAtHostMs + holdDurationMs;
}

export function applyOwnerChange(
  round: SharedRound,
  event: OwnerChangedEvent,
): SharedRound {
  return {
    ...round,
    currentOwnerId: event.nextOwnerId,
    sequence: event.sequence,
    lockedUntilHostMs: event.nextLockedUntilHostMs,
  };
}

export function transitionOwner(
  event: OwnerChangedEvent,
  round: SharedRound,
  holdDurationMs: number,
): SharedRound | null {
  return isValidOwnerChange(event, round, holdDurationMs)
    ? applyOwnerChange(round, event)
    : null;
}
