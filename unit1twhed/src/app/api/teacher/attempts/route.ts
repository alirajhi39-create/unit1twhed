import { db, ensureSchema, pool } from "@/db";
import { attempts, stationResults, students } from "@/db/schema";
import { STATIONS, TOTAL_MAX_SCORE } from "@/lib/lesson-data";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

interface StationProgressInput {
  stationKey: string;
  completed: boolean;
  points?: number;
  tries?: number;
}

export async function POST(req: Request) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const body = (await req.json().catch(() => ({}))) as {
      studentId?: number;
      completed?: boolean;
      durationSec?: number;
      maxScore?: number;
      stations?: StationProgressInput[];
    };

    const studentId = Number(body.studentId);
    if (!Number.isFinite(studentId) || studentId <= 0) {
      return Response.json(
        { ok: false, error: "معرّف الطالب غير صالح" },
        { status: 400 }
      );
    }

    const stRows = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId))
      .limit(1);

    if (!stRows[0]) {
      return Response.json(
        { ok: false, error: "الطالب غير موجود" },
        { status: 404 }
      );
    }

    const maxScore =
      typeof body.maxScore === "number" && body.maxScore > 0
        ? Math.round(body.maxScore)
        : TOTAL_MAX_SCORE;
    const durationSec = Math.max(0, Math.round(Number(body.durationSec ?? 0)));
    const completed = Boolean(body.completed);

    const inserted = await db
      .insert(attempts)
      .values({
        studentId,
        score: 0,
        maxScore,
        startedAt: new Date(),
        completedAt: completed ? new Date() : null,
        durationSec,
      })
      .returning({ id: attempts.id });

    const attemptId = inserted[0].id;
    const stationMap = new Map(STATIONS.map((s, idx) => [s.key, { ...s, idx }]));
    let totalScore = 0;

    if (Array.isArray(body.stations)) {
      for (const item of body.stations) {
        if (!item.completed) continue;
        const meta = stationMap.get(item.stationKey);
        if (!meta) continue;
        const pts = Math.max(
          0,
          Math.min(meta.maxPoints, Math.round(Number(item.points ?? meta.maxPoints)))
        );
        const tries = Math.max(1, Math.round(Number(item.tries ?? 1)));
        const correct = tries === 1;
        totalScore += pts;

        await pool.query(
          `INSERT INTO station_results (attempt_id, station_index, station_key, station_title, icon, points, max_points, tries, correct)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (attempt_id, station_key)
           DO UPDATE SET
             points = EXCLUDED.points,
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

    await db
      .update(attempts)
      .set({ score: totalScore })
      .where(eq(attempts.id, attemptId));

    await db
      .update(students)
      .set({ updatedAt: new Date() })
      .where(eq(students.id, studentId));

    const savedRows = await db
      .select()
      .from(stationResults)
      .where(eq(stationResults.attemptId, attemptId));

    return Response.json({
      ok: true,
      attemptId,
      score: totalScore,
      stationsDone: savedRows.length,
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر إنشاء محاولة للطالب",
      },
      { status: 500 }
    );
  }
}
