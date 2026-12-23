"use client";

import { TopThreePodium } from "@/components/TopThreePodium";
import {
  formatDateGregorianAr,
  formatDateTimeAr,
  GRADE_TITLE,
  LESSON_SHORT_TITLE,
  SUBJECT_TITLE,
} from "@/lib/lesson-data";
import type { AppSettings } from "@/lib/settings";
import { teacherFetch, UnauthorizedError } from "@/lib/teacher-token";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

interface DeviceReportPayload {
  id: number;
  code: string;
  title: string;
  classroom: string;
  status: string;
  totalQuestions: number;
  durationSec: number;
  createdAt: string;
  finishedAt: string | null;
  players: Array<{
    id: number;
    name: string;
    score: number;
    correctCount: number;
    timedOutCount: number;
    avgResponseMs: number | null;
  }>;
  questionBreakdown: Array<{
    index: number;
    id: number;
    prompt: string;
    page: string;
    correctOptionText: string;
    answeredCount: number;
    correctCount: number;
    wrongCount: number;
    timedOutCount: number;
    accuracyPercent: number;
    avgCorrectMs: number | null;
  }>;
}

interface TeamQuizPayload {
  id: number;
  title: string;
  classroom: string;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  winner: string;
  totalQuestions: number;
  durationSec: number;
  details: Array<{
    questionIndex: number;
    prompt: string;
    page: string;
    team: "A" | "B";
    teamName: string;
    correct: boolean;
    timedOut: boolean;
    points: number;
  }>;
  createdAt: string;
}

