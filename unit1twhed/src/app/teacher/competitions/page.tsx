"use client";

import {
  DEFAULT_CLASSROOMS,
  formatDateGregorianAr,
  formatDateTimeAr,
  GRADE_TITLE,
  LESSON_SHORT_TITLE,
  SUBJECT_TITLE,
} from "@/lib/lesson-data";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  type AppSettings,
} from "@/lib/settings";
import { teacherFetch, UnauthorizedError } from "@/lib/teacher-token";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface SavedDeviceCompetition {
  id: number;
  kind: "device";
  code: string;
  title: string;
  classroom: string;
  status: string;
  questionIndex: number;
  totalQuestions: number;
  durationSec: number;
  playersCount: number;
  topThree: Array<{ id: number; name: string; score: number; correctCount: number }>;
  winnerName: string | null;
  winnerScore: number;
  createdAt: string;
  finishedAt: string | null;
}

interface SavedTeamQuiz {
  id: number;
  kind: "team";
  title: string;
  classroom: string;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  winner: string;
  totalQuestions: number;
  durationSec: number;
  createdAt: string;
}

export default function TeacherCompetitionsArchivePage() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [deviceComps, setDeviceComps] = useState<SavedDeviceCompetition[]>([]);
  const [teamQuizzes, setTeamQuizzes] = useState<SavedTeamQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);
  const [error, setError] = useState("");
  const [classroomFilter, setClassroomFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "device" | "team">("all");

  const loadArchive = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await teacherFetch(
        `/api/competitions?classroom=${encodeURIComponent(classroomFilter)}`
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error ?? "تعذر جلب المسابقات");
      }
      setDeviceComps(json.deviceCompetitions ?? []);
      setTeamQuizzes(json.teamQuizzes ?? []);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        setUnauth(true);
      } else {
        setError(err instanceof Error ? err.message : "خطأ في تحميل السجل");
      }
    } finally {
      setLoading(false);
    }
  }, [classroomFilter]);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) setSettings(normalizeSettings(d.settings));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    void loadArchive();
  }, [loadArchive]);

  async function handleDeleteDevice(code: string) {
    if (!window.confirm(`هل تريد حذف مسابقة الأجهزة #${code}؟`)) return;
    try {
      const res = await teacherFetch(`/api/competitions/${code}`, {
        method: "DELETE",
      });
      if (res.ok) void loadArchive();
    } catch {}
  }

  async function handleDeleteTeam(id: number, title: string) {
    if (!window.confirm(`هل تريد حذف «${title}»؟`)) return;
    try {
      const res = await teacherFetch(`/api/teacher/team-quizzes/${id}`, {
        method: "DELETE",
      });
      if (res.ok) void loadArchive();
    } catch {}
  }

  async function handleDownloadCsv(code: string) {
    try {
      const res = await teacherFetch(
        `/api/teacher/competitions/${code}?format=csv`
      );
      if (!res.ok) throw new Error("failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `مسابقة-${code}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.alert("تعذر تصدير ملف CSV");
    }
  }

  async function handleCreateNewDevice() {
    try {
      const res = await teacherFetch("/api/competitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classroom: classroomFilter }),
      });
      const json = await res.json();
      if (res.ok && json?.code) {
        router.push(`/board/${json.code}`);
      }
    } catch {}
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

  const showDevice = typeFilter === "all" || typeFilter === "device";
  const showTeam = typeFilter === "all" || typeFilter === "team";

  return (
    <div className="min-h-screen pb-14">
      <header className="no-print pattern-bg text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <h1 className="text-2xl font-black sm:text-3xl">
              🏆 سجل وطباعة المسابقات المحفوظة
            </h1>
            <p className="mt-1 text-sm font-bold text-emerald-100">
              {settings.schoolName} • {SUBJECT_TITLE} • {GRADE_TITLE} •{" "}
              {LESSON_SHORT_TITLE}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-amber-300 px-4 py-2 text-sm font-black text-mosque-deep hover:bg-amber-200 cursor-pointer"
            >
              🖨️ طباعة ملخص السجل (PDF)
            </button>
            <button
              type="button"
              onClick={() => void handleCreateNewDevice()}
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-black text-white hover:bg-rose-600 cursor-pointer"
            >
              📱 مسابقة أجهزة جديدة
            </button>
            <Link
              href="/teacher/quiz"
              className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-black text-mosque-deep hover:bg-emerald-300"
            >
              👥 مسابقة مجموعتين جديدة
            </Link>
            <Link
              href="/teacher"
              className="rounded-xl bg-white px-4 py-2 text-sm font-black text-mosque-deep hover:bg-emerald-50"
            >
              ↩ لوحة المعلم
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6">
        {/* Print-Only Header */}
        <div className="hidden print:block border-b-2 border-mosque-teal pb-4 mb-4">
          <p className="text-sm font-black text-mosque-teal">
            🕌 {settings.schoolName} • {SUBJECT_TITLE} • {GRADE_TITLE}
          </p>
          <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep">
            السجل الشامل للمسابقات المحفوظة — {LESSON_SHORT_TITLE}
          </h1>
          <p className="text-xs font-bold text-slate-600">
            المعلم: {settings.teacherName} • الشعبة:{" "}
            {classroomFilter || "جميع الشعب"} • التاريخ:{" "}
            {formatDateGregorianAr(new Date())}
          </p>
        </div>

        {/* Filters */}
        <section className="no-print card flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-black text-mosque-deep">
              🏫 الشعبة:
            </span>
            <button
              type="button"
              onClick={() => setClassroomFilter("")}
              className={`rounded-full px-3.5 py-1 text-xs font-black cursor-pointer ${
                !classroomFilter
                  ? "bg-mosque-teal text-white"
                  : "border border-emerald-200 bg-white text-slate-700"
              }`}
            >
              الكل
            </button>
            {DEFAULT_CLASSROOMS.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassroomFilter(cls)}
                className={`rounded-full px-3.5 py-1 text-xs font-black cursor-pointer ${
                  classroomFilter === cls
                    ? "bg-mosque-teal text-white"
                    : "border border-emerald-200 bg-white text-slate-700"
                }`}
              >
                {cls}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-black text-mosque-deep">
              🎯 النوع:
            </span>
            {[
              { id: "all", label: "الكل" },
              { id: "device", label: "📱 الأجهزة الحية" },
              { id: "team", label: "👥 المجموعتين" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  setTypeFilter(t.id as "all" | "device" | "team")
                }
                className={`rounded-full px-3.5 py-1 text-xs font-black cursor-pointer ${
                  typeFilter === t.id
                    ? "bg-amber-400 text-mosque-deep"
                    : "border border-emerald-200 bg-white text-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="card p-5 text-center font-bold text-rose-700">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="card p-10 text-center font-black text-mosque-deep">
            ⏳ جارٍ تحميل سجل المسابقات...
          </div>
        ) : (
          <>
            {/* Device Competitions Section */}
            {showDevice && (
              <section className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 px-5 py-4">
                  <h2 className="text-xl font-black text-mosque-deep">
                    📱 مسابقات الأجهزة الحية ({deviceComps.length})
                  </h2>
                  <span className="no-print text-xs font-bold text-slate-500">
                    تُحفظ تلقائياً مع منصة الأوائل ونتائج كل سؤال
                  </span>
                </div>

                {deviceComps.length === 0 ? (
                  <div className="p-8 text-center text-sm font-bold text-slate-400">
                    لا توجد مسابقات أجهزة مسجلة بعد.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-right text-sm">
                      <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                        <tr>
                          <th className="px-4 py-3">الكود والعنوان</th>
                          <th className="px-4 py-3">الشعبة</th>
                          <th className="px-4 py-3">المتسابقون</th>
                          <th className="px-4 py-3">الثلاثة الأوائل</th>
                          <th className="px-4 py-3">الحالة</th>
                          <th className="px-4 py-3">التاريخ</th>
                          <th className="no-print px-4 py-3">طباعة وإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deviceComps.map((c) => (
                          <tr
                            key={c.id}
                            className="border-t border-emerald-50 odd:bg-white even:bg-emerald-50/25"
                          >
                            <td className="px-4 py-3">
                              <p className="font-black text-mosque-deep">
                                #{c.code} — {c.title}
                              </p>
                              <p className="text-xs font-bold text-slate-500">
                                {c.totalQuestions} أسئلة • {c.durationSec} ث
                              </p>
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {c.classroom}
                            </td>
                            <td className="px-4 py-3 font-black">
                              {c.playersCount} طالب
                            </td>
                            <td className="px-4 py-3">
                              {c.topThree.length === 0 ? (
                                <span className="text-xs text-slate-400">—</span>
                              ) : (
                                <div className="space-y-0.5 text-xs font-bold">
                                  {c.topThree.map((p, i) => (
                                    <div key={p.id}>
                                      {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}{" "}
                                      {p.name} ({p.score})
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                                  c.status === "finished"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {c.status === "finished"
                                  ? "مكتملة ✅"
                                  : c.status === "lobby"
                                    ? "في الانتظار"
                                    : "جارية ⏳"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-slate-500">
                              {formatDateTimeAr(c.createdAt)}
                            </td>
                            <td className="no-print px-4 py-3">
                              <div className="flex flex-wrap gap-1.5">
                                <Link
                                  href={`/teacher/competitions/device-${c.code}`}
                                  className="rounded-xl bg-mosque-teal px-3 py-1.5 text-xs font-black text-white hover:bg-mosque-deep"
                                >
                                  🖨️ تقرير PDF
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => void handleDownloadCsv(c.code)}
                                  className="rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-black text-mosque-deep hover:bg-mosque-mint cursor-pointer"
                                >
                                  ⬇️ CSV
                                </button>
                                <Link
                                  href={`/board/${c.code}`}
                                  className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-black text-amber-900 hover:bg-amber-100"
                                >
                                  👁️ اللوحة
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteDevice(c.code)}
                                  className="rounded-xl border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-black text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Two-Team Quizzes Section */}
            {showTeam && (
              <section className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 px-5 py-4">
                  <h2 className="text-xl font-black text-mosque-deep">
                    👥 مسابقات المجموعتين على السبورة ({teamQuizzes.length})
                  </h2>
                  <span className="no-print text-xs font-bold text-slate-500">
                    سجل الجولات المحفوظة من صفحة مسابقة المجموعتين
                  </span>
                </div>

                {teamQuizzes.length === 0 ? (
                  <div className="p-8 text-center text-sm font-bold text-slate-400">
                    لا توجد مسابقات مجموعتين محفوظة بعد.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-right text-sm">
                      <thead className="bg-amber-50 text-xs font-black text-amber-950">
                        <tr>
                          <th className="px-4 py-3">عنوان المسابقة</th>
                          <th className="px-4 py-3">الشعبة</th>
                          <th className="px-4 py-3">المجموعة الأولى</th>
                          <th className="px-4 py-3">المجموعة الثانية</th>
                          <th className="px-4 py-3">الفائز</th>
                          <th className="px-4 py-3">التاريخ</th>
                          <th className="no-print px-4 py-3">طباعة وإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {teamQuizzes.map((q) => (
                          <tr
                            key={q.id}
                            className="border-t border-emerald-50 odd:bg-white even:bg-amber-50/20"
                          >
                            <td className="px-4 py-3 font-black text-mosque-deep">
                              {q.title}
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {q.classroom}
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {q.teamAName}:{" "}
                              <span className="font-black text-mosque-teal">
                                {q.scoreA}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {q.teamBName}:{" "}
                              <span className="font-black text-amber-700">
                                {q.scoreB}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-900">
                                🏆 {q.winner}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-slate-500">
                              {formatDateTimeAr(q.createdAt)}
                            </td>
                            <td className="no-print px-4 py-3">
                              <div className="flex flex-wrap gap-1.5">
                                <Link
                                  href={`/teacher/competitions/team-${q.id}`}
                                  className="rounded-xl bg-mosque-teal px-3 py-1.5 text-xs font-black text-white hover:bg-mosque-deep"
                                >
                                  🖨️ تقرير PDF
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleDeleteTeam(q.id, q.title)
                                  }
                                  className="rounded-xl border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-black text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
