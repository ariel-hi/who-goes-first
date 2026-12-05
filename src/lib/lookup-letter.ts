// Alphabetical lookup pages (/games/letter/<letter>/). Kept free of JSON imports so browser tests can load it.
/** Lookup-page key for a game name: a-z, or 0-9 for names that start with anything else. */
export function lookupLetter(gameName: string): string {
  const first = gameName.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/^(the|a|an)\s+/i, '').match(/[a-z0-9]/i)?.[0]?.toLowerCase();
  return first && /[a-z]/.test(first) ? first : '0-9';
}

export const lookupLetters = [...'abcdefghijklmnopqrstuvwxyz', '0-9'] as const;
export const lookupLabel = (letter: string) => letter === '0-9' ? '0–9 and symbols' : letter.toUpperCase();
export const lookupPath = (letter: string) => `/games/letter/${letter}/`;
