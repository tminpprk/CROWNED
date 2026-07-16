/**
 * Sanitized educational example.
 *
 * Demonstrates practical clock-offset estimation, submission validation,
 * deterministic ranking, and ties. Names and values are not production code.
 */

export type Participant = {
  id: string;
  displayName: string;
};

export type ClockSample = {
  roundTripMs: number;
  hostOffsetMs: number;
};

export type ScoreSubmission = {
  participantId: string;
  roundId: string;
  score: number;
  submittedAtHostMs: number;
};

export type RankedScore = {
  participantId: string;
  displayName: string;
  score: number;
  isLowest: boolean;
};

export function createClockSample(
  clientSentAtMs: number,
  clientReceivedAtMs: number,
  hostReceivedAtMs: number,
): ClockSample {
  const roundTripMs = Math.max(0, clientReceivedAtMs - clientSentAtMs);
  const estimatedHostTimeAtResponse = clientSentAtMs + roundTripMs / 2;

  return {
    roundTripMs,
    hostOffsetMs: hostReceivedAtMs - estimatedHostTimeAtResponse,
  };
}

export function estimateHostOffset(samples: readonly ClockSample[]): number {
  if (samples.length === 0) return 0;

  return [...samples]
    .sort((left, right) => left.roundTripMs - right.roundTripMs)[0]
    .hostOffsetMs;
}

export function isValidSubmission(
  submission: ScoreSubmission,
  expectedRoundId: string,
  participants: readonly Participant[],
  collectionOpensAtHostMs: number,
  collectionClosesAtHostMs: number,
): boolean {
  return submission.roundId === expectedRoundId
    && participants.some((participant) => participant.id === submission.participantId)
    && Number.isInteger(submission.score)
    && submission.score >= 0
    && submission.submittedAtHostMs >= collectionOpensAtHostMs
    && submission.submittedAtHostMs <= collectionClosesAtHostMs;
}

export function rankScores(
  participants: readonly Participant[],
  submissions: ReadonlyMap<string, ScoreSubmission>,
): RankedScore[] {
  const rows = participants
    .map((participant) => ({
      participantId: participant.id,
      displayName: participant.displayName,
      score: submissions.get(participant.id)?.score ?? 0,
    }))
    .sort((left, right) =>
      right.score - left.score || left.displayName.localeCompare(right.displayName));

  const lowestScore = Math.min(...rows.map((row) => row.score));
  return rows.map((row) => ({ ...row, isLowest: row.score === lowestScore }));
}
