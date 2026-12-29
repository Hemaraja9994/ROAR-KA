# ROAR-KA release record

Any change to words, scoring or flags gets a new protocol version. The version is stored with every screening and appears in both exported files.

## ROAR-KA-pilot-2026.2 (29 December 2026)

Corrections from the technical review in Annexure 3 of the validation study protocol. **Item difficulties and cut-off values are unchanged and remain provisional.**

| No. | Finding | What changed |
| --- | --- | --- |
| 1 | Item difficulty set by judgement | No change yet. Needs Phase 2 data. |
| 2 | One set of cut-offs for all classes | `CUTOFFS` in `src/lib/scoring.ts` now accepts values for each language and class. It is empty, so the provisional values still apply. |
| 3 | Early stopping rule never operated | Rule removed. Every test has 24 words, as before in practice. The guide now states the real precision (SE about 0.70 at best). Final length needs Phase 2 data. |
| 4 | Random or one-button tapping shown as Refer | New Invalid result: at least 90% of taps on one button with at most half of the other word type correct; or median response time under 450 ms with accuracy under 65% (the published ROAR-Word rule). Refer results with accuracy under 65% carry a caution to check understanding and repeat. |
| 5 | Test began even if practice was failed | All four practice words must be right in one round, with at most three rounds. First score, last score and number of rounds are exported. |
| 6 | Flag shown immediately | Study mode hides the flag and scores on the device. They appear only in the exported file. |
| 7 | Child field accepted names | Only study codes are accepted, for example `S01-3A-012`. |
| 8 | Consent wording allowed school consent alone | Now requires written consent of the parent or guardian. |
| 9 | Item-level export had no identifiers | Session id, study code, language, class, date and version are on every row. |
| 10 | Item lists are public | No change yet. The final calibrated bank must not be committed to a public repository. |
| 11 | Unsuitable English made-up words | "tadger", "lat", "gip" and "norg" replaced by "besker", "wib", "jep" and "zorm", with new item ids. "norg" was found during this work: it is a recorded variant of a vulgar Australian slang word. Expert review of all items is still needed. |
| 12 | Real words set easier than made-up words | Difficulties unchanged. Share of Real taps and accuracy for each word type are now exported, so response bias can be examined. |

Also corrected: restarting a stopped test no longer mixes the old answers with the new ones; demo records are no longer marked as having consent.

The new Kannada, Hindi, Telugu, Tamil and Malayalam interface sentences are drafts and need review by native speakers.

## ROAR-KA-pilot-2026.1 (November 2026)

First deployed version.
