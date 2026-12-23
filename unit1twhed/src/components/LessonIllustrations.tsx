"use client";

import type { LessonSceneId as PhotoSceneId } from "@/lib/lesson-images";

export type LessonSceneId =
  | PhotoSceneId
  | "maratib-pyramid"
  | "islam-pillars"
  | "iman-pillars"
  | "ihsan-rank";

const PHOTO_SCENES = new Set<string>([
  "tawhid-group-pyramid",
  "tawhid-cooperative-circle",
]);

export function LessonIllustration({
  scene,
  alt,
  className = "",
}: {
  scene: LessonSceneId;
  alt: string;
  className?: string;
}) {
  if (PHOTO_SCENES.has(scene)) {
    return (
      <div
        className={`overflow-hidden bg-[#f0fdfa] flex items-center justify-center ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/scene-image/${scene}`}
          alt={alt}
          loading="eager"
          decoding="async"
          className="h-full max-h-80 w-full object-cover"
        />
      </div>
    );
  }

  switch (scene) {
    case "maratib-pyramid":
      return <MaratibPyramidSvg alt={alt} className={className} />;
    case "islam-pillars":
      return <IslamPillarsSvg alt={alt} className={className} />;
    case "iman-pillars":
      return <ImanPillarsSvg alt={alt} className={className} />;
    case "ihsan-rank":
      return <IhsanRankSvg alt={alt} className={className} />;
    default:
      return null;
  }
}

