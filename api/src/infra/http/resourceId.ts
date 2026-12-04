export const MAX_RESOURCE_ID = 2_147_483_647;

const DECIMAL_DIGITS = /^\d+$/;

export function isResourceId(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 1 &&
    value <= MAX_RESOURCE_ID
  );
}

export function parseResourceId(text: string | undefined): number | null {
  if (text === undefined || !DECIMAL_DIGITS.test(text)) return null;
  const id = Number(text);
  return isResourceId(id) ? id : null;
}
