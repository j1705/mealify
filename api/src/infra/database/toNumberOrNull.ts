export default function toNumberOrNull(value: string | null): number | null {
  return value === null ? null : Number(value);
}