/* ص 14: هرم مراتب الدين الثلاث (الإسلام ← الإيمان ← الإحسان) */
function MaratibPyramidSvg({
  alt,
  className,
}: {
  alt: string;
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 760 340"
      role="img"
      aria-label={alt}
      className={`w-full bg-[#fffdf8] ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="p-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b77729" />
        </linearGradient>
        <linearGradient id="p-mid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#14959c" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient id="p-base" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#0b4f3f" />
        </linearGradient>
      </defs>

      <rect x="12" y="12" width="736" height="316" rx="26" fill="#fffaf3" stroke="#99f6e4" strokeWidth="2.5" />

      <text x="380" y="44" textAnchor="middle" fill="#0b4f3f" fontSize="19" fontWeight="900">
        هَرَمُ مَرَاتِبِ الدِّينِ الثَّلَاثِ (ص ١٤)
      </text>

      {/* Top Tier: الإحسان */}
      <polygon points="380,62 465,142 295,142" fill="url(#p-top)" stroke="#ffffff" strokeWidth="3" />
      <text x="380" y="122" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">
        ٣. الإِحْسَانُ
      </text>

      {/* Middle Tier: الإيمان */}
      <polygon points="285,150 475,150 545,225 215,225" fill="url(#p-mid)" stroke="#ffffff" strokeWidth="3" />
      <text x="380" y="196" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="900">
        ٢. الإِيمَانُ
      </text>

      {/* Base Tier: الإسلام */}
      <polygon points="205,233 555,233 630,308 130,308" fill="url(#p-base)" stroke="#ffffff" strokeWidth="3" />
      <text x="380" y="280" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">
        ١. الإِسْلَامُ
      </text>

      {/* Side Annotation Pills */}
      <rect x="30" y="90" width="175" height="38" rx="19" fill="#fef3c7" stroke="#d49b1f" strokeWidth="1.5" />
      <text x="117" y="114" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="900">
        ✨ أعلى المراتب وأكملها
      </text>

      <rect x="555" y="168" width="175" height="38" rx="19" fill="#e6f7f5" stroke="#14959c" strokeWidth="1.5" />
      <text x="642" y="192" textAnchor="middle" fill="#0b4f3f" fontSize="13" fontWeight="900">
        ❤️ أركانه الستة في القلب
      </text>

      <rect x="30" y="250" width="150" height="38" rx="19" fill="#e6f7f5" stroke="#0f766e" strokeWidth="1.5" />
      <text x="105" y="274" textAnchor="middle" fill="#0b4f3f" fontSize="13" fontWeight="900">
        🕌 القاعدة وأركانه ٥
      </text>
    </svg>
  );
}

/* ص 15: بطاقة أركان الإسلام الخمسة */
function IslamPillarsSvg({
  alt,
  className,
}: {
  alt: string;
  className: string;
}) {
  const pillars = [
    { num: "١", icon: "☝️", text: "الشَّهَادَتَانِ", sub: "لا إله إلا الله ومحمد ﷺ رسول الله", x: 632 },
    { num: "٢", icon: "🧎", text: "إِقَامُ الصَّلَاةِ", sub: "خمس صلوات كل يوم", x: 506 },
    { num: "٣", icon: "🤝", text: "إِيتَاءُ الزَّكَاةِ", sub: "مواساة للفقراء والمحتاجين", x: 380 },
    { num: "٤", icon: "🌙", text: "صَوْمُ رَمَضَانَ", sub: "ترك المفطرات من الفجر للمغرب", x: 254 },
    { num: "٥", icon: "🕋", text: "حَجُّ الْبَيْتِ", sub: "لمن استطاع إليه سبيلاً", x: 128 },
  ];

  return (
    <svg
      viewBox="0 0 760 225"
      role="img"
      aria-label={alt}
      className={`w-full bg-[#fffdf8] ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="12" y="12" width="736" height="201" rx="22" fill="#ffffff" stroke="#99f6e4" strokeWidth="2.5" />
      <text x="380" y="42" textAnchor="middle" fill="#0b4f3f" fontSize="18" fontWeight="900">
        المَرْتَبَةُ الأُولَى: الإِسْلَامُ وَأَرْكَانُهُ الخَمْسَةُ (ص ١٥)
      </text>

      {pillars.map((p) => (
        <g key={p.num}>
          <rect x={p.x - 56} y="62" width="112" height="134" rx="16" fill="#f0fdfa" stroke="#14959c" strokeWidth="2" />
          <circle cx={p.x} cy="62" r="14" fill="#b77729" />
          <text x={p.x} y="67" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
            {p.num}
          </text>
          <text x={p.x} y="102" textAnchor="middle" fontSize="26">
            {p.icon}
          </text>
          <text x={p.x} y="134" textAnchor="middle" fill="#0b4f3f" fontSize="13.5" fontWeight="900">
            {p.text}
          </text>
          <text x={p.x} y="162" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">
            {p.sub.slice(0, 18)}
          </text>
          <text x={p.x} y="178" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800">
            {p.sub.slice(18)}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ص 15: بطاقة أركان الإيمان الستة */
function ImanPillarsSvg({
  alt,
  className,
}: {
  alt: string;
  className: string;
}) {
  const items = [
    { num: "١", icon: "✨", title: "الإِيمَانُ بِاللَّهِ", x: 635, y: 100 },
    { num: "٢", icon: "🕊️", title: "وَمَلَائِكَتِهِ", x: 380, y: 100 },
    { num: "٣", icon: "📖", title: "وَكُتُبِهِ", x: 125, y: 100 },
    { num: "٤", icon: "📜", title: "وَرُسُلِهِ", x: 635, y: 175 },
    { num: "٥", icon: "⚖️", title: "وَالْيَوْمِ الآخِرِ", x: 380, y: 175 },
    { num: "٦", icon: "🌿", title: "وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ", x: 125, y: 175 },
  ];

  return (
    <svg
      viewBox="0 0 760 225"
      role="img"
      aria-label={alt}
      className={`w-full bg-[#fffdf8] ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="12" y="12" width="736" height="201" rx="22" fill="#ffffff" stroke="#fde68a" strokeWidth="2.5" />
      <text x="380" y="42" textAnchor="middle" fill="#b77729" fontSize="18" fontWeight="900">
        المَرْتَبَةُ الثَّانِيَةُ: الإِيمَانُ وَأَرْكَانُهُ السِّتَّةُ (ص ١٥)
      </text>

      {items.map((it) => (
        <g key={it.num}>
          <rect x={it.x - 108} y={it.y - 28} width="216" height="54" rx="14" fill="#fffbeb" stroke="#d49b1f" strokeWidth="2" />
          <text x={it.x} y={it.y + 4} textAnchor="middle" fill="#0b4f3f" fontSize="15" fontWeight="900">
            {it.icon} {it.num}. {it.title}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ص 15: بطاقة مرتبة الإحسان */
function IhsanRankSvg({
  alt,
  className,
}: {
  alt: string;
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 760 190"
      role="img"
      aria-label={alt}
      className={`w-full bg-[#fffdf8] ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="12" y="12" width="736" height="166" rx="22" fill="#fffaf0" stroke="#b77729" strokeWidth="2.5" />
      <text x="380" y="48" textAnchor="middle" fill="#b77729" fontSize="18" fontWeight="900">
        🌟 المَرْتَبَةُ الثَّالِثَةُ: الإِحْسَانُ (ص ١٥)
      </text>
      <rect x="60" y="68" width="640" height="72" rx="18" fill="#ffffff" stroke="#14959c" strokeWidth="2" />
      <text x="380" y="112" textAnchor="middle" fill="#0b4f3f" fontSize="22" fontWeight="900" fontFamily="Amiri, Cairo, serif">
        « أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا »
      </text>
    </svg>
  );
}
