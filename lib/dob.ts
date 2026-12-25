/** Accounts store birth month + year only; the day is always the 1st. */

export const BIRTH_MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

const CURRENT_YEAR = new Date().getFullYear();
export const BIRTH_YEARS = Array.from({ length: 100 }, (_, i) => String(CURRENT_YEAR - i));

/** The 1st of the birth month + 18 years must fall on or before today.
 *  (e.g. born July 2002 → eligible from 2002-07-01 + 18y = 2020-07-01.) */
export function isAdult(year: string, month: string): boolean {
  if (!year || !month) return false;
  const eligible = new Date(Number(year) + 18, Number(month) - 1, 1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return eligible <= today;
}

/** Validate a `YYYY-MM-01` date of birth and enforce the 18-or-older gate.
 *  Returns an error string, or null when valid. */
export function validateAdultDob(
  dob: string,
  underage = "You must be 18 or older to create an account.",
): string | null {
  const m = /^(\d{4})-(\d{2})-01$/.exec(dob);
  if (!m) return "Please select your birth month and year.";
  if (!BIRTH_MONTHS.includes(m[2])) return "Please select a valid birth month.";
  if (!isAdult(m[1], m[2])) return underage;
  return null;
}
