export default interface LoginAttempts {
  tryRegister(email: string): boolean;
  clear(email: string): void;
}
