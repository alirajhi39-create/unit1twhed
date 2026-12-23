import { db, ensureSchema } from "@/db";
import { appSettings, competitionPlayers, competitions } from "@/db/schema";
import { COMPETITION_QUESTIONS } from "@/lib/lesson-data";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

function csvCell(val: string | number): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { code } = await context.params;
    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format");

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
    const rawPlayers = await db
      .select()
      .from(competitionPlayers)
      .where(eq(competitionPlayers.competitionId, comp.id))
      .orderBy(asc(competitionPlayers.id));

    const settingsRow = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "lesson_settings"))
      .limit(1);
    const settings = settingsRow[0]
      ? normalizeSettings(settingsRow[0].value)
      : DEFAULT_SETTINGS;

    const players = rawPlayers
      .map((p) => {
        const answers = p.answers ?? {};
        const entries = Object.values(answers);
        const correctCount = entries.filter((e) => e.correct).length;
        const timedOutCount = entries.filter((e) => e.timedOut).length;
        const responseTimes = entries
          .filter((e) => e.correct && typeof e.responseMs === "number")
          .map((e) => e.responseMs as number);
        const totalResponseMs = responseTimes.reduce((sum, ms) => sum + ms, 0);
        const avgResponseMs =
          responseTimes.length > 0
            ? Math.round(totalResponseMs / responseTimes.length)
            : null;

        return {
          id: p.id,
          name: p.name,
          score: p.score,
          correctCount,
          timedOutCount,
          totalResponseMs,
          avgResponseMs,
          answers,
          joinedAt: p.joinedAt.toISOString(),
        };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.totalResponseMs !== b.totalResponseMs) {
          return a.totalResponseMs - b.totalResponseMs;
        }
        return a.id - b.id;
      });

    const questionBreakdown = COMPETITION_QUESTIONS.map((q, idx) => {
      const qKey = String(idx);
      let answeredCount = 0;
      let correctCount = 0;
      let timedOutCount = 0;
      let totalCorrectMs = 0;

      for (const p of players) {
        const ans = p.answers[qKey];
        if (ans !== undefined) {
          answeredCount++;
          if (ans.correct) {
            correctCount++;
            if (typeof ans.responseMs === "number") {
              totalCorrectMs += ans.responseMs;
            }
          } else if (ans.timedOut) {
            timedOutCount++;
          }
        }
      }

      return {
        index: idx + 1,
        id: q.id,
        prompt: q.prompt,
        page: q.page,
        correctOptionText: q.options[q.answer] ?? "",
        answeredCount,
        correctCount,
        wrongCount: Math.max(0, answeredCount - correctCount - timedOutCount),
        timedOutCount,
        accuracyPercent:
          players.length > 0
            ? Math.round((correctCount / players.length) * 100)
            : 0,
        avgCorrectMs:
          correctCount > 0 ? Math.round(totalCorrectMs / correctCount) : null,
      };
    });

    if (format === "csv") {
      const header = [
        "الترتيب",
        "اسم الطالب",
        "إجمالي النقاط",
        "الإجابات الصحيحة",
        "متوسط سرعة الإجابة (ث)",
        ...COMPETITION_QUESTIONS.map((q, i) => `س${i + 1}: ${q.prompt}`),
      ];
      const lines = [header.map(csvCell).join(",")];
      players.forEach((p, idx) => {
        const row = [
          idx + 1,
          p.name,
          p.score,
          `${p.correctCount}/${COMPETITION_QUESTIONS.length}`,
          p.avgResponseMs ? (p.avgResponseMs / 1000).toFixed(1) : "—",
          ...COMPETITION_QUESTIONS.map((_, i) => {
            const ans = p.answers[String(i)];
            if (!ans) return "لم يجب";
            if (ans.timedOut) return "انتهى الوقت (0)";
            return ans.correct ? `صح (+${ans.points})` : "خطأ (0)";
          }),
        ];
        lines.push(row.map(csvCell).join(","));
      });
      const csvContent = "\uFEFF" + lines.join("\r\n");
      return new Response(csvContent, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="competition-${comp.code}-report.csv"`,
        },
      });
    }

    return Response.json({
      ok: true,
      report: {
        id: comp.id,
        code: comp.code,
        title: comp.title || `مسابقة الأجهزة #${comp.code}`,
        classroom: comp.classroom || "الكل",
        status: comp.status,
        totalQuestions: COMPETITION_QUESTIONS.length,
        durationSec: comp.durationSec,
        createdAt: comp.createdAt.toISOString(),
        finishedAt: comp.finishedAt ? comp.finishedAt.toISOString() : null,
        players,
        questionBreakdown,
      },
      settings,
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "تعذر جلب تقرير المسابقة",
      },
      { status: 500 }
    );
  }
}
