"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon, CheckCircleIcon, AlertTriangleIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Assessment } from "@/types/assessment";

interface AssessmentResultPayload {
  assessmentId: string;
  assessmentTitle: string;
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  timeTakenMinutes: number;
  completedAt: string;
}

interface AssessmentModalProps {
  assessment: Assessment;
  onFinish: (result?: AssessmentResultPayload) => void;
}

type Phase = "instructions" | "quiz" | "result";

export default function AssessmentModal({ assessment, onFinish }: AssessmentModalProps) {
  const [phase, setPhase] = useState<Phase>("instructions");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(assessment.duration * 60);
  const [startedAt] = useState(Date.now());

  // Timer
  useEffect(() => {
    if (phase !== "quiz") return;
    if (timeLeft <= 0) { setPhase("result"); return; }
    const t = setTimeout(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerColor = timeLeft < 120 ? "text-destructive" : "text-foreground";

  const question = assessment.questions[current];
  const attempted = Object.keys(answers).length;
  const unattempted = assessment.totalQuestions - attempted;

  const calculateResult = useCallback(() => {
    let correct = 0;
    let totalMarks = 0;
    let earnedMarks = 0;
    assessment.questions.forEach((q) => {
      totalMarks += q.marks;
      if (answers[q.id] === q.correctOption) {
        correct++;
        earnedMarks += q.marks;
      }
    });
    const pct = Math.round((earnedMarks / totalMarks) * 100);
    return { correct, totalMarks, earnedMarks, percentage: pct, passed: pct >= assessment.passingScore };
  }, [answers, assessment]);

  if (phase === "instructions") {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="max-w-2xl mx-auto relative overflow-hidden rounded-3xl border border-primary/30 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-primary/10 space-y-6">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/15 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3 border-b border-border/60 pb-4">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <CheckCircleIcon className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-foreground">Assessment Instructions</h2>
              <p className="text-xs text-muted-foreground">{assessment.companyName} · {assessment.internshipTitle}</p>
            </div>
          </div>

          <div className="relative z-10 space-y-4">
            <div>
              <h3 className="text-xl font-black text-foreground">{assessment.title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">{assessment.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Questions",     value: assessment.totalQuestions },
                { label: "Duration",      value: `${assessment.duration} mins` },
                { label: "Passing Score", value: `${assessment.passingScore}%` },
                { label: "Format",        value: "Proctored" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-border/60 bg-muted/25 p-3.5 text-center">
                  <p className="text-lg font-black text-foreground">{s.value}</p>
                  <p className="text-[11px] font-medium text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangleIcon className="size-4 shrink-0" />
                <p className="text-xs font-bold uppercase tracking-wider">Before You Begin</p>
              </div>
              <ul className="space-y-1 text-xs text-amber-200/80 pl-6 list-disc">
                <li>Timer starts immediately when you click Start Assessment.</li>
                <li>You can freely jump between questions using the navigator.</li>
                <li>Each question displays its difficulty and point weight.</li>
                <li>Unanswered questions are marked as 0 points on submission.</li>
              </ul>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => onFinish()} className="flex-1 rounded-xl h-11 font-semibold">
                Cancel
              </Button>
              <Button
                onClick={() => setPhase("quiz")}
                className="flex-1 rounded-xl h-11 font-bold bg-gradient-to-r from-primary to-orange-500 text-white shadow-[0_0_20px_var(--theme-glow)] hover:scale-[1.01] transition-all"
              >
                Start Assessment →
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    const res = calculateResult();
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircleIcon className={`size-5 ${res.passed ? "text-green-500" : "text-destructive"}`} />
              Assessment Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="text-center">
              <p className="text-5xl font-bold text-foreground">{res.percentage}%</p>
              <Badge variant={res.passed ? "default" : "destructive"} className="mt-2 text-sm">
                {res.passed ? "Passed ✓" : "Failed ✗"}
              </Badge>
            </div>
            <Progress value={res.percentage} className="h-3" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Score",       value: `${res.earnedMarks}/${res.totalMarks}` },
                { label: "Correct",     value: res.correct },
                { label: "Attempted",   value: attempted },
                { label: "Time Taken",  value: `${Math.round((Date.now() - startedAt) / 60000)}m` },
              ].map((s) => (
                <div key={s.label} className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-lg font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
            {/* Per-question review */}
            <div className="space-y-2">
              <p className="text-sm font-semibold">Answer Review</p>
              {assessment.questions.map((q, i) => {
                const selected = answers[q.id];
                const correct = selected === q.correctOption;
                return (
                  <div key={q.id} className={`rounded-lg border p-3 text-sm ${correct ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20" : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20"}`}>
                    <p className="font-medium text-foreground">Q{i + 1}. {q.questionText}</p>
                    <div className="mt-1.5 space-y-0.5 text-xs">
                      {selected !== undefined ? (
                        <p className={correct ? "text-green-600" : "text-red-600"}>
                          Your answer: {q.options[selected]} {correct ? "✓" : "✗"}
                        </p>
                      ) : (
                        <p className="text-muted-foreground">Not attempted</p>
                      )}
                      {!correct && (
                        <p className="text-green-600 dark:text-green-400">
                          Correct: {q.options[q.correctOption]}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <Button
              onClick={() =>
                onFinish({
                  assessmentId: assessment.id,
                  assessmentTitle: assessment.title,
                  score: res.earnedMarks,
                  totalMarks: res.totalMarks,
                  percentage: res.percentage,
                  passed: res.passed,
                  timeTakenMinutes: Math.max(1, Math.round((Date.now() - startedAt) / 60000)),
                  completedAt: new Date().toISOString(),
                })
              }
              className="w-full"
            >
              Back to Assessments
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Quiz phase
  return (
    <div className="space-y-5 max-w-3xl mx-auto animate-in fade-in duration-300">
      {/* Stylish Header bar */}
      <div className="relative overflow-hidden flex items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-card/90 to-card/90 dark:to-[#0e1322]/90 backdrop-blur-xl p-4 shadow-lg">
        <div className="min-w-0 space-y-0.5">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary">
            Live Proctored Assessment
          </span>
          <p className="truncate text-base font-extrabold text-foreground">{assessment.title}</p>
          <p className="text-xs text-muted-foreground">
            Question <strong className="text-foreground">{current + 1}</strong> of {assessment.totalQuestions}
          </p>
        </div>

        <div
          className={`flex items-center gap-2 shrink-0 rounded-xl border px-3.5 py-2 font-mono text-base font-black shadow-inner ${
            timeLeft < 120
              ? "border-rose-500/40 bg-rose-500/15 text-rose-400 animate-pulse"
              : "border-primary/30 bg-primary/10 text-primary"
          }`}
        >
          <ClockIcon className="size-4" />
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
      </div>

      {/* Progress */}
      <div className="rounded-xl border border-border/60 bg-card/60 px-4 py-2.5 flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-400 transition-all duration-300"
            style={{ width: `${(attempted / assessment.totalQuestions) * 100}%` }}
          />
        </div>
        <span className="text-xs font-mono font-semibold text-muted-foreground shrink-0">
          {attempted}/{assessment.totalQuestions} answered
        </span>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-xl p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-4">
          <h3 className="text-base sm:text-lg font-bold leading-relaxed text-foreground">
            <span className="text-primary mr-2 font-mono">Q{current + 1}.</span>
            {question.questionText}
          </h3>
          <div className="flex shrink-0 gap-1.5">
            <span className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
              {question.difficulty}
            </span>
            <span className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
              {question.marks} pts
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {question.options.map((opt, idx) => {
            const selected = answers[question.id] === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: idx }))}
                className={`group w-full flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm transition-all cursor-pointer ${
                  selected
                    ? "border-primary bg-primary/15 text-foreground font-semibold shadow-[0_0_20px_rgba(249,115,22,0.18)]"
                    : "border-border/70 bg-muted/15 text-foreground/90 hover:border-primary/40 hover:bg-muted/35"
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                    selected
                      ? "bg-primary text-white shadow-sm"
                      : "bg-muted/60 text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary"
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">{opt}</span>
                {selected && <CheckCircleIcon className="size-4 text-primary shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/80 dark:bg-[#0e1322]/80 p-3.5 backdrop-blur-md">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrent((p) => Math.max(0, p - 1))}
          disabled={current === 0}
          className="rounded-xl"
        >
          <ChevronLeftIcon className="mr-1 size-4" />Prev
        </Button>

        {/* Question nav dots */}
        <div className="flex flex-wrap justify-center gap-1.5">
          {assessment.questions.map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCurrent(i)}
              className={`size-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                i === current
                  ? "bg-primary text-white shadow-[0_0_12px_var(--theme-glow)] scale-105"
                  : answers[q.id] !== undefined
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {current < assessment.totalQuestions - 1 ? (
          <Button
            size="sm"
            onClick={() => setCurrent((p) => Math.min(assessment.totalQuestions - 1, p + 1))}
            className="rounded-xl bg-primary text-white font-semibold"
          >
            Next<ChevronRightIcon className="ml-1 size-4" />
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={() => setPhase("result")}
            className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold shadow-md"
          >
            Submit Test ✓
          </Button>
        )}
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-muted/20 px-4 py-2.5 text-xs">
        <span className="text-muted-foreground">Answered: <strong className="text-emerald-400">{attempted}</strong></span>
        <span className="text-muted-foreground">Unanswered: <strong className="text-amber-400">{unattempted}</strong></span>
        <span className="ml-auto">
          <button
            type="button"
            onClick={() => setPhase("result")}
            className="font-semibold text-rose-400 hover:text-rose-300 underline underline-offset-2 cursor-pointer"
          >
            End &amp; Submit
          </button>
        </span>
      </div>
    </div>
  );
}
