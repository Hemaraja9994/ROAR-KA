import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Printer, Download, Plus, BookOpenCheck, MessageCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea, Label } from "@/components/ui/input";
import { PageHero } from "@/components/ribbons";
import { INTERPRET_FLAGS, bandClass, bandTitleKey, bandBodyKey } from "@/lib/bands";
import { downloadText, trialLog, trialLogName } from "@/lib/export";
import { gradeLabel, t } from "@/lib/i18n";
import { isLowAccuracy, meanRt } from "@/lib/scoring";
import { useApp } from "@/lib/store";
import { cn, round } from "@/lib/utils";

export const Route = createFileRoute("/results/$id")({ component: ResultsPage });

function ResultsPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const session = useApp((s) => s.sessions.find((x) => x.id === id));
  const upsert = useApp((s) => s.upsertSession);
  const uiLang = useApp((s) => s.uiLang);

  if (!session) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-ink-soft">{t(uiLang, "records.empty")}</p>
        <Button className="mt-4" asChild>
          <Link to="/records">{t(uiLang, "nav.records")}</Link>
        </Button>
      </main>
    );
  }

  const band = session.band;
  const rt = meanRt(session.trials);
  const hidden = session.studyMode === true;
  const guide = INTERPRET_FLAGS.find((f) => f.band === band);

  return (
    <div>
      <PageHero
        kicker={`${t(uiLang, "app.name")} · ${session.protocolVersion}`}
        title={t(uiLang, "results.title")}
        lead={`${session.child.code} · ${t(uiLang, "screen.grade")} ${gradeLabel(uiLang, session.child.grade)} · ${t(uiLang, `lang.${session.testLang}`)}`}
      />
      <main className="enter mx-auto max-w-3xl px-4 py-8">
        {hidden ? (
          <Card className="p-5">
            <h2 className="font-display text-2xl font-medium">{t(uiLang, "results.hiddenT")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(uiLang, "results.hiddenB")}</p>
          </Card>
        ) : (
          <>
        <div className={cn("rounded-xl px-5 py-5 shadow-[var(--shadow-border)]", bandClass(band))}>
          <p className="text-xs font-medium uppercase tracking-widest opacity-80">
            {t(uiLang, "results.band")}
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium">{t(uiLang, bandTitleKey(band))}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed">{t(uiLang, bandBodyKey(band))}</p>
        </div>

        {band === "refer" && isLowAccuracy(session.trials) ? (
          <Card className="mt-4 p-5">
            <p className="text-sm leading-relaxed text-ink-soft">{t(uiLang, "results.lowAcc")}</p>
          </Card>
        ) : null}

        {guide ? (
          <Card className="mt-5 space-y-4 p-5">
            <h3 className="font-display text-xl font-medium">{t(uiLang, "results.means")}</h3>
            <GuideRow icon={BookOpenCheck} label={t(uiLang, "results.thisWeek")} text={t(uiLang, guide.doKey)} />
            <GuideRow icon={MessageCircle} label={t(uiLang, "results.sayChild")} text={t(uiLang, guide.childKey)} />
            <GuideRow icon={MessageCircle} label={t(uiLang, "results.sayParent")} text={t(uiLang, guide.parentKey)} />
            <GuideRow icon={ShieldAlert} label={t(uiLang, "results.dontSay")} text={t(uiLang, guide.dontKey)} />
            <Button variant="secondary" asChild>
              <Link to="/interpret">{t(uiLang, "results.guide")}</Link>
            </Button>
          </Card>
        ) : (
          <Card className="mt-5 p-5">
            <p className="text-sm leading-relaxed text-ink-soft">{t(uiLang, band === "invalid" ? "interpret.invDo" : "interpret.incDo")}</p>
            <Button className="mt-4" variant="secondary" asChild>
              <Link to="/interpret">{t(uiLang, "results.guide")}</Link>
            </Button>
          </Card>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={t(uiLang, "results.ability")} value={round(session.theta, 2).toFixed(2)} />
          <Stat
            label={t(uiLang, "results.se")}
            value={Number.isFinite(session.se) ? round(session.se, 2).toFixed(2) : "—"}
          />
          <Stat
            label={t(uiLang, "results.accuracy")}
            value={`${Math.round(session.accuracy * 100)}%`}
          />
          <Stat label={t(uiLang, "results.items")} value={String(session.trials.length)} />
        </div>
        <p className="mt-3 text-xs text-dust">
          {t(uiLang, "results.time")}: {Math.round(rt)} {t(uiLang, "common.ms")}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-dust">{t(uiLang, "results.thetaNote")}</p>
          </>
        )}

        <Card className="mt-6">
          <Label htmlFor="notes">{t(uiLang, "results.notes")}</Label>
          <Textarea
            id="notes"
            value={session.notes}
            placeholder={t(uiLang, "results.notesPh")}
            onChange={(e) => upsert({ ...session, notes: e.target.value })}
          />
        </Card>

        <div className="no-print mt-6 flex flex-wrap gap-3">
          {hidden ? null : (
            <Button onClick={() => window.print()}>
              <Printer className="size-4" />
              {t(uiLang, "results.print")}
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => downloadText(trialLogName(session), trialLog(session))}
          >
            <Download className="size-4" />
            {t(uiLang, "results.export")}
          </Button>
          <Button variant="outline" asChild>
            <Link to="/screen">
              <Plus className="size-4" />
              {t(uiLang, "results.again")}
            </Link>
          </Button>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-dust">{t(uiLang, "results.disclaimer")}</p>
        <p className="mt-3 text-xs text-dust">
          {session.teacher.name} · {session.teacher.school} ·{" "}
          {new Date(session.completedAt ?? session.createdAt).toLocaleString()}
        </p>
        <button
          type="button"
          className="no-print mt-6 text-sm text-dust underline"
          onClick={() => navigate({ to: "/records" })}
        >
          {t(uiLang, "nav.records")}
        </button>
      </main>
    </div>
  );
}

function GuideRow({
  icon: Icon,
  label,
  text,
}: {
  icon: typeof BookOpenCheck;
  label: string;
  text: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-dust">
        <Icon className="size-3.5 text-coral" strokeWidth={2} />
        {label}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{text}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-3 shadow-[var(--shadow-border)]">
      <p className="text-xs text-dust">{label}</p>
      <p className="mt-1 font-display text-2xl font-medium tabular-nums">{value}</p>
    </div>
  );
}
