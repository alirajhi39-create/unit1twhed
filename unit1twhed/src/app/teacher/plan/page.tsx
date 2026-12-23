"use client";

import {
  DEFAULT_SCHOOL_NAME,
  GRADE_TITLE,
  HERO_TITLE_BADGE,
  LESSON_NUMBER,
  LESSON_TITLE,
  PAGES_RANGE,
  STATIONS,
  SUBJECT_TITLE,
  TEACHING_STRATEGIES,
} from "@/lib/lesson-data";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TeacherLessonPlanPage() {
  const [schoolName, setSchoolName] = useState(DEFAULT_SCHOOL_NAME);
  const [teacherName, setTeacherName] = useState(DEFAULT_SETTINGS.teacherName);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          const norm = normalizeSettings(d.settings);
          setSchoolName(norm.schoolName);
          setTeacherName(norm.teacherName);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="no-print mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/teacher" className="btn-ghost text-sm">
          ↩ العودة إلى لوحة المعلم
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary px-6 py-2.5"
        >
          🖨️ طباعة خطة الدرس / حفظ PDF
        </button>
      </div>

      <article className="card mx-auto max-w-5xl space-y-6 p-6 sm:p-10">
        <header className="border-b-2 border-mosque-teal pb-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black text-mosque-teal">
                🕌 المملكة العربية السعودية • وزارة التعليم • {schoolName}
              </p>
              <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep sm:text-4xl">
                خطة تحضير درس تفاعلي: {LESSON_TITLE}
              </h1>
            </div>
            <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-xs font-black text-mosque-deep">
              <p>المادة: {SUBJECT_TITLE}</p>
              <p>الصف: {GRADE_TITLE}</p>
              <p>
                الوحدة الأولى • الدرس الأول ({LESSON_NUMBER}) • ص {PAGES_RANGE}
              </p>
              <p>إعداد: {teacherName}</p>
            </div>
          </div>
        </header>

        {/* Objectives */}
        <section className="print-break-inside-avoid space-y-2">
          <h2 className="text-xl font-black text-mosque-deep">
            🎯 أولاً: الأهداف السلوكية المتوقعة (أن يكون الطالب قادراً على أن):
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 text-sm font-bold text-slate-700">
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ١. يذكر مراتب دين الإسلام الثلاث بالترتيب: الإسلام، الإيمان،
              الإحسان.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٢. يرسم هرم مراتب الدين الثلاث مع مجموعته ويعرضه أمام المعلم
              (نشاط ١ ص ١٤).
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٣. يوضّح المراد بالإسلام ويعدد أركانه الخمسة بدقة (ص ١٥).
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٤. يوضّح المراد بالإيمان ويعدد أركانه الستة: بالله، وملائكته،
              وكتبه، ورسله، واليوم الآخر، والقدر خيره وشره.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٥. يعرّف الإحسان («أن نعبد الله كأننا نراه، فإن لم نكن نراه فإنه
              يرانا») ويستشعر مراقبة الله تعالى.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٦. يتعاون مع زملائه في التسميع الجماعي وتصحيح الأخطاء بكل سرور
              (نشاط ٢ ص ١٥).
            </li>
          </ul>
        </section>

        {/* Warm-up */}
        <section className="print-break-inside-avoid space-y-2">
          <h2 className="text-xl font-black text-mosque-deep">
            🌅 ثانياً: التمهيد والتهيئة الحافزة (٥ دقائق):
          </h2>
          <p className="rounded-2xl border border-emerald-100 bg-white p-4 text-sm font-bold leading-relaxed text-slate-700">
            يعرض المعلم الهرم التفاعلي ثلاثي الطبقات على السبورة الذكية، ويسأل
            الطلاب: كما أن للمبنى أو الهرم قاعدةً ووسطاً وقمة، فإن لديننا العظيم
            ثلاث مراتب نتدرج فيها؛ فما هي؟ ثم يبدأ الشريحة الأولى لاكتشاف مراتب
            الدين الثلاث.
          </p>
        </section>

        {/* Slides Breakdown */}
        <section className="space-y-3">
          <h2 className="text-xl font-black text-mosque-deep">
            🗺️ ثالثاً: سير الدرس وتوزيع الشرائح ({STATIONS.length} شرائح • ٣٠ دقيقة):
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm border border-emerald-200">
              <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                <tr>
                  <th className="p-3 border-b border-emerald-200">الشريحة</th>
                  <th className="p-3 border-b border-emerald-200">المرجع</th>
                  <th className="p-3 border-b border-emerald-200">العنوان</th>
                  <th className="p-3 border-b border-emerald-200">
                    استراتيجية التعلم النشط
                  </th>
                  <th className="p-3 border-b border-emerald-200">الدرجة</th>
                </tr>
              </thead>
              <tbody>
                {STATIONS.map((s, idx) => (
                  <tr
                    key={s.key}
                    className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/30"
                  >
                    <td className="p-2.5 font-black">
                      {idx + 1} {s.icon}
                    </td>
                    <td className="p-2.5 font-bold text-amber-800">
                      {s.lessonRef} ({s.page})
                    </td>
                    <td className="p-2.5 font-black text-mosque-deep">
                      {s.title}
                    </td>
                    <td className="p-2.5 font-bold text-slate-600">
                      {s.strategy}
                    </td>
                    <td className="p-2.5 font-black text-emerald-700">
                      {s.maxPoints}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Strategies */}
        <section className="print-break-inside-avoid space-y-2">
          <h2 className="text-xl font-black text-mosque-deep">
            🛠️ رابعاً: استراتيجيات التدريس المستخدمة:
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {TEACHING_STRATEGIES.map((st) => (
              <div
                key={st.name}
                className="rounded-xl border border-emerald-100 p-3 text-xs font-bold"
              >
                <p className="text-sm font-black text-mosque-deep">
                  {st.icon} {st.name} ({st.stations})
                </p>
                <p className="mt-1 text-slate-600">{st.how}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closure */}
        <section className="print-break-inside-avoid rounded-2xl bg-mosque-sand/60 p-4 text-sm font-bold text-mosque-deep space-y-1">
          <p className="font-black">🏁 خامساً: الغلق الختامي والتطبيق الكتابي (١٠ دقائق):</p>
          <p>
            • تشغيل «مسابقة الأجهزة الحية» أو «مسابقة المجموعتين» بالعدّاد الموسيقي
            ومتابعة منصة الأوائل الثلاثة، وتتويج الطلاب المجتازين بشهادة «
            {HERO_TITLE_BADGE}».
          </p>
          <p>
            • التطبيق الكتابي (توجيه الوحدة الأولى ص ١٣): متابعة إتقان الطالب
            لكتابة تعريفات مراتب الدين الثلاث في ورقة خارجية وتعزيز الإتقان.
          </p>
        </section>
      </article>
    </div>
  );
}