export default function PrintableCompetitionReportPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const isTeam = slug.startsWith("team-");
  const cleanId = slug.replace(/^(team-|device-)/, "");

  const [deviceReport, setDeviceReport] = useState<DeviceReportPayload | null>(
    null
  );
  const [teamQuiz, setTeamQuiz] = useState<TeamQuizPayload | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState("");
  const [editingPlayer, setEditingPlayer] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [playerBusy, setPlayerBusy] = useState(false);

  const loadReport = useCallback(async () => {
    if (!cleanId) return;
    const endpoint = isTeam
      ? `/api/teacher/team-quizzes/${cleanId}`
      : `/api/teacher/competitions/${cleanId}`;

    try {
      const r = await teacherFetch(endpoint);
      const d = await r.json();
      if (!d?.ok) {
        setError(d?.error ?? "تعذر جلب تقرير المسابقة");
        return;
      }
      setSettings(d.settings ?? null);
      if (isTeam && d.quiz) setTeamQuiz(d.quiz);
      else if (!isTeam && d.report) setDeviceReport(d.report);
    } catch (err) {
      if (err instanceof UnauthorizedError) setUnauth(true);
      else setError("تعذر الاتصال بالخادم");
    }
  }, [cleanId, isTeam]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const duplicateCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of deviceReport?.players ?? []) {
      const n = p.name.trim().replace(/\s+/g, " ").toLowerCase();
      map.set(n, (map.get(n) ?? 0) + 1);
    }
    return map;
  }, [deviceReport?.players]);

  async function handleSaveRename(e: React.FormEvent) {
    e.preventDefault();
    if (!deviceReport || !editingPlayer) return;
    const cleaned = editingPlayer.name.trim().replace(/\s+/g, " ");
    if (cleaned.length < 2) return;
    setPlayerBusy(true);
    try {
      const res = await teacherFetch(
        `/api/competitions/${deviceReport.code}/players/${editingPlayer.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: cleaned }),
        }
      );
      if (res.ok) {
        setEditingPlayer(null);
        await loadReport();
      }
    } finally {
      setPlayerBusy(false);
    }
  }

  async function handleDeletePlayer(playerId: number, name: string) {
    if (!deviceReport) return;
    if (!window.confirm(`هل تريد حذف «${name}» من نتائج المسابقة؟`)) return;
    setPlayerBusy(true);
    try {
      const res = await teacherFetch(
        `/api/competitions/${deviceReport.code}/players/${playerId}`,
        { method: "DELETE" }
      );
      if (res.ok) await loadReport();
    } finally {
      setPlayerBusy(false);
    }
  }

  async function handleDownloadCsv() {
    if (!deviceReport) return;
    try {
      const res = await teacherFetch(
        `/api/teacher/competitions/${deviceReport.code}?format=csv`
      );
      if (!res.ok) throw new Error("failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `تقرير-مسابقة-${deviceReport.code}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.alert("تعذر تصدير ملف CSV");
    }
  }

  if (unauth) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <section className="card max-w-md p-8 text-center">
          <div className="text-5xl">🔒</div>
          <h1 className="mt-3 text-2xl font-black text-mosque-deep">
            يلزم تسجيل دخول المعلم
          </h1>
          <Link href="/teacher" className="btn-primary mt-5">
            👨‍🏫 الذهاب إلى لوحة المعلم
          </Link>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <section className="card max-w-md p-8 text-center space-y-4">
          <p className="text-lg font-black text-rose-700">⚠️ {error}</p>
          <Link href="/teacher/competitions" className="btn-ghost">
            ↩ العودة لسجل المسابقات
          </Link>
        </section>
      </main>
    );
  }

  if (!deviceReport && !teamQuiz) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <div className="card px-8 py-6 font-black text-mosque-deep">
          ⏳ جارٍ تجهيز تقرير المسابقة للطباعة...
        </div>
      </main>
    );
  }

  const schoolName = settings?.schoolName ?? "مدرسة العروس الابتدائية";
  const teacherName = settings?.teacherName ?? "معلم المادة";
  const todayLabel = formatDateGregorianAr(new Date());

  return (
    <div className="min-h-screen px-4 py-6 space-y-6">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          .print-break { break-before: page; page-break-before: always; }
        }
      `}</style>

      {/* Top Non-Print Toolbar */}
      <div className="no-print mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Link href="/teacher/competitions" className="btn-ghost text-sm">
            ↩ سجل المسابقات
          </Link>
          <Link href="/teacher" className="btn-ghost text-sm">
            👨‍🏫 لوحة المعلم
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {deviceReport && (
            <button
              type="button"
              onClick={() => void handleDownloadCsv()}
              className="btn-gold px-5 py-2.5 text-sm"
            >
              ⬇️ تصدير Excel (CSV)
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary px-6 py-2.5 text-sm sm:text-base"
          >
            🖨️ طباعة التقرير / حفظ PDF
          </button>
        </div>
      </div>

      {/* Non-print Player Rename & Duplicate Management */}
      {deviceReport && deviceReport.players.length > 0 && (
        <section className="no-print card mx-auto max-w-5xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black text-mosque-deep sm:text-base">
              ✏️ تعديل أسماء الطلاب أو حذف الأسماء المكررة قبل الطباعة
            </h2>
            <span className="text-xs font-bold text-slate-500">
              يُحدَّث التقرير والمنصة وملف CSV فوراً
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {deviceReport.players.map((p, idx) => {
              const isDup =
                (duplicateCounts.get(
                  p.name.trim().replace(/\s+/g, " ").toLowerCase()
                ) ?? 0) > 1;
              return (
                <div
                  key={p.id}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-black ${
                    isDup
                      ? "border-amber-400 bg-amber-50 text-amber-950"
                      : "border-emerald-200 bg-white text-mosque-deep"
                  }`}
                >
                  <span>
                    {idx + 1}. {p.name} ({p.score})
                  </span>
                  {isDup && (
                    <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] text-white">
                      مكرر
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={playerBusy}
                    onClick={() =>
                      setEditingPlayer({ id: p.id, name: p.name })
                    }
                    className="rounded-full bg-emerald-50 px-2 py-0.5 hover:bg-emerald-100 cursor-pointer"
                    title="تعديل الاسم"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    disabled={playerBusy}
                    onClick={() => void handleDeletePlayer(p.id, p.name)}
                    className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    title="حذف"
                  >
                    🗑️
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Device Competition Printable A4 Report */}
      {deviceReport && (
        <article
          className="card mx-auto max-w-5xl space-y-6 p-6 sm:p-10"
          style={{
            printColorAdjust: "exact",
            WebkitPrintColorAdjust: "exact",
          }}
        >
          <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-mosque-teal pb-4">
            <div>
              <p className="text-xs font-black text-mosque-teal">
                🕌 {schoolName} • {SUBJECT_TITLE}
              </p>
              <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep">
                تقرير مسابقة الأجهزة: {deviceReport.title}
              </h1>
              <p className="text-xs font-bold text-slate-500">
                {GRADE_TITLE} • {LESSON_SHORT_TITLE} • الكود: #
                {deviceReport.code}
              </p>
            </div>
            <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-xs font-black text-mosque-deep">
              <p>الشعبة: {deviceReport.classroom}</p>
              <p>عدد المشاركين: {deviceReport.players.length} طالب</p>
              <p>مدة السؤال: {deviceReport.durationSec} ثانية</p>
              <p>التاريخ: {formatDateTimeAr(deviceReport.createdAt)}</p>
            </div>
          </header>

          {/* Top 3 Podium */}
          <section className="print-break-inside-avoid">
            <h2 className="mb-2 text-center text-xl font-black text-mosque-deep">
              🏆 منصة التتويج — الثلاثة الأوائل
            </h2>
            <TopThreePodium
              players={deviceReport.players}
              totalQuestions={deviceReport.totalQuestions}
            />
          </section>

          {/* Question-by-Question Analysis */}
          <section className="print-break-inside-avoid space-y-3 border-t border-emerald-100 pt-5">
            <h2 className="text-lg font-black text-mosque-deep">
              📊 تحليل نتائج الطلاب لكل سؤال ({deviceReport.totalQuestions}{" "}
              أسئلة):
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border border-emerald-200 text-right text-xs">
                <thead className="bg-mosque-mint font-black text-mosque-deep">
                  <tr>
                    <th className="border-b border-emerald-200 p-2">#</th>
                    <th className="border-b border-emerald-200 p-2">السؤال</th>
                    <th className="border-b border-emerald-200 p-2">
                      الإجابة الصحيحة
                    </th>
                    <th className="border-b border-emerald-200 p-2">صحيحة</th>
                    <th className="border-b border-emerald-200 p-2">خاطئة</th>
                    <th className="border-b border-emerald-200 p-2">
                      انتهى الوقت
                    </th>
                    <th className="border-b border-emerald-200 p-2">
                      نسبة الإتقان
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {deviceReport.questionBreakdown.map((q) => (
                    <tr
                      key={q.id}
                      className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/25"
                    >
                      <td className="p-2 font-black">{q.index}</td>
                      <td className="p-2 font-black text-slate-800">
                        {q.prompt}
                      </td>
                      <td className="p-2 font-bold text-mosque-teal">
                        {q.correctOptionText}
                      </td>
                      <td className="p-2 font-black text-emerald-700">
                        {q.correctCount}
                      </td>
                      <td className="p-2 font-bold text-rose-600">
                        {q.wrongCount}
                      </td>
                      <td className="p-2 font-bold text-amber-700">
                        {q.timedOutCount}
                      </td>
                      <td className="p-2 font-black text-mosque-deep">
                        {q.accuracyPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="flex items-center justify-between border-t border-emerald-100 pt-4 text-xs font-bold text-slate-600">
            <span>📅 تاريخ الطباعة: {todayLabel}</span>
            <span>👨‍🏫 إشراف المعلم: {teacherName}</span>
          </footer>
        </article>
      )}

      {/* Two-Team Quiz Printable A4 Report */}
      {teamQuiz && (
        <article
          className="card mx-auto max-w-5xl space-y-6 p-6 sm:p-10"
          style={{
            printColorAdjust: "exact",
            WebkitPrintColorAdjust: "exact",
          }}
        >
          <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-mosque-teal pb-4">
            <div>
              <p className="text-xs font-black text-mosque-teal">
                🕌 {schoolName} • {SUBJECT_TITLE}
              </p>
              <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep">
                {teamQuiz.title}
              </h1>
              <p className="text-xs font-bold text-slate-500">
                {GRADE_TITLE} • {LESSON_SHORT_TITLE}
              </p>
            </div>
            <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-xs font-black text-mosque-deep">
              <p>الشعبة: {teamQuiz.classroom || "الكل"}</p>
              <p>عدد الأسئلة: {teamQuiz.totalQuestions}</p>
              <p>مدة السؤال: {teamQuiz.durationSec} ثانية</p>
              <p>التاريخ: {formatDateTimeAr(teamQuiz.createdAt)}</p>
            </div>
          </header>

          {/* Winner & Scoreboard */}
          <section className="grid gap-4 sm:grid-cols-3 text-center">
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 p-5">
              <p className="text-base font-black text-mosque-deep">
                {teamQuiz.teamAName}
              </p>
              <p className="mt-1 text-4xl font-black text-mosque-teal">
                {teamQuiz.scoreA}
              </p>
              <p className="text-xs font-bold text-slate-500">نقطة</p>
            </div>

            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 flex flex-col items-center justify-center">
              <span className="text-3xl">🏆</span>
              <p className="mt-1 text-xs font-black text-amber-800">النتيجة النهائية</p>
              <p className="text-xl font-black text-mosque-deep">
                {teamQuiz.winner === "تعادل"
                  ? "تعادل بين الفريقين"
                  : `الفائز: ${teamQuiz.winner}`}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-5">
              <p className="text-base font-black text-mosque-deep">
                {teamQuiz.teamBName}
              </p>
              <p className="mt-1 text-4xl font-black text-amber-600">
                {teamQuiz.scoreB}
              </p>
              <p className="text-xs font-bold text-slate-500">نقطة</p>
            </div>
          </section>

          {/* Question-by-Question Log */}
          {teamQuiz.details.length > 0 && (
            <section className="space-y-3 border-t border-emerald-100 pt-5">
              <h2 className="text-lg font-black text-mosque-deep">
                📋 تفاصيل جولات الأسئلة:
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border border-emerald-200 text-right text-xs">
                  <thead className="bg-mosque-mint font-black text-mosque-deep">
                    <tr>
                      <th className="border-b border-emerald-200 p-2">#</th>
                      <th className="border-b border-emerald-200 p-2">السؤال</th>
                      <th className="border-b border-emerald-200 p-2">
                        المجموعة المجيبة
                      </th>
                      <th className="border-b border-emerald-200 p-2">
                        الحالة
                      </th>
                      <th className="border-b border-emerald-200 p-2">
                        النقاط
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamQuiz.details.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/25"
                      >
                        <td className="p-2 font-black">{row.questionIndex + 1}</td>
                        <td className="p-2 font-black text-slate-800">
                          {row.prompt}
                        </td>
                        <td className="p-2 font-bold">{row.teamName}</td>
                        <td className="p-2 font-black">
                          {row.timedOut ? (
                            <span className="text-amber-700">⏰ انتهى الوقت</span>
                          ) : row.correct ? (
                            <span className="text-emerald-700">✓ صحيحة</span>
                          ) : (
                            <span className="text-rose-600">✗ خاطئة</span>
                          )}
                        </td>
                        <td className="p-2 font-black text-mosque-deep">
                          +{row.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <footer className="flex items-center justify-between border-t border-emerald-100 pt-4 text-xs font-bold text-slate-600">
            <span>📅 تاريخ الطباعة: {todayLabel}</span>
            <span>👨‍🏫 إشراف المعلم: {teacherName}</span>
          </footer>
        </article>
      )}

      {/* Rename Modal */}
      {editingPlayer && (
        <div className="no-print fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveRename}
            className="card w-full max-w-md animate-pop p-6 space-y-4"
          >
            <h3 className="text-xl font-black text-mosque-deep">
              ✏️ تعديل اسم الطالب في تقرير المسابقة
            </h3>
            <input
              value={editingPlayer.name}
              onChange={(e) =>
                setEditingPlayer({ ...editingPlayer, name: e.target.value })
              }
              maxLength={40}
              required
              autoFocus
              className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3.5 py-2.5 text-lg font-bold outline-none focus:border-mosque-teal"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPlayer(null)}
                className="btn-ghost px-4 py-2 text-sm"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={playerBusy}
                className="btn-primary px-5 py-2 text-sm"
              >
                {playerBusy ? "⏳..." : "💾 حفظ الاسم"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
