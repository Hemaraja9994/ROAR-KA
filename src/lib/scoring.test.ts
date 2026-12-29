import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getBank } from "./items.ts";
import { PROVISIONAL_CUTOFFS, cutoffsFor, flagFor, isLowAccuracy, medianRt } from "./scoring.ts";
import { isStudyCode } from "./study-code.ts";
import type { Lang, Trial } from "./types.ts";

function trials(n: number, tap: (i: number, real: boolean) => boolean, rtMs = 1500): Trial[] {
  return Array.from({ length: n }, (_, i) => {
    const real = i % 2 === 0;
    const responseReal = tap(i, real);
    return {
      itemId: `t${i}`,
      text: "x",
      real,
      responseReal,
      correct: responseReal === real,
      rtMs,
      thetaAfter: 0,
      seAfter: 1,
      index: i + 1,
    };
  });
}

describe("flagFor", () => {
  it("marks one button throughout as invalid, not refer", () => {
    for (const always of [true, false]) {
      const f = flagFor(-3, trials(24, () => always), "kn", "3");
      assert.deepEqual(f, { band: "invalid", invalidReason: "one-sided" });
    }
  });

  it("marks fast guessing as invalid", () => {
    const guess = trials(24, (i) => i % 4 < 2, 300);
    assert.deepEqual(flagFor(-2, guess, "en", "4"), { band: "invalid", invalidReason: "too-fast" });
  });

  it("keeps a fast but accurate reader valid", () => {
    assert.equal(flagFor(1, trials(24, (_, real) => real, 400), "en", "5").band, "typical");
  });

  it("keeps a correct reader valid when nearly all words shown were one type", () => {
    const t = trials(24, (_, real) => real).filter((x, i) => !x.real || i === 0);
    assert.equal(flagFor(1, t, "kn", "3").band, "typical");
  });

  it("keeps a slow child with many errors as refer, with a caution", () => {
    const t = trials(24, (i) => i % 4 < 2, 2500);
    assert.equal(flagFor(-2, t, "kn", "3").band, "refer");
    assert.equal(isLowAccuracy(t), true);
  });

  it("gives no flag for very short tests", () => {
    assert.equal(flagFor(-3, trials(7, () => true, 100), "kn", "3").band, "inconclusive");
  });

  it("uses the provisional cut-offs until calibrated values are entered", () => {
    assert.deepEqual(cutoffsFor("kn", "3"), PROVISIONAL_CUTOFFS);
    const good = trials(24, (_, real) => real);
    assert.equal(flagFor(-0.81, good, "kn", "3").band, "refer");
    assert.equal(flagFor(-0.8, good, "kn", "3").band, "watch");
    assert.equal(flagFor(0.2, good, "kn", "3").band, "typical");
  });
});

it("medianRt handles even and odd counts", () => {
  const [a, b, c] = trials(3, () => true);
  assert.equal(medianRt([{ ...a, rtMs: 100 }, { ...b, rtMs: 900 }, { ...c, rtMs: 300 }]), 300);
  assert.equal(medianRt([{ ...a, rtMs: 100 }, { ...b, rtMs: 300 }]), 200);
});

it("study codes are accepted and names are not", () => {
  for (const ok of ["S01-3A-012", "s01-3a-012", "KA-014", "101"]) assert.equal(isStudyCode(ok), true, ok);
  for (const bad of ["Ravi", "RAVI07", "Ravi Kumar", "ರವಿ", "A1", "", "-12-"]) assert.equal(isStudyCode(bad), false, bad);
});

describe("item banks", () => {
  it("do not contain the withdrawn made-up words", () => {
    const words = getBank("en").map((i) => i.text);
    for (const w of ["tadger", "norg", "lat", "gip"]) assert.equal(words.includes(w), false, w);
  });

  it("have 36 real and 30 made-up test words, with unique ids and words", () => {
    for (const lang of ["en", "kn", "hi", "te", "ta", "ml"] as Lang[]) {
      const bank = getBank(lang);
      const test = bank.filter((i) => !i.practice);
      assert.equal(test.filter((i) => i.real).length, 36, lang);
      assert.equal(test.filter((i) => !i.real).length, 30, lang);
      assert.equal(new Set(bank.map((i) => i.id)).size, bank.length, lang);
      assert.equal(new Set(bank.map((i) => i.text)).size, bank.length, lang);
    }
  });
});
