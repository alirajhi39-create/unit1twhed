"use client";

import {
  calcPercent,
  calcStars,
  formatDateGregorianAr,
  formatDateHijriAr,
  getGradeLabel,
  GRADE_TITLE,
  HERO_TITLE_BADGE,
  LESSON_NUMBER,
  LESSON_SHORT_TITLE,
  SUBJECT_TITLE,
} from "@/lib/lesson-data";

const STARS: Array<[number, number, number]> = [
  [75, 65, 1],
  [155, 42, 0.8],
  [245, 88, 0.75],
  [345, 44, 1],
  [455, 52, 0.85],
  [580, 62, 0.9],
  [685, 48, 1],
  [735, 115, 0.75],
  [62, 165, 0.7],
  [742, 215, 0.8],
];

export function MosqueHeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 560"
      className={className}
      role="img"
      aria-label="رسم توضيحي لهرم مراتب الدين الثلاث: الإسلام والإيمان والإحسان"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="t-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0fdfa" />
          <stop offset="55%" stopColor="#fffbf0" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="t-teal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14959c" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient id="t-deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#0b4f3f" />
        </linearGradient>
        <linearGradient id="t-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd56a" />
          <stop offset="100%" stopColor="#b77729" />
        </linearGradient>
      </defs>

      <rect width="800" height="560" rx="40" fill="url(#t-sky)" />

      {/* Decorative Islamic Arch */}
      <path
        d="M55 520 V200 A345 190 0 0 1 745 200 V520"
        fill="none"
        stroke="#14959c"
        strokeOpacity="0.16"
        strokeWidth="4"
      />

      {/* Twinkling Stars */}
      {STARS.map(([x, y, s], i) => {
        const r = 9 * s;
        const d = `M${x} ${y - r} L${x + 0.3 * r} ${y - 0.3 * r} L${x + r} ${y} L${x + 0.3 * r} ${y + 0.3 * r} L${x} ${y + r} L${x - 0.3 * r} ${y + 0.3 * r} L${x - r} ${y} L${x - 0.3 * r} ${y - 0.3 * r} Z`;
        return (
          <path key={i} d={d} fill="#d49b1f">
            <animate
              attributeName="opacity"
              values="0.35;1;0.35"
              dur="2.8s"
              begin={`${(i % 5) * 0.45}s`}
              repeatCount="indefinite"
            />
          </path>
        );
      })}

      {/* Glowing Sun / Light at Top */}
      <circle cx="400" cy="85" r="46" fill="#fde68a" opacity="0.55" />
      <circle cx="400" cy="85" r="28" fill="url(#t-gold)" />

      {/* Hanging Decorative Lanterns */}
      {[120, 680].map((lx) => (
        <g key={lx}>
          <line x1={lx} y1="0" x2={lx} y2="75" stroke="#b77729" strokeWidth="3" />
          <rect x={lx - 14} y="75" width="28" height="10" rx="4" fill="#b77729" />
          <path d={`M${lx - 24} 85 H${lx + 24} L${lx + 18} 150 H${lx - 18} Z`} fill="url(#t-teal)" />
          <rect x={lx - 8} y="96" width="16" height="42" rx="8" fill="#fef3c7" />
          <rect x={lx - 16} y="150" width="32" height="10" rx="4" fill="#b77729" />
        </g>
      ))}

      {/* Grand Three-Tier Pyramid of Maratib Al-Din */}
      {/* Tier 3 (Peak): الإحسان */}
      <polygon
        points="400,125 498,235 302,235"
        fill="url(#t-gold)"
        stroke="#ffffff"
        strokeWidth="4"
      />
      <text
        x="400"
        y="206"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="30"
        fontWeight="900"
        fontFamily="Amiri, Cairo, serif"
      >
        ٣. الإِحْسَانُ
      </text>

      {/* Tier 2 (Middle): الإيمان */}
      <polygon
        points="286,248 514,248 594,348 206,348"
        fill="url(#t-teal)"
        stroke="#ffffff"
        strokeWidth="4"
      />
      <text
        x="400"
        y="310"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="34"
        fontWeight="900"
        fontFamily="Amiri, Cairo, serif"
      >
        ٢. الإِيمَانُ (٦ أَرْكَانٍ)
      </text>

      {/* Tier 1 (Base): الإسلام */}
      <polygon
        points="190,361 610,361 698,465 102,465"
        fill="url(#t-deep)"
        stroke="#ffffff"
        strokeWidth="4"
      />
      <text
        x="400"
        y="428"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="36"
        fontWeight="900"
        fontFamily="Amiri, Cairo, serif"
      >
        ١. الإِسْلَامُ (٥ أَرْكَانٍ)
      </text>

      {/* Bottom Banner Pill */}
      <rect x="175" y="488" width="450" height="44" rx="22" fill="#ffffff" stroke="#14959c" strokeWidth="2.5" />
      <text
        x="400"
        y="516"
        textAnchor="middle"
        fill="#0b4f3f"
        fontSize="19"
        fontWeight="900"
        fontFamily="Cairo, Tahoma, sans-serif"
      >
        مَرَاتِبُ الدِّينِ ثَلَاثٌ: الإِسْلَامُ ◀ الإِيمَانُ ◀ الإِحْسَانُ
      </text>
    </svg>
  );
}

