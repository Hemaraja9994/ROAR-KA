import type { Grade, InvalidReason, Lang, RiskBand, Trial } from "./types";

export interface Cutoffs {
  /** Ability (theta) below this value: Refer. */
  refer: number;
  /** Ability from `refer` up to this value: Watch. At or above it: Typical. */
  watch: number;
}

/**
 * Provisional cut-offs, set by judgement. NOT norms, and not official ROAR-CAT
 * values. They apply wherever CUTOFFS below has no entry.
 */
export const PROVISIONAL_CUTOFFS: Cutoffs = { refer: -0.8, watch: 0.2 };

/**
 * Cut-offs for each language and class, to be filled in from the Phase 2
 * calibration data. Example: `kn: { "3": { refer: -1.1, watch: -0.4 } }`.
 * Do not enter guessed values: an empty table means "not yet calibrated".
 */
export const CUTOFFS: Partial<Record<Lang, Partial<Record<Grade, Cutoffs>>>> = {};

export function cutoffsFor(lang: Lang, grade: Grade): Cutoffs {
  return CUTOFFS[lang]?.[grade] ?? PROVISIONAL_CUTOFFS;
}

/** Fewer items than this gives no flag at all. */
export const MIN_SCORABLE_ITEMS = 8;

/**
 * Invalid-test rules. Provisional: to be confirmed for Kannada and English from
 * the Phase 2 data.
 *
 * Fast guessing uses the published ROAR-Word rule: median response time under
 * 450 ms together with accuracy under 65%
 * (https://roar.stanford.edu/technical/reliability-swr.html).
 *
 * One-sided responding: at least 90% of taps on one button, with at most half of
 * the opposite word type answered correctly. The second condition protects a good
 * reader who happened to be shown mostly one word type.
 */
export const FAST_MEDIAN_RT_MS = 450;
export const LOW_ACCURACY = 0.65;
export const ONE_SIDED_SHARE = 0.9;
export const ONE_SIDED_OTHER_ACC = 0.5;

export function invalidReasonOf(trials: Trial[]): InvalidReason | null {
  if (trials.length === 0) return null;
  const share = tapRealShare(trials);
  if (Math.max(share, 1 - share) >= ONE_SIDED_SHARE) {
    const favoursReal = share >= 0.5;
    const other = trials.filter((t) => t.real !== favoursReal);
    if (other.length > 0 && accuracyOf(other) <= ONE_SIDED_OTHER_ACC) return "one-sided";
  }
  if (medianRt(trials) < FAST_MEDIAN_RT_MS && isLowAccuracy(trials)) return "too-fast";
  return null;
}

/**
 * Accuracy close to guessing. A child tapping at random at a normal pace and a
 * child with severe reading difficulty look the same here, so this only adds a
 * caution to the result. It never changes the flag.
 */
export function isLowAccuracy(trials: Trial[]): boolean {
  return trials.length > 0 && accuracyOf(trials) < LOW_ACCURACY;
}

export function flagFor(
  theta: number,
  trials: Trial[],
  lang: Lang,
  grade: Grade,
): { band: RiskBand; invalidReason?: InvalidReason } {
  if (trials.length < MIN_SCORABLE_ITEMS) return { band: "inconclusive" };
  const invalidReason = invalidReasonOf(trials);
  if (invalidReason) return { band: "invalid", invalidReason };
  const cut = cutoffsFor(lang, grade);
  if (theta < cut.refer) return { band: "refer" };
  if (theta < cut.watch) return { band: "watch" };
  return { band: "typical" };
}

export function accuracyOf(trials: Trial[]): number {
  if (trials.length === 0) return 0;
  return trials.filter((t) => t.correct).length / trials.length;
}

/** Share of taps on "Real word", 0 to 1. About half is expected. */
export function tapRealShare(trials: Trial[]): number {
  if (trials.length === 0) return 0;
  return trials.filter((t) => t.responseReal).length / trials.length;
}

export function meanRt(trials: Trial[]): number {
  if (trials.length === 0) return 0;
  return trials.reduce((s, t) => s + t.rtMs, 0) / trials.length;
}

export function medianRt(trials: Trial[]): number {
  if (trials.length === 0) return 0;
  const rts = trials.map((t) => t.rtMs).sort((a, b) => a - b);
  const mid = Math.floor(rts.length / 2);
  return rts.length % 2 ? rts[mid] : (rts[mid - 1] + rts[mid]) / 2;
}
