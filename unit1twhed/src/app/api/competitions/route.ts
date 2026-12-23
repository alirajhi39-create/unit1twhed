import { db, ensureSchema } from "@/db";
import {
  appSettings,
  competitionPlayers,
  competitions,
  teamQuizzes,
} from "@/db/schema";
import { COMPETITION_QUESTIONS, LESSON_SHORT_TITLE } from "@/lib/lesson-data";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { desc, eq, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

function generateCode(): string {
  const digits = "23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += digits[Math.floor(Math.random() * digits.length)];
  }
  return code;
}

export async function GET(req: Request) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const classroom = (searchParams.get("classroom") ?? "").trim();

    const compRows = classroom
      ? await db
          .select()
          .from(competitions)
          .where(eq(competitions.classroom, classroom))
          .orderBy(desc(competitions.createdAt))
      : await db
          .select()
          .from(competitions)
          .orderBy(desc(competitions.createdAt));

    const compIds = compRows.map((c) => c.id);
    const allPlayers =
      compIds.length > 0
        ? await db
            .select()
            .from(competitionPlayers)
            .where(inArray(competitionPlayers.competitionId, compIds))
        : [];

    const playersByComp = new Map<number, typeof allPlayers>();
    for (const p of allPlayers) {
      const list = playersByComp.get(p.competitionId) ?? [];
      list.push(p);
      playersByComp.set(p.competitionId, list);
    }

    const deviceCompetitions = compRows.map((c) => {
      const players = (playersByComp.get(c.id) ?? []).map((p) => {
        const entries = Object.values(p.answers ?? {});
        const correctCount = entries.filter((e) => e.correct).length;
        const times = entries
          .filter((e) => e.correct && typeof e.responseMs === "number")
          .map((e) => e.responseMs as number);
        const totalResponseMs = times.reduce((sum, ms) => sum + ms, 0);
        return {
          id: p.id,
          name: p.name,
          score: p.score,
          correctCount,
          totalResponseMs,
        };
      });

      players.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.totalResponseMs !== b.totalResponseMs) {
          return a.totalResponseMs - b.totalResponseMs;
        }
        return a.id - b.id;
      });

      return {
        id: c.id,
        kind: "device" as const,
        code: c.code,
        title: c.title || `مسابقة الأجهزة #${c.code}`,
        classroom: c.classroom || "الكل",
        status: c.status,
        questionIndex: c.questionIndex,
        totalQuestions: COMPETITION_QUESTIONS.length,
        durationSec: c.durationSec,
        playersCount: players.length,
        topThree: players.slice(0, 3),
        winnerName: players[0]?.name ?? null,
        winnerScore: players[0]?.score ?? 0,
        createdAt: c.createdAt.toISOString(),
        finishedAt: c.finishedAt ? c.finishedAt.toISOString() : null,
      };
    });

    const quizRows = classroom
      ? await db
          .select()
          .from(teamQuizzes)
          .where(eq(teamQuizzes.classroom, classroom))
          .orderBy(desc(teamQuizzes.createdAt))
      : await db
          .select()
          .from(teamQuizzes)
          .orderBy(desc(teamQuizzes.createdAt));

    const teamQuizzesList = quizRows.map((q) => ({
      id: q.id,
      kind: "team" as const,
      title: q.title || `مسابقة المجموعتين — ${LESSON_SHORT_TITLE}`,
      classroom: q.classroom || "الكل",
      teamAName: q.teamAName,
      teamBName: q.teamBName,
      scoreA: q.scoreA,
      scoreB: q.scoreB,
      winner: q.winner,
      totalQuestions: q.totalQuestions,
      durationSec: q.durationSec,
      createdAt: q.createdAt.toISOString(),
    }));

    return Response.json({
      ok: true,
      deviceCompetitions,
      teamQuizzes: teamQuizzesList,
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر جلب سجل المسابقات",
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
      classroom?: string;
      title?: string;
    };
    const classroom = (body.classroom ?? "").trim().slice(0, 40);
    const code = generateCode();
    const title =
      (body.title ?? "").trim().slice(0, 100) ||
      `مسابقة ${LESSON_SHORT_TITLE}${classroom ? " — " + classroom : ""}`;

    const settingsRows = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "lesson_settings"))
      .limit(1);
    const settings = settingsRows[0]
      ? normalizeSettings(settingsRows[0].value)
      : DEFAULT_SETTINGS;
    const durationSec = settings.competition.seconds || 20;

    await db.insert(competitions).values({
      code,
      title,
      classroom,
      status: "lobby",
      questionIndex: 0,
      durationSec,
    });

    return Response.json({ ok: true, code, title, durationSec });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر إنشاء المسابقة",
      },
      { status: 500 }
    );
  }
}
