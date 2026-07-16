/**
 * Sanitized educational example.
 *
 * Turns noisy orientation and acceleration samples into one deliberate gesture.
 * Configuration values are illustrative and not the production tuning.
 */

export type MotionSample = {
  orientationBetaRadians: number;
  verticalAcceleration: number;
};

export type MotionFilterConfig = {
  smoothingAlpha: number;
  confirmationSamples: number;
  raiseThreshold: number;
  uprightToleranceDegrees: number;
};

const DEFAULT_CONFIG: MotionFilterConfig = {
  smoothingAlpha: 0.25,
  confirmationSamples: 3,
  raiseThreshold: 3,
  uprightToleranceDegrees: 35,
};

export class MotionGestureFilter {
  private confirmationCount = 0;
  private readonly config: MotionFilterConfig;
  private latched = false;
  private smoothedAcceleration = 0;

  constructor(config = DEFAULT_CONFIG) {
    this.config = config;
  }

  push(sample: MotionSample): boolean {
    if (this.latched) return false;

    if (!this.isUpright(sample.orientationBetaRadians)) {
      this.resetSignal();
      return false;
    }

    const alpha = this.config.smoothingAlpha;
    this.smoothedAcceleration =
      alpha * sample.verticalAcceleration
      + (1 - alpha) * this.smoothedAcceleration;

    this.confirmationCount = this.smoothedAcceleration >= this.config.raiseThreshold
      ? this.confirmationCount + 1
      : 0;

    if (this.confirmationCount < this.config.confirmationSamples) return false;

    this.latched = true;
    return true;
  }

  resetForNextPrompt(): void {
    this.latched = false;
    this.resetSignal();
  }

  private isUpright(betaRadians: number): boolean {
    const absoluteDegrees = Math.abs(betaRadians * 180 / Math.PI);
    return Math.abs(90 - absoluteDegrees) <= this.config.uprightToleranceDegrees;
  }

  private resetSignal(): void {
    this.confirmationCount = 0;
    this.smoothedAcceleration = 0;
  }
}
