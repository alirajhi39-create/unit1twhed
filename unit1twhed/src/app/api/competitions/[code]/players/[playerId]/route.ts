import { db, ensureSchema, pool } from "@/db";
import { competitionPlayers, competitions } from "@/db/schema";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ code: string; playerId: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { code, playerId } = await context.params;
    const pId = Number(playerId);
    if (!Number.isFinite(pId) || pId <= 0) {
      return Response.json(
        { ok: false, error: "معرّف الطالب غير صالح" },
        { status: 400 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as { name?: string };
    const name = (body.name ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (name.length < 2) {
      return Response.json(
        { ok: false, error: "يرجى إدخال اسم من حرفين على الأقل" },
        { status: 400 }
      );
    }

    const compRows = await db
      .select()
      .from(competitions)
      .where(eq(competitions.code, code))
      .limit(1);

    if (!compRows[0]) {
      return Response.json(
        { ok: false, error: "المسابقة غير موجودة" },
        { status: 404 }
      );
    }

    const updated = await db
      .update(competitionPlayers)
      .set({ name })
      .where(
        and(
          eq(competitionPlayers.id, pId),
          eq(competitionPlayers.competitionId, compRows[0].id)
        )
      )
      .returning({ id: competitionPlayers.id, name: competitionPlayers.name });

    if (!updated[0]) {
      return Response.json(
        { ok: false, error: "الطالب غير موجود في هذه المسابقة" },
        { status: 404 }
      );
    }

    return Response.json({ ok: true, player: updated[0] });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر تعديل اسم الطالب",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ code: string; playerId: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { code, playerId } = await context.params;
    const pId = Number(playerId);
    if (!Number.isFinite(pId) || pId <= 0) {
      return Response.json(
        { ok: false, error: "معرّف الطالب غير صالح" },
        { status: 400 }
      );
    }

    const compRows = await db
      .select()
      .from(competitions)
      .where(eq(competitions.code, code))
      .limit(1);

    if (!compRows[0]) {
      return Response.json(
        { ok: false, error: "المسابقة غير موجودة" },
        { status: 404 }
      );
    }

    const comp = compRows[0];
    const deleted = await db
      .delete(competitionPlayers)
      .where(
        and(
          eq(competitionPlayers.id, pId),
          eq(competitionPlayers.competitionId, comp.id)
        )
      )
      .returning({ id: competitionPlayers.id });

    if (!deleted[0]) {
      return Response.json(
        { ok: false, error: "الطالب غير موجود في هذه المسابقة" },
        { status: 404 }
      );
    }

    // If a duplicate/ghost player was removed mid-question, check if all remaining players have answered
    if (comp.status === "question") {
      const remaining = await db
        .select()
        .from(competitionPlayers)
        .where(eq(competitionPlayers.competitionId, comp.id));

      const qKey = String(comp.questionIndex);
      const allAnswered =
        remaining.length > 0 &&
        remaining.every((p) => p.answers && p.answers[qKey] !== undefined);

      if (allAnswered) {
        await pool.query(
          `UPDATE competitions
           SET status = 'reveal', reveal_started_at = NOW()
           WHERE id = $1 AND status = 'question' AND question_index = $2`,
          [comp.id, comp.questionIndex]
        );
      }
    }

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر حذف الطالب",
      },
      { status: 500 }
    );
  }
}
