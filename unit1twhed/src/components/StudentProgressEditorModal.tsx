"use client";

import {
  calcPercent,
  formatDateTimeAr,
  getGradeLabel,
  STATIONS,
} from "@/lib/lesson-data";
import { teacherFetch } from "@/lib/teacher-token";
import { useMemo, useState } from "react";

export interface ProgressAttemptResult {
  stationIndex: number;
  stationKey: string;
  stationTitle: string;
  icon: string;
  points: number;
  maxPoints: number;
  tries: number;
  correct: boolean;
}

export interface ProgressAttempt {
  id: number;
  score: number;
  maxScore: number;
  percent: number;
  startedAt: string;
  completedAt: string | null;
  durationSec: number;
  stationsDone: number;
  results: ProgressAttemptResult[];
}

export interface ProgressStudentRow {
  id: number;
  name: string;
  classroom: string;
  attempts: ProgressAttempt[];
}

interface SlideDraft {
  completed: boolean;
  points: number;
  tries: number;
}

function buildDraftFromAttempt(
  att: ProgressAttempt | null
): Record<string, SlideDraft> {
  const byKey = new Map(
    (att?.results ?? []).map((r) => [r.stationKey, r])
  );
  const draft: Record<string, SlideDraft> = {};
  for (const s of STATIONS) {
    const existing = byKey.get(s.key);
    draft[s.key] = existing
      ? {
          completed: true,
          points: existing.points,
          tries: existing.tries,
        }
      : {
          completed: false,
          points: s.maxPoints,
          tries: 1,
        };
  }
  return draft;
}

