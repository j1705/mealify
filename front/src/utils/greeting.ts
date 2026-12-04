const AFTERNOON_STARTS_AT = 12;
const EVENING_STARTS_AT = 18;
const WHITESPACE_RUN = /\s+/;

export function firstName(fullName: string): string {
  const [first = ""] = fullName.trim().split(WHITESPACE_RUN);
  return first;
}

function salutation(hour: number): string {
  if (hour < AFTERNOON_STARTS_AT) return "Bom dia";
  if (hour < EVENING_STARTS_AT) return "Boa tarde";
  return "Boa noite";
}

export function greeting(hour: number, name: string): string {
  return `${salutation(hour)}, ${name}!`;
}
