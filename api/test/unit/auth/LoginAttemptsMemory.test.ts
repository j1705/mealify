import Clock from "../../../src/application/clock/Clock";
import LoginAttemptsMemory from "../../../src/infra/auth/LoginAttemptsMemory";

const EMAIL = "ana@example.com";
const START = new Date("2026-01-10T12:00:00Z").getTime();

describe("LoginAttemptsMemory", () => {
  let time: number;
  let attempts: LoginAttemptsMemory;
  const clock: Clock = { now: () => new Date(time) };

  beforeEach(() => {
    time = START;
    attempts = new LoginAttemptsMemory(clock);
  });

  function useAllAttempts(email = EMAIL) {
    for (let attempt = 0; attempt < LoginAttemptsMemory.MAX_ATTEMPTS; attempt++) {
      expect(attempts.tryRegister(email)).toBe(true);
    }
  }

  test("Should allow 10 attempts every 15 minutes", () => {
    expect(LoginAttemptsMemory.MAX_ATTEMPTS).toBe(10);
    expect(LoginAttemptsMemory.WINDOW_MS).toBe(15 * 60 * 1000);
  });

  test("Should refuse an attempt over the limit", () => {
    useAllAttempts();

    expect(attempts.tryRegister(EMAIL)).toBe(false);
  });

  test("Should count each email on its own", () => {
    useAllAttempts();

    expect(attempts.tryRegister("bia@example.com")).toBe(true);
  });

  test("Should allow attempts again once the window ends, even if some were refused meanwhile", () => {
    useAllAttempts();
    time = START + LoginAttemptsMemory.WINDOW_MS - 1;
    expect(attempts.tryRegister(EMAIL)).toBe(false);

    time = START + LoginAttemptsMemory.WINDOW_MS;

    useAllAttempts();
    expect(attempts.tryRegister(EMAIL)).toBe(false);
  });

  test("Should forget the attempts of a cleared email", () => {
    useAllAttempts();

    attempts.clear(EMAIL);

    expect(attempts.tryRegister(EMAIL)).toBe(true);
  });

  test("Should discard ended windows and keep the current ones", () => {
    attempts.tryRegister("old@example.com");
    time = START + LoginAttemptsMemory.WINDOW_MS / 2;
    attempts.tryRegister("recent@example.com");
    time = START + LoginAttemptsMemory.WINDOW_MS;

    attempts.tryRegister(EMAIL);

    expect(attempts.trackedEmails()).toEqual(["recent@example.com", EMAIL]);
  });
});
