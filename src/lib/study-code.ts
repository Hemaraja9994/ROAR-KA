/**
 * Study codes only, never names. A code has 3 to 16 capital letters, digits or
 * hyphens, at least two digits, and never more than three letters in a row, so
 * "S01-3A-012" passes while "RAVI" and "RAVI07" do not.
 */
export function normalizeStudyCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isStudyCode(raw: string): boolean {
  const code = normalizeStudyCode(raw);
  return (
    /^[A-Z0-9](?:[A-Z0-9-]{1,14})[A-Z0-9]$/.test(code) &&
    (code.match(/\d/g)?.length ?? 0) >= 2 &&
    !/[A-Z]{4}/.test(code)
  );
}
