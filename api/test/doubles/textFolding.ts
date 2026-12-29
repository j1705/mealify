export function foldCaseAndAccents(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function matchesEveryWord(name: string, search: string | undefined): boolean {
  const foldedName = foldCaseAndAccents(name);
  return foldCaseAndAccents(search ?? "")
    .split(/\s+/)
    .every((word) => foldedName.includes(word));
}

export function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