export function StudentProgressEditorModal({
  student,
  initialAttemptId,
  enabledSlideKeys,
  onClose,
  onSaved,
}: {
  student: ProgressStudentRow;
  initialAttemptId: number | null;
  enabledSlideKeys: string[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const defaultAtt =
    student.attempts.find((a) => a.id === initialAttemptId) ??
    student.attempts[0] ??
    null;

  const [selectedAttemptId, setSelectedAttemptId] = useState<number | null>(
    defaultAtt?.id ?? null
  );
  const [completed, setCompleted] = useState<boolean>(
    Boolean(defaultAtt?.completedAt)
  );
  const [durationSec, setDurationSec] = useState<number>(
    defaultAtt?.durationSec ?? 60
  );
  const [slidesDraft, setSlidesDraft] = useState<Record<string, SlideDraft>>(
    () => buildDraftFromAttempt(defaultAtt)
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const enabledSet = useMemo(() => new Set(enabledSlideKeys), [enabledSlideKeys]);

  const activeMaxScore = useMemo(() => {
    const active = STATIONS.filter((s) => enabledSet.has(s.key));
    const list = active.length > 0 ? active : STATIONS;
    return list.reduce((sum, s) => sum + s.maxPoints, 0);
  }, [enabledSet]);

  const selectedAttempt =
    student.attempts.find((a) => a.id === selectedAttemptId) ?? null;

  const currentMaxScore = selectedAttempt?.maxScore || activeMaxScore;

  const calculatedScore = useMemo(() => {
    let sum = 0;
    for (const s of STATIONS) {
      const d = slidesDraft[s.key];
      if (d?.completed) {
        sum += Math.max(0, Math.min(s.maxPoints, Math.round(d.points)));
      }
    }
    return sum;
  }, [slidesDraft]);

  const completedSlidesCount = useMemo(
    () => STATIONS.filter((s) => slidesDraft[s.key]?.completed).length,
    [slidesDraft]
  );

  const previewPercent = calcPercent(calculatedScore, currentMaxScore);

  function selectAttempt(att: ProgressAttempt | null) {
    setErr("");
    setSelectedAttemptId(att?.id ?? null);
    setCompleted(Boolean(att?.completedAt));
    setDurationSec(att?.durationSec ?? 60);
    setSlidesDraft(buildDraftFromAttempt(att));
  }

  function handleMarkAllFull() {
    const next: Record<string, SlideDraft> = {};
    for (const s of STATIONS) {
      const isActive = enabledSet.has(s.key);
      next[s.key] = {
        completed: isActive,
        points: s.maxPoints,
        tries: 1,
      };
    }
    setSlidesDraft(next);
    setCompleted(true);
  }

  function handleClearAll() {
    const next: Record<string, SlideDraft> = {};
    for (const s of STATIONS) {
      next[s.key] = {
        completed: false,
        points: s.maxPoints,
        tries: 1,
      };
    }
    setSlidesDraft(next);
    setCompleted(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");

    const stationsPayload = STATIONS.map((s) => {
      const d = slidesDraft[s.key];
      return {
        stationKey: s.key,
        completed: Boolean(d?.completed),
        points: d?.points ?? s.maxPoints,
        tries: d?.tries ?? 1,
      };
    });

    try {
      const url = selectedAttemptId
        ? `/api/teacher/attempts/${selectedAttemptId}`
        : "/api/teacher/attempts";
      const method = selectedAttemptId ? "PATCH" : "POST";
      const res = await teacherFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(selectedAttemptId ? {} : { studentId: student.id }),
          completed,
          durationSec,
          maxScore: currentMaxScore,
          stations: stationsPayload,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error ?? "تعذر حفظ التقدم");
      }
      onSaved();
      onClose();
    } catch (error) {
      setErr(
        error instanceof Error ? error.message : "حدث خطأ أثناء حفظ التقدم"
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAttempt() {
    if (!selectedAttemptId) return;
    if (
      !window.confirm(
        `هل تريد حذف المحاولة #${selectedAttemptId} للطالب «${student.name}»؟`
      )
    ) {
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const res = await teacherFetch(
        `/api/teacher/attempts/${selectedAttemptId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("تعذر حذف المحاولة");
      onSaved();
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "تعذر الحذف");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-5">
      <form
        onSubmit={handleSave}
        className="card flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden animate-pop"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 bg-mosque-mint/50 px-5 py-4">
          <div>
            <h3 className="text-xl font-black text-mosque-deep">
              🛠️ تعديل تقدم الطالب في الدرس
            </h3>
            <p className="text-xs font-bold text-slate-600">
              الطالب: <span className="font-black">{student.name}</span> •{" "}
              {student.classroom}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost px-3 py-1.5 text-xs"
          >
            ✕ إغلاق
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Attempt Switcher */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-mosque-deep">
                🎯 المحاولة المحددة:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => selectAttempt(null)}
                  className={`rounded-xl border px-3 py-1 text-xs font-black transition cursor-pointer ${
                    selectedAttemptId === null
                      ? "border-mosque-teal bg-mosque-teal text-white"
                      : "border-emerald-200 bg-white text-mosque-deep hover:bg-mosque-mint"
                  }`}
                >
                  ➕ محاولة جديدة
                </button>
                {selectedAttemptId !== null && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDeleteAttempt()}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-black text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    🗑️ حذف هذه المحاولة
                  </button>
                )}
              </div>
            </div>

            {student.attempts.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {student.attempts.map((att, idx) => {
                  const active = att.id === selectedAttemptId;
                  return (
                    <button
                      key={att.id}
                      type="button"
                      onClick={() => selectAttempt(att)}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                        active
                          ? "border-mosque-teal bg-mosque-mint text-mosque-deep"
                          : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"
                      }`}
                    >
                      المحاولة {student.attempts.length - idx} (#{att.id}) •{" "}
                      {att.score}/{att.maxScore} •{" "}
                      {att.completedAt ? "✅" : "⏳"} (
                      {formatDateTimeAr(att.startedAt)})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Status & Quick Actions */}
          <div className="grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-black text-mosque-deep">
                📌 حالة الإنجاز:
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCompleted(false)}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 text-xs font-black transition cursor-pointer ${
                    !completed
                      ? "border-amber-500 bg-amber-100 text-amber-950"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  ⏳ قيد التنفيذ
                </button>
                <button
                  type="button"
                  onClick={() => setCompleted(true)}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 text-xs font-black transition cursor-pointer ${
                    completed
                      ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  ✅ أكمل الدرس
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-black text-mosque-deep">
                ⏱️ المدة الزمنية (بالثواني):
              </label>
              <input
                type="number"
                min={0}
                max={7200}
                value={durationSec}
                onChange={(e) =>
                  setDurationSec(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3 py-1.5 text-sm font-black outline-none focus:border-mosque-teal"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleMarkAllFull}
                className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-black text-white hover:bg-emerald-700 cursor-pointer"
              >
                ✅ إكمال الشرائح المفعّلة بالدرجة الكاملة
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-black text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ↺ تصفير جميع الشرائح
              </button>
            </div>
          </div>

          {/* Per-Slide Checklist */}
          <div className="space-y-2.5">
            <p className="text-sm font-black text-mosque-deep">
              📑 الشرائح ({completedSlidesCount} من {STATIONS.length} منجزة):
            </p>

            {STATIONS.map((s, idx) => {
              const d = slidesDraft[s.key] ?? {
                completed: false,
                points: s.maxPoints,
                tries: 1,
              };
              const isEnabled = enabledSet.has(s.key);

              return (
                <div
                  key={s.key}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-3 transition ${
                    d.completed
                      ? "border-emerald-300 bg-emerald-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <label className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={d.completed}
                      onChange={(e) =>
                        setSlidesDraft((prev) => ({
                          ...prev,
                          [s.key]: {
                            ...d,
                            completed: e.target.checked,
                            points: e.target.checked
                              ? d.points || s.maxPoints
                              : d.points,
                          },
                        }))
                      }
                      className="h-5 w-5 accent-teal-600 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-slate-800">
                        {idx + 1}. {s.icon} {s.title}
                      </p>
                      <p className="text-[11px] font-bold text-slate-500">
                        {s.page} • الحد الأقصى: {s.maxPoints} نقطة
                        {!isEnabled ? " • (مخفية حالياً)" : ""}
                      </p>
                    </div>
                  </label>

                  {d.completed ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-slate-600">
                          النقاط:
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={s.maxPoints}
                          value={d.points}
                          onChange={(e) =>
                            setSlidesDraft((prev) => ({
                              ...prev,
                              [s.key]: {
                                ...d,
                                points: Math.max(
                                  0,
                                  Math.min(s.maxPoints, Number(e.target.value) || 0)
                                ),
                              },
                            }))
                          }
                          className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center text-xs font-black"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-slate-600">
                          محاولات:
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={d.tries}
                          onChange={(e) =>
                            setSlidesDraft((prev) => ({
                              ...prev,
                              [s.key]: {
                                ...d,
                                tries: Math.max(1, Number(e.target.value) || 1),
                              },
                            }))
                          }
                          className="w-14 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center text-xs font-black"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSlidesDraft((prev) => ({
                            ...prev,
                            [s.key]: {
                              completed: true,
                              points: s.maxPoints,
                              tries: 1,
                            },
                          }))
                        }
                        className="rounded-lg bg-mosque-mint px-2.5 py-1 text-[11px] font-black text-mosque-deep hover:bg-emerald-200 cursor-pointer"
                      >
                        كاملة ({s.maxPoints})
                      </button>
                    </div>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-400">
                      غير منجزة ⬜
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {err && (
            <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">
              ⚠️ {err}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 bg-white px-5 py-4">
          <div className="text-sm font-black text-mosque-deep">
            🏅 الإجمالي الجديد: {calculatedScore} / {currentMaxScore} (
            {previewPercent}% — {getGradeLabel(previewPercent)})
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost px-4 py-2 text-sm"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={busy}
              className="btn-primary px-6 py-2 text-sm"
            >
              {busy ? "⏳ جارٍ الحفظ..." : "💾 حفظ تقدم الطالب"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
