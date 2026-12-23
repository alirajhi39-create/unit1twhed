"use client";

import { LessonIllustration } from "@/components/LessonIllustrations";
import {
  calcPointsForTries,
  randomPraise,
  randomRetry,
  shuffleArray,
  type LearnBlock,
  type StationSlide,
} from "@/lib/lesson-data";
import type { AppSettings } from "@/lib/settings";
import {
  getSlideSoundSlotKey,
  playCustomOrSynthEffect,
  speakNarration,
  stopAllAudio,
  type CustomSoundMeta,
} from "@/lib/sound-client";
import { useEffect, useState } from "react";

interface StationPlayerProps {
  station: StationSlide;
  stationNumber: number;
  totalStations: number;
  settings: AppSettings;
  customSounds: Record<string, CustomSoundMeta>;
  muted: boolean;
  isLast: boolean;
  presenterMode?: boolean;
  onComplete: (result: { points: number; tries: number; correct: boolean }) => void;
}

export function StationPlayer({
  station,
  stationNumber,
  totalStations,
  settings,
  customSounds,
  muted,
  isLast,
  presenterMode = false,
  onComplete,
}: StationPlayerProps) {
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(station.maxPoints);
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const customSlideText = settings.sound.customTexts?.[station.key]?.trim();
  const ttsText =
    customSlideText && customSlideText.length > 0
      ? customSlideText
      : station.tts || station.title;
  const hasCustomAudio = Boolean(customSounds[getSlideSoundSlotKey(station.key)]);

  useEffect(() => {
    setTries(0);
    setDone(false);
    setEarnedPoints(station.maxPoints);
    setFeedback(null);
    stopAllAudio();
    setIsSpeaking(false);

    if (settings.sound.autoPlay && !muted && (hasCustomAudio || settings.sound.tts)) {
      setIsSpeaking(true);
      speakNarration(station.key, ttsText, customSounds, {
        volume: settings.sound.volume,
        rate: settings.sound.rate,
        muted,
        ttsEnabled: settings.sound.tts || hasCustomAudio,
        onEnded: () => setIsSpeaking(false),
      });
    }
    return () => {
      stopAllAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key, station.maxPoints]);

  function playEffect(kind: "correct" | "wrong") {
    if (!settings.sound.effects) return;
    playCustomOrSynthEffect(kind, customSounds, settings.sound.volume, muted);
  }

  function handleSpeak(text: string) {
    if (isSpeaking) {
      stopAllAudio();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakNarration(station.key, text, customSounds, {
      volume: settings.sound.volume,
      rate: settings.sound.rate,
      muted,
      ttsEnabled: true,
      onEnded: () => setIsSpeaking(false),
    });
  }

  function markIncorrect(customMsg?: string) {
    setTries((prev) => prev + 1);
    setShakeTick((t) => t + 1);
    playEffect("wrong");
    setFeedback({
      tone: "err",
      text: customMsg ?? randomRetry(),
    });
  }

  function markSolved(customExplain?: string, forceFirstTry = false) {
    const finalTries = forceFirstTry ? 1 : tries + 1;
    const pts = calcPointsForTries(station.maxPoints, finalTries);
    setTries(finalTries);
    setEarnedPoints(pts);
    setDone(true);
    playEffect("correct");
    setFeedback({
      tone: "ok",
      text: customExplain ? `${randomPraise()} — ${customExplain}` : randomPraise(),
    });
  }

  return (
    <section
      key={`${station.key}-${shakeTick}`}
      className={`card animate-pop overflow-hidden p-5 sm:p-8 ${
        feedback?.tone === "err" && !done ? "animate-shake" : ""
      }`}
    >
      {/* Top Meta Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mosque-mint px-3.5 py-1 text-xs font-black text-mosque-deep sm:text-sm">
            <span>{station.icon}</span>
            <span>
              الشريحة {stationNumber} من {totalStations}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-black text-orange-900 sm:text-sm">
            📘 {station.lessonRef} • {station.page}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-800 sm:text-sm">
            🏅 {station.maxPoints} نقاط
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleSpeak(ttsText)}
          className={`px-3.5 py-1.5 text-xs sm:text-sm transition ${
            isSpeaking
              ? "rounded-2xl border-2 border-mosque-teal bg-mosque-teal font-black text-white shadow cursor-pointer"
              : "btn-ghost"
          }`}
        >
          {isSpeaking
            ? "⏹ إيقاف الصوت"
            : hasCustomAudio
              ? "🎙️ استمع بصوت المعلم"
              : "🔊 استمع للشريحة"}
        </button>
      </div>

      {/* Strategy Pill & Title */}
      <div className="mt-4 space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-black text-amber-900">
          🧠 {station.strategy}
        </span>
        <h2 className="font-amiri text-3xl font-bold text-mosque-deep sm:text-4xl">
          {station.title}
        </h2>
        <p className="text-sm font-bold text-slate-500 sm:text-base">
          {station.subtitle}
        </p>
      </div>

      {/* Slide Content Renderer */}
      <div className="mt-6">
        {station.type === "learn-check" && (
          <LearnCheckView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}

        {station.type === "order-items" && (
          <OrderItemsView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}

        {station.type === "textbook-fill" && (
          <TextbookFillView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}

        {station.type === "match-pairs" && (
          <MatchPairsView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}

        {station.type === "story-mcq" && (
          <StoryMcqView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}

        {station.type === "truefalse" && (
          <TrueFalseView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}

        {station.type === "multi-mcq" && (
          <MultiMcqView
            station={station}
            done={done}
            presenterMode={presenterMode}
            onWrong={markIncorrect}
            onSolved={markSolved}
          />
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mt-6 rounded-2xl border-2 px-5 py-3.5 text-base font-extrabold sm:text-lg ${
            feedback.tone === "ok"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-amber-300 bg-amber-50 text-amber-900"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Next / Finish Action */}
      {done && !presenterMode && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-5">
          <p className="text-sm font-black text-mosque-green sm:text-base">
            🌟 كسبتَ {earnedPoints} من {station.maxPoints} نقطة في هذه الشريحة!
          </p>
          <button
            type="button"
            onClick={() =>
              onComplete({
                points: earnedPoints,
                tries: Math.max(1, tries),
                correct: tries <= 1,
              })
            }
            className="btn-primary px-8 py-3.5 text-lg"
          >
            {isLast ? "🏆 عرض النتيجة والشهادة" : "الشَّرِيحَةُ التَّالِيَةُ ⬅"}
          </button>
        </div>
      )}
    </section>
  );
}

function renderBlock(block: LearnBlock, idx: number) {
  if (block.kind === "image") {
    return (
      <figure
        key={idx}
        className="overflow-hidden rounded-3xl border-2 border-emerald-100 bg-white shadow-sm"
      >
        <LessonIllustration
          scene={block.scene}
          alt={block.alt}
          className="w-full"
        />
        {block.caption && (
          <figcaption className="bg-mosque-mint/60 px-4 py-2.5 text-center text-sm font-extrabold text-mosque-deep">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.kind === "quote") {
    return (
      <div
        key={idx}
        className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-mosque-mint/40 p-6 text-center shadow-sm"
      >
        {block.speaker && (
          <p className="text-base font-extrabold text-slate-700 sm:text-lg">
            {block.speaker}
          </p>
        )}
        <p className="hadith-text mt-2 text-2xl font-bold text-mosque-deep sm:text-3xl">
          {block.text}
        </p>
        <p className="mt-3 inline-block rounded-full bg-white px-4 py-1 text-xs font-black text-slate-500 border border-amber-200">
          📚 {block.source}
        </p>
      </div>
    );
  }

  if (block.kind === "highlight") {
    return (
      <div
        key={idx}
        className="rounded-3xl border-2 border-mosque-teal/30 bg-mosque-mint/50 p-5"
      >
        <p className="inline-block rounded-xl bg-mosque-teal px-4 py-1.5 text-base font-black text-white">
          {block.title}
        </p>
        <p className="mt-3 text-lg font-extrabold leading-relaxed text-mosque-deep">
          {block.text}
        </p>
      </div>
    );
  }

  if (block.kind === "list") {
    return (
      <div
        key={idx}
        className="rounded-3xl border border-emerald-200 bg-white p-5 space-y-3"
      >
        {block.title && (
          <p className="text-lg font-black text-mosque-deep">{block.title}</p>
        )}
        <ul className="space-y-2.5">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="rounded-2xl bg-orange-50/60 border border-orange-100 px-4 py-3 text-base font-extrabold text-slate-800 sm:text-lg"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return null;
}

function LearnCheckView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "learn-check" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const q = station.checkQuestion;
  const [selected, setSelected] = useState<number | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<
    Array<{ text: string; origIdx: number }>
  >(() => q.options.map((text, origIdx) => ({ text, origIdx })));

  useEffect(() => {
    setSelected(null);
    setShuffledOptions(
      shuffleArray(q.options.map((text, origIdx) => ({ text, origIdx })))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key]);

  return (
    <div className="space-y-5">
      {station.blocks.map((b, i) => renderBlock(b, i))}

      <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-black text-mosque-deep sm:text-xl">
            ❓ {q.prompt}
          </p>
          {presenterMode && !done && (
            <button
              type="button"
              onClick={() => {
                setSelected(q.answer);
                onSolved(q.explain, true);
              }}
              className="btn-gold px-3 py-1.5 text-xs"
            >
              ✨ إظهار الإجابة
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {shuffledOptions.map((opt) => {
            const isChosen = selected === opt.origIdx;
            const isCorrect = opt.origIdx === q.answer;
            let cls =
              "border-emerald-200 bg-white text-slate-800 hover:border-mosque-teal hover:bg-mosque-mint/40";
            if (done && isCorrect) {
              cls = "border-emerald-500 bg-emerald-100 text-emerald-950";
            } else if (isChosen && !isCorrect) {
              cls = "border-rose-400 bg-rose-50 text-rose-900";
            }
            return (
              <button
                key={opt.origIdx}
                type="button"
                disabled={done}
                onClick={() => {
                  setSelected(opt.origIdx);
                  if (opt.origIdx === q.answer) {
                    onSolved(q.explain);
                  } else {
                    onWrong();
                  }
                }}
                className={`rounded-2xl border-2 px-4 py-3.5 text-right text-base font-black transition cursor-pointer sm:text-lg ${cls}`}
              >
                {opt.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OrderItemsView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "order-items" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>(station.task.items);

  useEffect(() => {
    setChosen([]);
    setPool(shuffleArray(station.task.items));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key]);

  function handleSelect(item: string) {
    if (done) return;
    const expected = station.task.items[chosen.length];
    if (item === expected) {
      const next = [...chosen, item];
      setChosen(next);
      if (next.length === station.task.items.length) {
        onSolved(station.success);
      }
    } else {
      onWrong("تَذَكَّرْ تَرْتِيبَ مَرَاتِبِ الدِّينِ الثَّلَاثِ: الإِسْلَامُ ثُمَّ الإِيمَانُ ثُمَّ الإِحْسَانُ!");
    }
  }

  return (
    <div className="space-y-5">
      {station.scene && (
        <div className="overflow-hidden rounded-3xl border-2 border-emerald-100 bg-white shadow-sm">
          <LessonIllustration
            scene={station.scene}
            alt={station.sceneAlt ?? station.title}
            className="w-full"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-extrabold text-slate-700">{station.prompt}</p>
        {presenterMode && !done && (
          <button
            type="button"
            onClick={() => {
              setChosen(station.task.items);
              onSolved(station.success, true);
            }}
            className="btn-gold px-3 py-1.5 text-xs"
          >
            ✨ إظهار الترتيب الصحيح
          </button>
        )}
      </div>

      <div className="rounded-3xl border-2 border-mosque-teal/30 bg-mosque-mint/40 p-5 sm:p-6">
        <p className="text-lg font-black text-mosque-deep">{station.task.label}</p>
        <p className="text-sm font-bold text-slate-600">{station.task.hint}</p>

        {/* Ordered Slots */}
        <div className="mt-4 flex min-h-20 flex-col gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-white p-4">
          {chosen.length === 0 ? (
            <span className="text-center text-sm font-bold text-slate-400">
              اضغط على البطاقات بالترتيب الصحيح لبناء الهرم من القاعدة إلى القمة...
            </span>
          ) : (
            chosen.map((c, idx) => (
              <div
                key={c}
                className="animate-pop flex items-center gap-3 rounded-xl bg-emerald-600 px-4 py-2.5 text-base font-black text-white shadow sm:text-lg"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-sm text-emerald-800">
                  {idx + 1}
                </span>
                <span>{c}</span>
              </div>
            ))
          )}
        </div>

        {/* Clickable Shuffled Pool */}
        {!done && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {pool.map((item) => {
              const used = chosen.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  disabled={used}
                  onClick={() => handleSelect(item)}
                  className={`rounded-2xl border-2 px-4 py-3 text-right text-sm font-black transition cursor-pointer sm:text-base ${
                    used
                      ? "border-slate-200 bg-slate-100 text-slate-300"
                      : "border-amber-300 bg-amber-50 text-mosque-deep shadow-sm hover:-translate-y-0.5 hover:bg-amber-100"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function TextbookFillView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "textbook-fill" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const [filled, setFilled] = useState<Record<number, string>>({});
  const [shuffledBank, setShuffledBank] = useState<string[]>(station.bank);

  useEffect(() => {
    setFilled({});
    setShuffledBank(shuffleArray(station.bank));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key]);

  const activeCardIdx = station.cards.findIndex((_, i) => !filled[i]);

  function handlePickWord(word: string) {
    if (done || activeCardIdx === -1) return;
    const targetCard = station.cards[activeCardIdx];
    const blankSeg = targetCard.segments.find(
      (s): s is { blank: string } => typeof s === "object" && "blank" in s
    );
    if (!blankSeg) return;

    if (word === blankSeg.blank) {
      const next = { ...filled, [activeCardIdx]: word };
      setFilled(next);
      if (Object.keys(next).length === station.cards.length) {
        onSolved(station.success);
      }
    } else {
      onWrong("رَاجِعْ تَعْرِيفَ المَرْتَبَةِ جَيِّداً وَاخْتَرِ الكَلِمَةَ المُنَاسِبَةَ!");
    }
  }

  return (
    <div className="space-y-5">
      {station.scene && (
        <div className="overflow-hidden rounded-3xl border-2 border-emerald-100 bg-white shadow-sm">
          <LessonIllustration
            scene={station.scene}
            alt={station.sceneAlt ?? station.title}
            className="h-56 sm:h-64 w-full"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-mosque-mint/60 px-4 py-3">
        <p className="text-sm font-black text-mosque-deep sm:text-base">
          ✍️ {station.prompt}
        </p>
        {presenterMode && !done && (
          <button
            type="button"
            onClick={() => {
              const all: Record<number, string> = {};
              station.cards.forEach((c, idx) => {
                const b = c.segments.find(
                  (s): s is { blank: string } =>
                    typeof s === "object" && "blank" in s
                );
                if (b) all[idx] = b.blank;
              });
              setFilled(all);
              onSolved(station.success, true);
            }}
            className="btn-gold px-3 py-1.5 text-xs"
          >
            ✨ إظهار الحل
          </button>
        )}
      </div>

      {/* Word Bank */}
      {!done && (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-mosque-teal/40 bg-white p-4">
          <span className="text-sm font-black text-slate-500">
            اضغط على المصطلح لإكمال الفراغ المضيء:
          </span>
          {shuffledBank.map((word) => {
            const used = Object.values(filled).includes(word);
            return (
              <button
                key={word}
                type="button"
                disabled={used}
                onClick={() => handlePickWord(word)}
                className={`rounded-2xl border-2 px-5 py-2.5 text-lg font-black transition cursor-pointer ${
                  used
                    ? "border-slate-200 bg-slate-100 text-slate-400 opacity-50"
                    : "border-mosque-gold bg-mosque-sand text-mosque-deep shadow hover:-translate-y-0.5 hover:bg-amber-200"
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>
      )}

      {/* Fill Cards */}
      <div className="space-y-4">
        {station.cards.map((card, idx) => {
          const isCurrent = idx === activeCardIdx && !done;
          const val = filled[idx];
          return (
            <div
              key={idx}
              className={`rounded-3xl border-2 bg-white p-5 transition ${
                isCurrent
                  ? "border-mosque-teal ring-4 ring-emerald-100"
                  : "border-emerald-100"
              }`}
            >
              <span className="inline-block rounded-full bg-mosque-teal px-3.5 py-1 text-xs font-black text-white">
                {card.badge}
              </span>

              <p className="mt-3 text-base font-black text-orange-800 sm:text-lg">
                {card.promptQuestion}
              </p>

              <p className="mt-2 flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-800">
                {card.segments.map((seg, sIdx) =>
                  typeof seg === "string" ? (
                    <span key={sIdx}>{seg}</span>
                  ) : (
                    <span
                      key={sIdx}
                      className={`inline-flex min-w-36 items-center justify-center rounded-xl border-2 px-4 py-1 text-lg font-black ${
                        val
                          ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                          : isCurrent
                            ? "animate-pulse border-mosque-gold bg-amber-50 text-amber-800"
                            : "border-slate-300 bg-slate-50 text-slate-400"
                      }`}
                    >
                      {val ?? "........................"}
                    </span>
                  )
                )}
              </p>

              <p className="mt-3 rounded-xl bg-amber-50/70 px-3.5 py-2 text-xs font-bold text-amber-900 sm:text-sm">
                💡 {card.note}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchPairsView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "match-pairs" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const [leftCards, setLeftCards] = useState(station.pairs);
  const [rightCards, setRightCards] = useState(station.pairs);
  const [activeId, setActiveId] = useState<string | null>(
    station.pairs[0]?.id ?? null
  );
  const [matched, setMatched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const shuffledL = shuffleArray(station.pairs);
    const shuffledR = shuffleArray(station.pairs);
    setLeftCards(shuffledL);
    setRightCards(shuffledR);
    setActiveId(shuffledL[0]?.id ?? null);
    setMatched({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key]);

  function handleSelectRight(targetId: string) {
    if (done || matched[targetId]) return;
    if (!activeId) {
      onWrong("اخْتَرْ بَطَاقَةً مِنَ العَمُودِ الأَيْمَنِ أَوَّلًا ثُمَّ طَابِقْهَا بِالمُنَاسِبِ!");
      return;
    }
    if (activeId === targetId) {
      const next = { ...matched, [targetId]: true };
      setMatched(next);
      const remaining = leftCards.find((p) => !next[p.id]);
      setActiveId(remaining ? remaining.id : null);
      if (Object.keys(next).length === station.pairs.length) {
        onSolved(station.success);
      }
    } else {
      onWrong("لَيْسَتْ هَذِهِ هِيَ المُطَابَقَةُ الصَّحِيحَةُ، تَأَمَّلْ مَعْنَى كُلِّ مَرْتَبَةٍ وَحَاوِلْ ثَانِيَةً!");
    }
  }

  return (
    <div className="space-y-5">
      {station.scene && (
        <div className="overflow-hidden rounded-3xl border-2 border-emerald-100 bg-white shadow-sm">
          <LessonIllustration
            scene={station.scene}
            alt={station.sceneAlt ?? station.title}
            className="w-full"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-extrabold text-slate-700">{station.prompt}</p>
        {presenterMode && !done && (
          <button
            type="button"
            onClick={() => {
              const all: Record<string, boolean> = {};
              station.pairs.forEach((p) => {
                all[p.id] = true;
              });
              setMatched(all);
              onSolved(station.success, true);
            }}
            className="btn-gold px-3 py-1.5 text-xs"
          >
            ✨ إظهار جميع المطابقات
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Right Column in RTL (Source Cards) */}
        <div className="space-y-2.5">
          <p className="text-center text-sm font-black text-mosque-deep">
            📌 {station.leftHeader}
          </p>
          {leftCards.map((pair) => {
            const isMatched = Boolean(matched[pair.id] || done);
            const isSelected = activeId === pair.id && !isMatched;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched}
                onClick={() => setActiveId(pair.id)}
                className={`w-full rounded-2xl border-2 p-3.5 text-right transition cursor-pointer ${
                  isMatched
                    ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                    : isSelected
                      ? "border-mosque-teal bg-amber-100 text-slate-900 ring-4 ring-emerald-100"
                      : "border-amber-200 bg-[#fff8ec] text-slate-800 hover:border-amber-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-black">{pair.leftTitle}</p>
                  {isMatched && <span>✅</span>}
                </div>
                {pair.leftSub && (
                  <p className="mt-0.5 text-xs font-bold text-slate-500">
                    {pair.leftSub}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Left Column in RTL (Target Cards) */}
        <div className="space-y-2.5">
          <p className="text-center text-sm font-black text-orange-800">
            🎯 {station.rightHeader}
          </p>
          {rightCards.map((card) => {
            const isMatched = Boolean(matched[card.id] || done);
            return (
              <button
                key={card.id}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectRight(card.id)}
                className={`w-full rounded-2xl border-2 p-3.5 text-right transition cursor-pointer ${
                  isMatched
                    ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                    : "border-emerald-200 bg-white text-slate-800 hover:-translate-y-0.5 hover:border-mosque-teal hover:bg-mosque-mint/40"
                }`}
              >
                <p className="text-sm font-black sm:text-base">
                  {card.rightTitle}
                </p>
                {card.rightSub && (
                  <p className="mt-0.5 text-xs font-bold text-slate-500">
                    {card.rightSub}
                  </p>
                )}
                {isMatched && (
                  <p className="mt-1.5 inline-block rounded-lg bg-emerald-600 px-2.5 py-0.5 text-xs font-black text-white">
                    🔗 {card.leftTitle}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StoryMcqView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "story-mcq" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<
    Array<{ text: string; origIdx: number }>
  >(() =>
    station.question.options.map((text, origIdx) => ({ text, origIdx }))
  );

  useEffect(() => {
    setSelected(null);
    setShuffledOptions(
      shuffleArray(
        station.question.options.map((text, origIdx) => ({ text, origIdx }))
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key]);

  return (
    <div className="space-y-5">
      <div className="grid items-center gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-3xl border-2 border-mosque-teal/30 bg-mosque-mint/40 p-5 sm:p-6">
          <span className="inline-block rounded-xl bg-mosque-teal px-4 py-1 text-sm font-black text-white">
            {station.badge}
          </span>
          <p className="mt-3 text-base font-extrabold leading-loose text-slate-800 sm:text-lg">
            {station.story}
          </p>
          <p className="mt-3 text-base font-black text-mosque-deep sm:text-lg">
            {station.questionPrompt}
          </p>
        </div>

        <div className="lg:col-span-2">
          <LessonIllustration
            scene={station.scene}
            alt={station.title}
            className="h-60 sm:h-64 w-full rounded-3xl border-2 border-emerald-100 shadow-md"
          />
        </div>
      </div>

      {presenterMode && !done && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setSelected(station.question.answer);
              onSolved(station.question.explain, true);
            }}
            className="btn-gold px-3 py-1.5 text-xs"
          >
            ✨ إظهار الإجابة المناسبة
          </button>
        </div>
      )}

      <div className="space-y-3">
        {shuffledOptions.map((opt) => {
          const isChosen = selected === opt.origIdx;
          const isCorrect = opt.origIdx === station.question.answer;
          let cls =
            "border-mosque-teal/30 bg-[#f0faf4] text-[#0b4a2d] hover:border-mosque-teal hover:bg-mosque-mint";
          if (done && isCorrect) {
            cls = "border-emerald-500 bg-emerald-100 text-emerald-950 shadow-md";
          } else if (isChosen && !isCorrect) {
            cls = "border-rose-400 bg-rose-50 text-rose-900";
          }

          return (
            <button
              key={opt.origIdx}
              type="button"
              disabled={done}
              onClick={() => {
                setSelected(opt.origIdx);
                if (opt.origIdx === station.question.answer) {
                  onSolved(station.question.explain);
                } else {
                  onWrong("تَذَكَّرْ آدَابَ التَّعَاوُنِ فِي المَجْمُوعَةِ وَأَرْكَانَ الإِيمَانِ السِّتَّةَ ثُمَّ حَاوِلْ مَرَّةً أُخْرَى!");
                }
              }}
              className={`flex w-full items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-right text-base font-black transition cursor-pointer sm:text-lg ${cls}`}
            >
              <span>{opt.text}</span>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-current text-sm">
                {done && isCorrect ? "✓" : isChosen && !isCorrect ? "✗" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TrueFalseView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "truefalse" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setAnswers({});
  }, [station.key]);

  function handleAnswer(idx: number, val: boolean) {
    if (done || answers[idx] !== undefined) return;
    const st = station.statements[idx];
    if (val === st.answer) {
      const next = { ...answers, [idx]: val };
      setAnswers(next);
      if (Object.keys(next).length === station.statements.length) {
        onSolved("أَتْقَنْتَ جَمِيعَ عِبَارَاتِ المُرَاجَعَةِ بِنَجَاحٍ بَاهِرٍ!");
      }
    } else {
      onWrong(st.explain);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-extrabold text-mosque-deep sm:text-lg">
          {station.prompt}
        </p>
        {presenterMode && !done && (
          <button
            type="button"
            onClick={() => {
              const all: Record<number, boolean> = {};
              station.statements.forEach((s, idx) => {
                all[idx] = s.answer;
              });
              setAnswers(all);
              onSolved("تم عرض الإجابات النموذجية للمراجعة!", true);
            }}
            className="btn-gold px-3 py-1.5 text-xs"
          >
            ✨ إظهار جميع الإشارات
          </button>
        )}
      </div>

      <div className="space-y-3">
        {station.statements.map((st, idx) => {
          const solved = answers[idx] !== undefined || done;
          return (
            <div
              key={idx}
              className={`rounded-2xl border-2 p-4 transition ${
                solved
                  ? "border-emerald-300 bg-emerald-50/50"
                  : "border-emerald-100 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-base font-black text-slate-800 sm:text-lg">
                  {st.text}
                </p>

                {solved ? (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-black ${
                      st.answer
                        ? "bg-emerald-600 text-white"
                        : "bg-rose-600 text-white"
                    }`}
                  >
                    {st.answer ? "✔ عبارة صحيحة" : "✘ عبارة خاطئة"}
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAnswer(idx, true)}
                      className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-2 text-base font-black text-emerald-800 transition hover:bg-emerald-600 hover:text-white cursor-pointer"
                    >
                      ✔ صح
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswer(idx, false)}
                      className="rounded-xl border-2 border-rose-300 bg-rose-50 px-4 py-2 text-base font-black text-rose-800 transition hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      ✘ خطأ
                    </button>
                  </div>
                )}
              </div>

              {solved && (
                <p className="mt-2 text-xs font-bold text-slate-600 sm:text-sm">
                  💡 {st.explain}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MultiMcqView({
  station,
  done,
  presenterMode,
  onWrong,
  onSolved,
}: {
  station: Extract<StationSlide, { type: "multi-mcq" }>;
  done: boolean;
  presenterMode: boolean;
  onWrong: (msg?: string) => void;
  onSolved: (explain?: string, forceFirst?: boolean) => void;
}) {
  const [solvedMap, setSolvedMap] = useState<Record<number, number>>({});
  const [wrongChoice, setWrongChoice] = useState<Record<number, number>>({});
  const [shuffledPerQ, setShuffledPerQ] = useState<
    Array<Array<{ text: string; origIdx: number }>>
  >(() =>
    station.questions.map((q) =>
      q.options.map((text, origIdx) => ({ text, origIdx }))
    )
  );

  useEffect(() => {
    setSolvedMap({});
    setWrongChoice({});
    setShuffledPerQ(
      station.questions.map((q) =>
        shuffleArray(q.options.map((text, origIdx) => ({ text, origIdx })))
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.key]);

  function pick(qIdx: number, origIdx: number) {
    if (done || solvedMap[qIdx] !== undefined) return;
    const q = station.questions[qIdx];
    if (origIdx === q.answer) {
      const next = { ...solvedMap, [qIdx]: origIdx };
      setSolvedMap(next);
      if (Object.keys(next).length === station.questions.length) {
        onSolved("مُبَارَكٌ! أَجَبْتَ عَنْ جَمِيعِ أَسْئِلَةِ الاخْتِبَارِ الخِتَامِيِّ لِلْوَحْدَةِ الثَّانِيَةِ.");
      }
    } else {
      setWrongChoice((prev) => ({ ...prev, [qIdx]: origIdx }));
      onWrong();
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-extrabold text-mosque-deep sm:text-lg">
          {station.prompt}
        </p>
        {presenterMode && !done && (
          <button
            type="button"
            onClick={() => {
              const all: Record<number, number> = {};
              station.questions.forEach((q, idx) => {
                all[idx] = q.answer;
              });
              setSolvedMap(all);
              onSolved("تم إظهار الحل النموذجي للاختبار الختامي!", true);
            }}
            className="btn-gold px-3 py-1.5 text-xs"
          >
            ✨ إظهار الحلول
          </button>
        )}
      </div>

      <div className="space-y-4">
        {station.questions.map((q, qIdx) => {
          const isSolved = solvedMap[qIdx] !== undefined || done;
          const opts =
            shuffledPerQ[qIdx] ??
            q.options.map((text, origIdx) => ({ text, origIdx }));
          return (
            <div
              key={qIdx}
              className={`rounded-2xl border-2 p-4 transition ${
                isSolved
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-emerald-100 bg-white"
              }`}
            >
              <p className="text-base font-black text-mosque-deep sm:text-lg">
                {q.prompt}
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {opts.map((opt) => {
                  const isCorrect = opt.origIdx === q.answer;
                  const isWrongPicked = wrongChoice[qIdx] === opt.origIdx;
                  let cls =
                    "border-emerald-200 bg-white text-slate-800 hover:border-mosque-teal hover:bg-mosque-mint/40";
                  if (isSolved && isCorrect) {
                    cls = "border-emerald-500 bg-emerald-100 text-emerald-950";
                  } else if (isWrongPicked && !isSolved) {
                    cls = "border-rose-400 bg-rose-50 text-rose-900";
                  }
                  return (
                    <button
                      key={opt.origIdx}
                      type="button"
                      disabled={isSolved}
                      onClick={() => pick(qIdx, opt.origIdx)}
                      className={`rounded-xl border-2 px-3.5 py-2.5 text-right text-sm font-black transition cursor-pointer sm:text-base ${cls}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
              {isSolved && (
                <p className="mt-2 text-xs font-bold text-emerald-800 sm:text-sm">
                  💡 {q.explain}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
