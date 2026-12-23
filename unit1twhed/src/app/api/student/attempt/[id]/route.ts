import { db, ensureSchema } from "@/db";
import { attempts, stationResults, students } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSchema();
    const { id } = await context.params;
    const attemptId = Number(id);
    if (!Number.isFinite(attemptId) || attemptId <= 0) {
      return Response.json(
        { ok: false, error: "محاولة غير صالحة" },
        { status: 400 }
      );
    }

    const attemptRows = await db
      .select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);

    if (!attemptRows[0]) {
      return Response.json(
        { ok: false, error: "المحاولة غير موجودة" },
        { status: 404 }
      );
    }

    const att = attemptRows[0];
    const studentRows = await db
      .select()
      .from(students)
      .where(eq(students.id, att.studentId))
      .limit(1);

    const results = await db
      .select()
      .from(stationResults)
      .where(eq(stationResults.attemptId, attemptId));

    const records: Record<
      string,
      { points: number; maxPoints: number; tries: number; correct: boolean }
    > = {};

    for (const r of results) {
      records[r.stationKey] = {
        points: r.points,
        maxPoints: r.maxPoints,
        tries: r.tries,
        correct: r.correct,
      };
    }

    return Response.json({
      ok: true,
      attempt: {
        id: att.id,
        studentName: studentRows[0]?.name ?? "",
        classroom: studentRows[0]?.classroom ?? "شعبة أ",
        score: att.score,
        maxScore: att.maxScore,
        completedAt: att.completedAt ? att.completedAt.getTime() : null,
        durationSec: att.durationSec,
        records,
      },
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر جلب تقدم المحاولة",
      },
      { status: 500 }
    );
  }
}
