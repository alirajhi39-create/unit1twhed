"use client";

import type { TeamQuizQuestionLog } from "@/db/schema";
import {
  COMPETITION_QUESTIONS,
  DEFAULT_CLASSROOMS,
  formatDateGregorianAr,
  GRADE_TITLE,
  LESSON_SHORT_TITLE,
  shuffleArray,
  SUBJECT_TITLE,
} from "@/lib/lesson-data";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import {
  playCountdownMusicNote,
  playCustomOrSynthEffect,
  playQuestionResultSound,
  unlockAudioContext,
} from "@/lib/sound-client";
import {
  getStoredTeacherToken,
  saveTeacherToken,
  teacherFetch,
  UnauthorizedError,
} from "@/lib/teacher-token";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export default function TwoTeamQuizPage() {
  const [schoolName, setSchoolName] = useState(DEFAULT_SETTINGS.schoolName);
  const [teacherName, setTeacherName] = useState(DEFAULT_SETTINGS.teacherName);
  const [classroom, setClassroom] = useState("");
  const [teamAName, setTeamAName] = useState("فريق الإيمان ❤️");
  const [teamBName, setTeamBName] = useState("فريق الإحسان 🌟");
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [started, setStarted] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [turn, setTurn] = useState<"A" | "B">("A");
  const [selected, setSelected] = useState<number | null>(null);
  const [durationSec, setDurationSec] = useState(
    DEFAULT_SETTINGS.competition.seconds
  );
  const [secondsLeft, setSecondsLeft] = useState(
    DEFAULT_SETTINGS.competition.seconds
  );
  const [finished, setFinished] = useState(false);
  const [roundNonce, setRoundNonce] = useState(1);
  const [lastEarned, setLastEarned] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [questionLogs, setQuestionLogs] = useState<TeamQuizQuestionLog[]>([]);

  const [savingQuiz, setSavingQuiz] = useState(false);
  const [savedQuizId, setSavedQuizId] = useState<number | null>(null);
  const [saveErr, setSaveErr] = useState("");
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [pinInput, setPinInput] = useState("");

  const lastBeepKeyRef = useRef<string>("");
  const autoSavedRoundRef = useRef<number>(0);

  const currentQ = COMPETITION_QUESTIONS[qIdx] ?? COMPETITION_QUESTIONS[0];

  const [shuffledOptions, setShuffledOptions] = useState<
    Array<{ text: string; isCorrect: boolean }>
  >(() =>
    currentQ.options.map((text, idx) => ({
      text,
      isCorrect: idx === currentQ.answer,
    }))
  );

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          const norm = normalizeSettings(d.settings);
          setSchoolName(norm.schoolName);
          setTeacherName(norm.teacherName);
          setDurationSec(norm.competition.seconds);
          setSecondsLeft(norm.competition.seconds);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const indexed = currentQ.options.map((text, idx) => ({
      text,
      isCorrect: idx === currentQ.answer,
    }));
    setShuffledOptions(shuffleArray(indexed));
    setLastEarned(null);
  }, [currentQ, roundNonce]);

  const saveQuizToDb = useCallback(
    async (
      finalScoreA: number,
      finalScoreB: number,
      logs: TeamQuizQuestionLog[]
    ) => {
      if (!getStoredTeacherToken()) {
        setShowPinPrompt(true);
        return;
      }
      setSavingQuiz(true);
      setSaveErr("");
      try {
        const res = await teacherFetch("/api/teacher/team-quizzes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classroom,
            teamAName,
            teamBName,
            scoreA: finalScoreA,
            scoreB: finalScoreB,
            totalQuestions: COMPETITION_QUESTIONS.length,
            durationSec,
            details: logs,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.ok || !json?.quiz?.id) {
          throw new Error(json?.error ?? "تعذر الحفظ");
        }
        setSavedQuizId(json.quiz.id);
        setShowPinPrompt(false);
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          setShowPinPrompt(true);
        } else {
          setSaveErr(err instanceof Error ? err.message : "تعذر حفظ المسابقة");
        }
      } finally {
        setSavingQuiz(false);
      }
    },
    [classroom, teamAName, teamBName, durationSec]
  );

  // Auto-save when finished if teacher token exists
  useEffect(() => {
    if (!finished || savedQuizId !== null || autoSavedRoundRef.current === roundNonce) {
      return;
    }
    autoSavedRoundRef.current = roundNonce;
    if (getStoredTeacherToken()) {
      void saveQuizToDb(scoreA, scoreB, questionLogs);
    }
  }, [finished, savedQuizId, roundNonce, saveQuizToDb, scoreA, scoreB, questionLogs]);

  // Countdown tick + musical sound
  useEffect(() => {
    if (!started || finished || selected !== null) return;
    if (secondsLeft <= 0) {
      playQuestionResultSound(false, {}, 0.8, muted);
      setSelected(-1);
      setLastEarned(0);
      setQuestionLogs((prev) => [
        ...prev,
        {
          questionIndex: qIdx,
          prompt: currentQ.prompt,
          page: currentQ.page,
          team: turn,
          teamName: turn === "A" ? teamAName : teamBName,
          correct: false,
          timedOut: true,
          points: 0,
        },
      ]);
      return;
    }

    const key = `${roundNonce}:${qIdx}:${secondsLeft}`;
    if (lastBeepKeyRef.current !== key) {
      lastBeepKeyRef.current = key;
      playCountdownMusicNote(secondsLeft, 0.75, muted);
    }

    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [
    started,
    finished,
    selected,
    secondsLeft,
    qIdx,
    roundNonce,
    muted,
    currentQ,
    turn,
    teamAName,
    teamBName,
  ]);

  function handleAnswer(idx: number, isCorrect: boolean) {
    unlockAudioContext();
    if (selected !== null) return;
    setSelected(idx);
    let pts = 0;
    if (isCorrect) {
      const ratio = Math.max(0, Math.min(1, secondsLeft / durationSec));
      pts = Math.round(50 + 50 * ratio);
      setLastEarned(pts);
      playQuestionResultSound(true, {}, 0.85, muted);
      if (turn === "A") setScoreA((s) => s + pts);
      else setScoreB((s) => s + pts);
    } else {
      setLastEarned(0);
      playQuestionResultSound(false, {}, 0.85, muted);
    }

    setQuestionLogs((prev) => [
      ...prev,
      {
        questionIndex: qIdx,
        prompt: currentQ.prompt,
        page: currentQ.page,
        team: turn,
        teamName: turn === "A" ? teamAName : teamBName,
        correct: isCorrect,
        timedOut: false,
        points: pts,
      },
    ]);
  }

  function handleNext() {
    unlockAudioContext();
    if (qIdx + 1 >= COMPETITION_QUESTIONS.length) {
      setFinished(true);
      playCustomOrSynthEffect("complete", {}, 0.9, muted);
      return;
    }
    setQIdx((i) => i + 1);
    setTurn((t) => (t === "A" ? "B" : "A"));
    setSelected(null);
    setSecondsLeft(durationSec);
  }

  async function handlePinLoginAndSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveErr("");
    try {
      const res = await fetch("/api/teacher/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pinInput }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.token) {
        setSaveErr(json?.error ?? "كلمة المرور غير صحيحة");
        return;
      }
      saveTeacherToken(json.token);
      setPinInput("");
      await saveQuizToDb(scoreA, scoreB, questionLogs);
    } catch {
      setSaveErr("تعذر الاتصال بالخادم");
    }
  }

  function startNewRound() {
    unlockAudioContext();
    setScoreA(0);
    setScoreB(0);
    setQIdx(0);
    setTurn("A");
    setSelected(null);
    setFinished(false);
    setSavedQuizId(null);
    setSaveErr("");
    setQuestionLogs([]);
    setRoundNonce((r) => r + 1);
    setSecondsLeft(durationSec);
  }

  return (
    <div className="min-h-screen pb-12" onClick={() => unlockAudioContext()}>
      <header className="no-print pattern-bg text-white shadow">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-2xl font-black">
              🏆 مسابقة المجموعتين — {LESSON_SHORT_TITLE}
            </h1>
            <p className="text-xs font-bold text-emerald-100">
              تنافس صفي مباشر على السبورة الذكية • مع الحفظ والطباعة في سجل
              المعلم
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                unlockAudioContext();
                setMuted((m) => !m);
              }}
              className={`rounded-xl px-3.5 py-2 text-sm font-black transition cursor-pointer ${
                muted
                  ? "bg-rose-500/85 text-white"
                  : "bg-emerald-400 text-mosque-deep"
              }`}
            >
              {muted ? "🔇 صامت" : "🎵 الصوت مفعّل"}
            </button>
            <Link
              href="/teacher/competitions"
              className="rounded-xl bg-amber-300 px-3.5 py-2 text-sm font-black text-mosque-deep hover:bg-amber-200"
            >
              📚 سجل المسابقات
            </Link>
            <Link
              href="/teacher"
              className="rounded-xl bg-white px-4 py-2 text-sm font-black text-mosque-deep"
            >
              ↩ لوحة المعلم
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
        {/* Print-Only Header */}
        <div className="hidden print:block border-b-2 border-mosque-teal pb-4">
          <p className="text-xs font-black text-mosque-teal">
            🕌 {schoolName} • {SUBJECT_TITLE} • {GRADE_TITLE}
          </p>
          <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep">
            تقرير مسابقة المجموعتين — {LESSON_SHORT_TITLE}
          </h1>
          <p className="text-xs font-bold text-slate-600">
            الشعبة: {classroom || "الكل"} • المعلم: {teacherName} • التاريخ:{" "}
            {formatDateGregorianAr(new Date())}
          </p>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-2 gap-4">
          <div
            className={`card p-5 text-center transition ${
              started && !finished && turn === "A"
                ? "ring-4 ring-mosque-teal"
                : ""
            }`}
          >
            <p className="text-lg font-black text-mosque-deep">{teamAName}</p>
            <p className="mt-1 text-4xl font-black text-mosque-teal">
              {scoreA}
            </p>
            {started && !finished && turn === "A" && (
              <span className="no-print mt-2 inline-block rounded-full bg-mosque-mint px-3 py-0.5 text-xs font-black text-mosque-deep">
                🎯 دور هذه المجموعة
              </span>
            )}
          </div>

          <div
            className={`card p-5 text-center transition ${
              started && !finished && turn === "B"
                ? "ring-4 ring-amber-400"
                : ""
            }`}
          >
            <p className="text-lg font-black text-mosque-deep">{teamBName}</p>
            <p className="mt-1 text-4xl font-black text-amber-600">{scoreB}</p>
            {started && !finished && turn === "B" && (
              <span className="no-print mt-2 inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-black text-amber-900">
                🎯 دور هذه المجموعة
              </span>
            )}
          </div>
        </div>

        {!started && (
          <section className="card mx-auto max-w-xl p-6 space-y-4 text-center">
            <h2 className="text-2xl font-black text-mosque-deep">
              تجهيز أسماء المجموعتين والشعبة
            </h2>

            <div className="text-right">
              <p className="mb-1.5 text-xs font-black text-slate-600">
                🏫 الشعبة (تُحفظ في تقرير المسابقة):
              </p>
              <div className="flex flex-wrap gap-2">
                {["", ...DEFAULT_CLASSROOMS].map((cls) => (
                  <button
                    key={cls || "all"}
                    type="button"
                    onClick={() => setClassroom(cls)}
                    className={`rounded-xl border-2 px-4 py-2 text-xs font-black transition cursor-pointer ${
                      classroom === cls
                        ? "border-mosque-teal bg-mosque-teal text-white"
                        : "border-emerald-200 bg-white text-mosque-deep hover:bg-mosque-mint"
                    }`}
                  >
                    {cls || "جميع الشعب"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-right">
              <div>
                <label className="mb-1 block text-xs font-black text-slate-600">
                  المجموعة الأولى
                </label>
                <input
                  value={teamAName}
                  onChange={(e) => setTeamAName(e.target.value)}
                  className="w-full rounded-xl border-2 border-emerald-200 px-3.5 py-2.5 font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-slate-600">
                  المجموعة الثانية
                </label>
                <input
                  value={teamBName}
                  onChange={(e) => setTeamBName(e.target.value)}
                  className="w-full rounded-xl border-2 border-amber-200 px-3.5 py-2.5 font-bold"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                unlockAudioContext();
                setStarted(true);
                setSavedQuizId(null);
                setQuestionLogs([]);
                setRoundNonce((r) => r + 1);
                setSecondsLeft(durationSec);
              }}
              className="btn-primary px-8 py-3.5 text-lg"
            >
              🚀 ابدأ المسابقة ({COMPETITION_QUESTIONS.length} أسئلة)
            </button>
          </section>
        )}

        {started && !finished && (
          <section className="card animate-pop p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-mosque-mint px-4 py-1 text-sm font-black text-mosque-deep">
                السؤال {qIdx + 1} من {COMPETITION_QUESTIONS.length} •{" "}
                {currentQ.page}
              </span>
              <span
                className={`rounded-full px-4 py-1 text-base font-black ${
                  secondsLeft <= 5
                    ? "bg-rose-100 text-rose-700 animate-pulse"
                    : "bg-amber-100 text-amber-900"
                }`}
              >
                🎵⏱️ {secondsLeft} ثانية
              </span>
            </div>

            <h2 className="font-amiri text-3xl font-bold text-mosque-deep sm:text-4xl">
              {currentQ.prompt}
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {shuffledOptions.map((opt, idx) => {
                let cls =
                  "border-emerald-200 bg-white text-slate-800 hover:border-mosque-teal hover:bg-mosque-mint/50";
                if (selected !== null) {
                  if (opt.isCorrect) {
                    cls = "border-emerald-500 bg-emerald-100 text-emerald-950";
                  } else if (selected === idx) {
                    cls = "border-rose-400 bg-rose-50 text-rose-900";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => handleAnswer(idx, opt.isCorrect)}
                    className={`rounded-2xl border-2 p-4 text-right text-lg font-black transition cursor-pointer ${cls}`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3">
                {selected !== null && (
                  <span className="text-sm font-black text-mosque-deep">
                    {selected === -1
                      ? "⏰ انتهى الوقت! (0 نقطة)"
                      : lastEarned && lastEarned > 0
                        ? `🎉 إجابة صحيحة! +${lastEarned} نقطة حسب السرعة`
                        : "❌ إجابة غير صحيحة (0 نقطة)"}
                  </span>
                )}
                {questionLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFinished(true);
                      playCustomOrSynthEffect("complete", {}, 0.9, muted);
                    }}
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-black text-mosque-deep hover:bg-mosque-mint cursor-pointer"
                  >
                    🏁 إنهاء وحفظ الآن
                  </button>
                )}
              </div>

              {selected !== null && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary px-8 py-3 text-lg"
                >
                  {qIdx + 1 >= COMPETITION_QUESTIONS.length
                    ? "🏆 إعلان الفائز"
                    : "السؤال التالي ⬅"}
                </button>
              )}
            </div>
          </section>
        )}

        {finished && (
          <section className="card animate-pop p-6 sm:p-8 text-center space-y-5">
            <div className="text-6xl">🎉🏆🎉</div>
            <h2 className="text-3xl font-black text-mosque-deep">
              {scoreA > scoreB
                ? `الفائز: ${teamAName}!`
                : scoreB > scoreA
                  ? `الفائز: ${teamBName}!`
                  : "تعادل رائع بين المجموعتين!"}
            </h2>
            <p className="text-lg font-bold text-slate-600">
              {teamAName}: {scoreA} نقطة • {teamBName}: {scoreB} نقطة
            </p>

            {/* Save status */}
            <div className="no-print flex flex-col items-center gap-2">
              {savedQuizId ? (
                <span className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-sm font-black text-emerald-800">
                  ✅ تم حفظ نتيجة المسابقة في سجل المعلم (#{savedQuizId})
                </span>
              ) : savingQuiz ? (
                <span className="text-sm font-bold text-slate-500">
                  ⏳ جارٍ حفظ المسابقة في قاعدة البيانات...
                </span>
              ) : null}

              {saveErr && (
                <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">
                  ⚠️ {saveErr}
                </p>
              )}

              {showPinPrompt && !savedQuizId && (
                <form
                  onSubmit={handlePinLoginAndSave}
                  className="mt-2 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3"
                >
                  <span className="text-xs font-black text-amber-900">
                    🔑 أدخل كلمة مرور المعلم لحفظ المسابقة:
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="••••••"
                    required
                    className="w-28 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-center font-bold outline-none"
                  />
                  <button type="submit" className="btn-primary px-4 py-1.5 text-xs">
                    💾 حفظ الآن
                  </button>
                </form>
              )}
            </div>

            {/* Question-by-question table (visible on screen & in print) */}
            {questionLogs.length > 0 && (
              <div className="overflow-x-auto text-right pt-2">
                <table className="w-full border border-emerald-200 text-xs">
                  <thead className="bg-mosque-mint font-black text-mosque-deep">
                    <tr>
                      <th className="border-b border-emerald-200 p-2">#</th>
                      <th className="border-b border-emerald-200 p-2">السؤال</th>
                      <th className="border-b border-emerald-200 p-2">
                        المجموعة
                      </th>
                      <th className="border-b border-emerald-200 p-2">
                        النتيجة
                      </th>
                      <th className="border-b border-emerald-200 p-2">
                        النقاط
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {questionLogs.map((log, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/25"
                      >
                        <td className="p-2 font-black">
                          {log.questionIndex + 1}
                        </td>
                        <td className="p-2 font-bold text-slate-800">
                          {log.prompt}
                        </td>
                        <td className="p-2 font-bold">{log.teamName}</td>
                        <td className="p-2 font-black">
                          {log.timedOut
                            ? "⏰ انتهى الوقت"
                            : log.correct
                              ? "✓ صحيحة"
                              : "✗ خاطئة"}
                        </td>
                        <td className="p-2 font-black text-mosque-teal">
                          +{log.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="no-print flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary px-6 py-3"
              >
                🖨️ طباعة النتيجة (PDF)
              </button>
              {savedQuizId ? (
                <Link
                  href={`/teacher/competitions/team-${savedQuizId}`}
                  className="btn-gold px-6 py-3"
                >
                  📄 التقرير الرسمي A4 (PDF)
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={savingQuiz}
                  onClick={() => void saveQuizToDb(scoreA, scoreB, questionLogs)}
                  className="btn-gold px-6 py-3"
                >
                  💾 حفظ في سجل المسابقات
                </button>
              )}
              <button
                type="button"
                onClick={startNewRound}
                className="btn-ghost px-6 py-3"
              >
                🔁 جولة جديدة
              </button>
              <Link href="/teacher/competitions" className="btn-ghost px-5 py-3">
                📚 سجل المسابقات
              </Link>
              <Link href="/teacher" className="btn-ghost px-5 py-3">
                👨‍🏫 لوحة المعلم
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