export function MosqueCertificate({
  name,
  classroom,
  score,
  maxScore,
  date,
  schoolName,
  teacherName,
}: {
  name: string;
  classroom: string;
  score: number;
  maxScore: number;
  date: Date;
  schoolName: string;
  teacherName: string;
}) {
  const percent = calcPercent(score, maxScore);
  const stars = calcStars(score, maxScore);
  const hijri = formatDateHijriAr(date);
  const gregorian = formatDateGregorianAr(date);

  return (
    <div id="certificate-wrap" className="w-full">
      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 8mm; }
          #certificate-wrap { width: 272mm !important; max-width: 272mm !important; margin: 0 auto !important; }
          #certificate { box-shadow: none !important; }
        }
      `}</style>

      <div
        id="certificate"
        dir="rtl"
        className="relative mx-auto aspect-[1.414/1] w-full overflow-hidden rounded-3xl border-8 border-[#d49b1f] bg-[#fffbf2] text-[#0b4f3f] shadow-2xl"
        style={{
          printColorAdjust: "exact",
          WebkitPrintColorAdjust: "exact",
        }}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="tawhid-cert-geo"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#d49b1f"
                strokeOpacity="0.22"
                strokeWidth="1.2"
              >
                <rect x="16" y="16" width="32" height="32" />
                <rect
                  x="16"
                  y="16"
                  width="32"
                  height="32"
                  transform="rotate(45 32 32)"
                />
                <circle cx="32" cy="32" r="6" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#tawhid-cert-geo)" />
        </svg>

        <div className="pointer-events-none absolute inset-3 rounded-2xl border-2 border-[#d49b1f]" />
        <div className="pointer-events-none absolute inset-5 rounded-xl border border-[#0f766e]/40" />

        <div className="relative z-10 flex h-full flex-col items-center justify-between px-8 py-6 text-center sm:px-14 sm:py-10">
          <div>
            <p className="text-base font-black text-[#0f766e] sm:text-xl">
              🕌 {schoolName}
            </p>
            <p className="text-xs font-bold text-slate-500 sm:text-sm">
              {SUBJECT_TITLE} • {GRADE_TITLE}
            </p>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <h2 className="font-amiri text-3xl font-bold text-[#b77729] sm:text-5xl">
              شَهَادَةُ شُكْرٍ وَتَقْدِيرٍ
            </h2>
            <p className="text-sm font-bold text-[#0b4f3f] sm:text-lg">
              تَفْخَرُ إِدَارَةُ المَدْرَسَةِ وَمُعَلِّمُ المَادَّةِ بِتَكْرِيمِ الطَّالِبِ:
            </p>
            <p className="mx-auto inline-block rounded-2xl border-2 border-[#d49b1f]/60 bg-white/90 px-8 py-2 font-amiri text-2xl font-bold text-[#0b4f3f] shadow-sm sm:text-4xl">
              {name || "بطل مراتب الدين"}
            </p>
            <p className="text-xs font-extrabold text-slate-600 sm:text-base">
              الشعبة: <span className="text-[#0f766e]">{classroom}</span> • لإتقانه
              الدرس ({LESSON_NUMBER}):{" "}
              <span className="font-black text-[#0b4f3f]">
                «{LESSON_SHORT_TITLE}»
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full bg-[#e6f7f5] px-4 py-1.5 text-xs font-black text-[#0b4f3f] sm:text-base">
              🏅 اللقب: {HERO_TITLE_BADGE}
            </span>
            <span className="rounded-full bg-[#fef3db] px-4 py-1.5 text-xs font-black text-[#92600e] sm:text-base">
              📊 النتيجة: {score} / {maxScore} ({percent}% —{" "}
              {getGradeLabel(percent)})
            </span>
            <span className="text-lg sm:text-2xl">{"⭐".repeat(stars)}</span>
          </div>

          <div className="flex w-full items-end justify-between border-t border-[#d49b1f]/30 pt-3 text-xs font-bold text-slate-600 sm:text-sm">
            <div className="text-right">
              <p>📅 التاريخ الهجري: {hijri}</p>
              <p>🗓️ الموافق: {gregorian}</p>
            </div>
            <div className="text-left">
              <p className="font-black text-[#0b4f3f]">إشراف المعلم</p>
              <p className="text-[#0f766e]">{teacherName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
