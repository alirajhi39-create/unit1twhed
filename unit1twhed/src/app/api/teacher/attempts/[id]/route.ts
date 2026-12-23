import { db, ensureSchema, pool } from "@/db";
import { attempts, stationResults, students } from "@/db/schema";
import { STATIONS } from "@/lib/lesson-data";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

interface StationProgressInput {
  stationKey: string;
  completed: boolean;
  points?: number;
  tries?: number;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { id } = await context.params;
    const attemptId = Number(id);
    if (!Number.isFinite(attemptId) || attemptId <= 0) {
      return Response.json(
        { ok: false, error: "رقم المحاولة غير صالح" },
        { status: 400 }
      );
    }

    const existingRows = await db
      .select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);

    if (!existingRows[0]) {
      return Response.json(
        { ok: false, error: "المحاولة غير موجودة" },
        { status: 404 }
      );
    }

    const existing = existingRows[0];
    const body = (await req.json().catch(() => ({}))) as {
      completed?: boolean;
      durationSec?: number;
      maxScore?: number;
      stations?: StationProgressInput[];
    };

    const stationMetaMap = new Map(
      STATIONS.map((s, idx) => [s.key, { ...s, idx }])
    );

    if (Array.isArray(body.stations)) {
      for (const item of body.stations) {
        const meta = stationMetaMap.get(item.stationKey);
        if (!meta) continue;

        if (!item.completed) {
          await db
            .delete(stationResults)
            .where(
              and(
                eq(stationResults.attemptId, attemptId),
                eq(stationResults.stationKey, meta.key)
              )
            );
        } else {
          const pts = Math.max(
            0,
            Math.min(
              meta.maxPoints,
              Math.round(Number(item.points ?? meta.maxPoints))
            )
          );
          const tries = Math.max(1, Math.round(Number(item.tries ?? 1)));
          const correct = tries === 1;

          await pool.query(
            `INSERT INTO station_results (attempt_id, station_index, station_key, station_title, icon, points, max_points, tries, correct)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (attempt_id, station_key)
             DO UPDATE SET
               station_index = EXCLUDED.station_index,
               station_title = EXCLUDED.station_title,
               icon = EXCLUDED.icon,
               points = EXCLUDED.points,
               max_points = EXCLUDED.max_points,
               tries = EXCLUDED.tries,
               correct = EXCLUDED.correct`,
            [
              attemptId,
              meta.idx,
              meta.key,
              meta.title,
              meta.icon,
              pts,
              meta.maxPoints,
              tries,
              correct,
            ]
          );
        }
      }
    }

    const updatedResults = await db
      .select()
      .from(stationResults)
      .where(eq(stationResults.attemptId, attemptId));

    const totalScore = updatedResults.reduce((sum, r) => sum + r.points, 0);
    const nextMaxScore =
      typeof body.maxScore === "number" && body.maxScore > 0
        ? Math.round(body.maxScore)
        : existing.maxScore;

    const nextDurationSec =
      typeof body.durationSec === "number" && Number.isFinite(body.durationSec)
        ? Math.max(0, Math.round(body.durationSec))
        : existing.durationSec;

    let nextCompletedAt: Date | null = existing.completedAt;
    if (typeof body.completed === "boolean") {
      nextCompletedAt = body.completed
        ? existing.completedAt ?? new Date()
        : null;
    }

    await db
      .update(attempts)
      .set({
        score: totalScore,
        maxScore: nextMaxScore,
        durationSec: nextDurationSec,
        completedAt: nextCompletedAt,
      })
      .where(eq(attempts.id, attemptId));

    await db
      .update(students)
      .set({ updatedAt: new Date() })
      .where(eq(students.id, existing.studentId));

    return Response.json({
      ok: true,
      score: totalScore,
      maxScore: nextMaxScore,
      completedAt: nextCompletedAt ? nextCompletedAt.toISOString() : null,
      stationsDone: updatedResults.length,
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر تعديل تقدم الطالب",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { id } = await context.params;
    const attemptId = Number(id);
    if (!Number.isFinite(attemptId) || attemptId <= 0) {
      return Response.json(
        { ok: false, error: "رقم المحاولة غير صالح" },
        { status: 400 }
      );
    }

    const deleted = await db
      .delete(attempts)
      .where(eq(attempts.id, attemptId))
      .returning({ studentId: attempts.studentId });

    if (!deleted[0]) {
      return Response.json(
        { ok: false, error: "المحاولة غير موجودة" },
        { status: 404 }
      );
    }

    await db
      .update(students)
      .set({ updatedAt: new Date() })
      .where(eq(students.id, deleted[0].studentId));

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر حذف المحاولة",
      },
      { status: 500 }
    );
  }
}
