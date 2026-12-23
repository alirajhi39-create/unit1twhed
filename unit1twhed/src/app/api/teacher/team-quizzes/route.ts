import { db, ensureSchema } from "@/db";
import { teamQuizzes, type TeamQuizQuestionLog } from "@/db/schema";
import { COMPETITION_QUESTIONS, LESSON_SHORT_TITLE } from "@/lib/lesson-data";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const classroom = (searchParams.get("classroom") ?? "").trim();

    const rows = classroom
      ? await db
          .select()
          .from(teamQuizzes)
          .where(eq(teamQuizzes.classroom, classroom))
          .orderBy(desc(teamQuizzes.createdAt))
      : await db
          .select()
          .from(teamQuizzes)
          .orderBy(desc(teamQuizzes.createdAt));

    return Response.json({
      ok: true,
      quizzes: rows.map((q) => ({
        ...q,
        createdAt: q.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر جلب مسابقات المجموعتين",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      classroom?: string;
      teamAName?: string;
      teamBName?: string;
      scoreA?: number;
      scoreB?: number;
      totalQuestions?: number;
      durationSec?: number;
      details?: TeamQuizQuestionLog[];
    };

    const teamAName = (body.teamAName ?? "المجموعة الأولى").trim().slice(0, 60) || "المجموعة الأولى";
    const teamBName = (body.teamBName ?? "المجموعة الثانية").trim().slice(0, 60) || "المجموعة الثانية";
    const scoreA = Math.max(0, Math.round(Number(body.scoreA ?? 0)));
    const scoreB = Math.max(0, Math.round(Number(body.scoreB ?? 0)));
    const classroom = (body.classroom ?? "").trim().slice(0, 40);
    const totalQuestions = Math.max(
      1,
      Math.round(Number(body.totalQuestions ?? COMPETITION_QUESTIONS.length))
    );
    const durationSec = Math.max(
      10,
      Math.round(Number(body.durationSec ?? 20))
    );
    const winner =
      scoreA > scoreB
        ? teamAName
        : scoreB > scoreA
          ? teamBName
          : "تعادل";
    const title =
      (body.title ?? "").trim().slice(0, 100) ||
      `مسابقة المجموعتين — ${LESSON_SHORT_TITLE}${classroom ? " (" + classroom + ")" : ""}`;

    const details = Array.isArray(body.details)
      ? body.details.slice(0, 50).map((d) => ({
          questionIndex: Number(d.questionIndex ?? 0),
          prompt: String(d.prompt ?? "").slice(0, 200),
          page: String(d.page ?? "").slice(0, 30),
          team: d.team === "B" ? ("B" as const) : ("A" as const),
          teamName: String(d.teamName ?? "").slice(0, 60),
          correct: Boolean(d.correct),
          timedOut: Boolean(d.timedOut),
          points: Math.max(0, Math.round(Number(d.points ?? 0))),
        }))
      : [];

    const inserted = await db
      .insert(teamQuizzes)
      .values({
        title,
        classroom,
        teamAName,
        teamBName,
        scoreA,
        scoreB,
        winner,
        totalQuestions,
        durationSec,
        details,
      })
      .returning();

    return Response.json({
      ok: true,
      quiz: {
        ...inserted[0],
        createdAt: inserted[0].createdAt.toISOString(),
      },
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر حفظ مسابقة المجموعتين",
      },
      { status: 500 }
    );
  }
}
