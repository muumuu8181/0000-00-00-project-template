export type TimerState = 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK';

export class PomodoroTimer {
  private timeLeft: number;
  private duration: number;
  private state: TimerState;
  private isRunning: boolean;
  private timerId: ReturnType<typeof setInterval> | null = null;

  public onTick: ((timeLeft: number) => void) | null = null;
  public onComplete: (() => void) | null = null;

  constructor(defaultFocusMinutes: number = 25) {
    this.duration = defaultFocusMinutes * 60 * 1000;
    this.timeLeft = this.duration;
    this.state = 'FOCUS';
    this.isRunning = false;
  }

  public start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.timerId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  public pause() {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public reset() {
    this.pause();
    this.timeLeft = this.duration;
    if (this.onTick) this.onTick(this.timeLeft);
  }

  public setDuration(minutes: number) {
    this.duration = minutes * 60 * 1000;
    this.timeLeft = this.duration;
  }

  public setState(state: TimerState) {
    this.state = state;
  }

  public getState(): TimerState {
    return this.state;
  }

  public getTimeLeft(): number {
    return this.timeLeft;
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }

  private tick() {
    this.timeLeft -= 1000;

    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.pause();
      if (this.onComplete) this.onComplete();
    }

    if (this.onTick) this.onTick(this.timeLeft);
  }
}
