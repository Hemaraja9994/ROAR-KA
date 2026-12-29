import { accuracyOf, medianRt, tapRealShare } from "./scoring";
import type { ScreeningSession } from "./types";
import { round } from "./utils";

function csvEscape(v: string | number | boolean): string {
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

const HEADERS = [
  "id",
  "protocolVersion",
  "createdAt",
  "completedAt",
  "uiLang",
  "testLang",
  "teacherName",
  "school",
  "district",
  "schoolType",
  "className",
  "childCode",
  "ageYears",
  "grade",
  "sex",
  "homeLanguage",
  "medium",
  "consent",
  "nItems",
  "accuracy",
  "theta",
  "se",
  "band",
  "notes",
  "status",
  "studyMode",
  "practiceFirst",
  "practiceCorrect",
  "practiceRounds",
  "medianRtMs",
  "shareTappedReal",
  "accuracyReal",
  "accuracyMadeUp",
  "invalidReason",
] as const;

/** SE has no value before the first answer (and is stored as null). */
function seText(se: number | null): string | number {
  return typeof se === "number" && Number.isFinite(se) ? round(se, 4) : "";
}

function row(s: ScreeningSession): string {
  const realItems = s.trials.filter((t) => t.real);
  const madeUpItems = s.trials.filter((t) => !t.real);
  const vals = [
    s.id,
    s.protocolVersion,
    s.createdAt,
    s.completedAt ?? "",
    s.uiLang,
    s.testLang,
    s.teacher.name,
    s.teacher.school,
    s.teacher.district,
    s.teacher.schoolType,
    s.teacher.className,
    s.child.code,
    s.child.ageYears,
    s.child.grade,
    s.child.sex,
    s.child.homeLanguage,
    s.child.medium,
    s.consent,
    s.trials.length,
    s.trials.length ? round(s.accuracy, 3) : "",
    s.trials.length ? round(s.theta, 3) : "",
    seText(s.se),
    s.band,
    s.notes,
    s.status,
    s.studyMode ?? false,
    s.practiceFirst ?? "",
    s.practiceCorrect,
    s.practiceRounds ?? "",
    s.trials.length ? Math.round(medianRt(s.trials)) : "",
    s.trials.length ? round(tapRealShare(s.trials), 3) : "",
    realItems.length ? round(accuracyOf(realItems), 3) : "",
    madeUpItems.length ? round(accuracyOf(madeUpItems), 3) : "",
    s.invalidReason ?? "",
  ];
  return vals.map(csvEscape).join(",");
}

export function sessionsToCsv(sessions: ScreeningSession[]): string {
  return [HEADERS.join(","), ...sessions.map(row)].join("\n");
}

export function downloadText(filename: string, text: string, mime = "text/csv") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function trialLogName(s: ScreeningSession): string {
  const code = s.child.code.replace(/[^\p{L}\p{M}\p{N}-]+/gu, "_");
  return `${code}-${s.testLang}-${(s.completedAt ?? s.createdAt).slice(0, 10)}-trials.csv`;
}

export function trialLog(s: ScreeningSession): string {
  // Repeated on every row, so rows from different children can never be mixed up.
  const who = [
    s.id,
    csvEscape(s.child.code),
    s.testLang,
    s.child.grade,
    s.completedAt ?? s.createdAt,
    s.protocolVersion,
  ];
  const h = "sessionId,childCode,testLang,grade,testedAt,protocolVersion,index,itemId,text,real,responseReal,correct,rtMs,thetaAfter,seAfter";
  const lines = s.trials.map((t) =>
    [
      ...who,
      t.index,
      t.itemId,
      csvEscape(t.text),
      t.real,
      t.responseReal,
      t.correct,
      t.rtMs,
      round(t.thetaAfter, 4),
      round(t.seAfter, 4),
    ].join(","),
  );
  return [h, ...lines].join("\n");
}
