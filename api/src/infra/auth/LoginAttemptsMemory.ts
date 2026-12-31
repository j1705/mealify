import LoginAttempts from "../../application/auth/LoginAttempts";
import Clock from "../../application/clock/Clock";

const MS_PER_MINUTE = 60 * 1000;

type AttemptWindow = { count: number; endsAt: number };

export default class LoginAttemptsMemory implements LoginAttempts {
  static readonly MAX_ATTEMPTS = 10;
  static readonly WINDOW_MS = 15 * MS_PER_MINUTE;

  private readonly windowsFromOldestToNewest = new Map<string, AttemptWindow>();

  constructor(private readonly clock: Clock) {}

  tryRegister(email: string): boolean {
    const now = this.clock.now().getTime();
    this.discardWindowsEndedAt(now);
    const window = this.windowsFromOldestToNewest.get(email) ?? this.openWindow(email, now);
    if (window.count >= LoginAttemptsMemory.MAX_ATTEMPTS) return false;
    window.count++;
    return true;
  }

  clear(email: string): void {
    this.windowsFromOldestToNewest.delete(email);
  }

  trackedEmails(): string[] {
    return [...this.windowsFromOldestToNewest.keys()];
  }

  private openWindow(email: string, now: number): AttemptWindow {
    const window = { count: 0, endsAt: now + LoginAttemptsMemory.WINDOW_MS };
    this.windowsFromOldestToNewest.set(email, window);
    return window;
  }

  private discardWindowsEndedAt(now: number): void {
    for (const [email, { endsAt }] of this.windowsFromOldestToNewest) {
      if (endsAt > now) return;
      this.windowsFromOldestToNewest.delete(email);
    }
  }
}
