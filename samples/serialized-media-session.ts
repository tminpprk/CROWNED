/**
 * Sanitized educational example.
 *
 * Coordinates playback and recording transitions so stale asynchronous work
 * cannot stop or overwrite a newer interaction.
 */

export type MediaOperations = {
  enterPlaybackMode(): Promise<void>;
  enterRecordingMode(): Promise<void>;
};

type ActiveCapture = {
  generation: number;
  interactionId: string;
  stop(): Promise<void> | void;
};

export class SerializedMediaSession {
  private activeCapture: ActiveCapture | null = null;
  private disposed = false;
  private generation = 0;
  private interactionId: string | null = null;
  private readonly operations: MediaOperations;
  private queue: Promise<void> = Promise.resolve();

  constructor(operations: MediaOperations) {
    this.operations = operations;
  }

  begin(interactionId: string): number | null {
    if (this.disposed) return null;

    this.generation += 1;
    this.interactionId = interactionId;
    return this.generation;
  }

  preparePlayback(interactionId: string): Promise<boolean> {
    const generation = this.currentGeneration(interactionId);
    if (generation === null) return Promise.resolve(false);

    return this.enqueue(async () => {
      if (!this.isCurrent(interactionId, generation)) return false;
      await this.operations.enterPlaybackMode();
      return this.isCurrent(interactionId, generation);
    });
  }

  startCapture(
    interactionId: string,
    start: () => Promise<void>,
    stop: () => Promise<void> | void,
  ): Promise<boolean> {
    const generation = this.currentGeneration(interactionId);
    if (generation === null) return Promise.resolve(false);

    return this.enqueue(async () => {
      if (!this.isCurrent(interactionId, generation) || this.activeCapture) {
        return false;
      }

      await this.operations.enterRecordingMode();
      if (!this.isCurrent(interactionId, generation)) {
        await this.operations.enterPlaybackMode();
        return false;
      }

      await start();
      if (!this.isCurrent(interactionId, generation)) {
        await stop();
        await this.operations.enterPlaybackMode();
        return false;
      }

      this.activeCapture = { generation, interactionId, stop };
      return true;
    });
  }

  stopCapture(interactionId: string): Promise<boolean> {
    return this.enqueue(async () => {
      const active = this.activeCapture;
      if (!active || active.interactionId !== interactionId) return false;

      this.activeCapture = null;
      await active.stop();
      await this.operations.enterPlaybackMode();
      return true;
    });
  }

  dispose(): Promise<void> {
    if (this.disposed) return this.queue;

    this.disposed = true;
    this.generation += 1;

    return this.enqueue(async () => {
      const active = this.activeCapture;
      this.activeCapture = null;
      if (active) await active.stop();
      await this.operations.enterPlaybackMode();
    });
  }

  private currentGeneration(interactionId: string): number | null {
    return !this.disposed && this.interactionId === interactionId
      ? this.generation
      : null;
  }

  private isCurrent(interactionId: string, generation: number): boolean {
    return !this.disposed
      && this.interactionId === interactionId
      && this.generation === generation;
  }

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.queue.catch(() => undefined).then(operation);
    this.queue = result.then(() => undefined, () => undefined);
    return result;
  }
}
