import { db, ensureSchema } from "@/db";
import { appSettings, teamQuizzes } from "@/db/schema";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { id } = await context.params;
    const quizId = Number(id);
    if (!Number.isFinite(quizId) || quizId <= 0) {
      return Response.json({ ok: false, error: "معرّف غير صالح" }, { status: 400 });
    }

    const rows = await db
      .select()
      .from(teamQuizzes)
      .where(eq(teamQuizzes.id, quizId))
      .limit(1);

    if (!rows[0]) {
      return Response.json({ ok: false, error: "المسابقة غير موجودة" }, { status: 404 });
    }

    const settingsRow = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "lesson_settings"))
      .limit(1);
    const settings = settingsRow[0]
      ? normalizeSettings(settingsRow[0].value)
      : DEFAULT_SETTINGS;

    return Response.json({
      ok: true,
      quiz: {
        ...rows[0],
        createdAt: rows[0].createdAt.toISOString(),
      },
      settings,
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر جلب التقرير",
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
    const quizId = Number(id);
    if (!Number.isFinite(quizId) || quizId <= 0) {
      return Response.json({ ok: false, error: "معرّف غير صالح" }, { status: 400 });
    }

    await db.delete(teamQuizzes).where(eq(teamQuizzes.id, quizId));
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر الحذف",
      },
      { status: 500 }
    );
  }
}
