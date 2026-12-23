import type { LessonSceneId } from "@/components/LessonIllustrations";

export const DEFAULT_SCHOOL_NAME = "مدرسة العروس الابتدائية";
export const SUBJECT_TITLE = "الدراسات الإسلامية – التوحيد";
export const GRADE_TITLE = "الصف الثالث الابتدائي";
export const LESSON_NUMBER = 1;
export const LESSON_TITLE = "مَرَاتِبُ الدِّينِ";
export const LESSON_SHORT_TITLE = "مراتب الدين";
export const PAGES_RANGE = "13–16";
export const HERO_TITLE_BADGE = "بَطَلُ مَرَاتِبِ الدِّينِ";
export const DEFAULT_CLASSROOMS = ["شعبة أ", "شعبة ب"];

export const TOPIC_CHIPS = [
  { icon: "🔺", label: "مراتب الدين ثلاث (ص ١٤)" },
  { icon: "🕌", label: "الإسلام وأركانه الخمسة (ص ١٥)" },
  { icon: "❤️", label: "الإيمان وأركانه الستة (ص ١٥)" },
  { icon: "🌟", label: "الإحسان ومراقبة الله (ص ١٥)" },
  { icon: "🤝", label: "التسميع التعاوني (نشاط ٢)" },
  { icon: "✅", label: "التقويم الشامل (ص ١٦)" },
];

export type LearnBlock =
  | {
      kind: "quote";
      speaker?: string;
      text: string;
      source: string;
    }
  | {
      kind: "highlight";
      title: string;
      text: string;
      tone?: "green" | "ochre";
    }
  | {
      kind: "list";
      title?: string;
      items: string[];
    }
  | {
      kind: "image";
      scene: LessonSceneId;
      alt: string;
      caption?: string;
    };

export interface McqQuestion {
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
}

export type FillSegment = string | { blank: string };

export interface FillCardItem {
  badge: string;
  promptQuestion: string;
  segments: FillSegment[];
  note: string;
}

export interface OrderTask {
  label: string;
  hint: string;
  items: string[];
  source: string;
}

export interface MatchPairItem {
  id: string;
  leftTitle: string;
  leftSub?: string;
  rightTitle: string;
  rightSub?: string;
}

export interface TrueFalseStatement {
  text: string;
  answer: boolean;
  explain: string;
}

export type StationSlide =
  | {
      type: "learn-check";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      tts: string;
      blocks: LearnBlock[];
      checkQuestion: McqQuestion;
    }
  | {
      type: "order-items";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      tts: string;
      scene?: LessonSceneId;
      sceneAlt?: string;
      prompt: string;
      task: OrderTask;
      success: string;
    }
  | {
      type: "textbook-fill";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      tts: string;
      scene?: LessonSceneId;
      sceneAlt?: string;
      prompt: string;
      cards: FillCardItem[];
      bank: string[];
      success: string;
    }
  | {
      type: "match-pairs";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      tts: string;
      scene?: LessonSceneId;
      sceneAlt?: string;
      prompt: string;
      leftHeader: string;
      rightHeader: string;
      pairs: MatchPairItem[];
      success: string;
    }
  | {
      type: "story-mcq";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      badge: string;
      story: string;
      questionPrompt: string;
      scene: LessonSceneId;
      tts: string;
      question: McqQuestion;
    }
  | {
      type: "truefalse";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      badge: string;
      tts: string;
      prompt: string;
      statements: TrueFalseStatement[];
    }
  | {
      type: "multi-mcq";
      key: string;
      lessonRef: string;
      page: string;
      strategy: string;
      icon: string;
      title: string;
      subtitle: string;
      maxPoints: number;
      tts: string;
      prompt: string;
      questions: McqQuestion[];
    };

export const STATIONS: StationSlide[] = [
  // 1. ص 14: مراتب الدين ثلاث
  {
    type: "learn-check",
    key: "maratib-intro",
    lessonRef: "الدرس ١",
    page: "ص ١٤",
    strategy: "استراتيجية المنظم الهرمي والقراءة النموذجية",
    icon: "🔺",
    title: "مَرَاتِبُ الدِّينِ ثَلَاثٌ",
    subtitle: "الوَحْدَةُ الأُولَى • الدَّرْسُ الأَوَّلُ: نَتَعَرَّفُ عَلَى مَرَاتِبِ دِينِ الإِسْلَامِ",
    maxPoints: 10,
    tts: "الوحدة الأولى: مراتب الدين. الدرس الأول: مراتب الدين ثلاث. لدين الإسلام ثلاث مراتب، هي: الإسلام، والإيمان، والإحسان.",
    blocks: [
      {
        kind: "highlight",
        title: "مَرَاتِبُ الدِّينِ ثَلَاثٌ",
        text: "لِدِينِ الإِسْلَامِ ثَلَاثُ مَرَاتِبَ، هِيَ: الإِسْلَامُ ◀ الإِيمَانُ ◀ الإِحْسَانُ.",
      },
      {
        kind: "image",
        scene: "maratib-pyramid",
        alt: "هرم مراتب الدين الثلاث: الإسلام والإيمان والإحسان",
        caption: "نَتَدَرَّجُ فِي مَرَاتِبِ الدِّينِ مِنَ الإِسْلَامِ ثُمَّ الإِيمَانِ ثُمَّ أَعْلَى المَرَاتِبِ وَهُوَ الإِحْسَانُ.",
      },
    ],
    checkQuestion: {
      prompt: "كَمْ عَدَدُ مَرَاتِبِ دِينِ الإِسْلَامِ؟ وَمَا هِيَ؟",
      options: [
        "ثَلَاثُ مَرَاتِبَ: الإِسْلَامُ، وَالإِيمَانُ، وَالإِحْسَانُ",
        "مَرْتَبَتَانِ فَقَطْ: الصَّلَاةُ وَالزَّكَاةُ",
        "أَرْبَعُ مَرَاتِبَ: العِلْمُ وَالعَمَلُ وَالصَّبْرُ وَالشُّكْرُ",
      ],
      answer: 0,
      explain: "أَحْسَنْتَ! لِدِينِ الإِسْلَامِ ثَلَاثُ مَرَاتِبَ: الإِسْلَامُ، ثُمَّ الإِيمَانُ، ثُمَّ الإِحْسَانُ.",
    },
  },

  // 2. ص 14 - نشاط (1): بناء هرم مراتب الدين مع المجموعة
  {
    type: "order-items",
    key: "activity-1-pyramid",
    lessonRef: "نشاط ١",
    page: "ص ١٤",
    strategy: "استراتيجية التعلم التعاوني والتركيب الهرمي",
    icon: "📐",
    title: "نَشَاطُ (١): بِنَاءُ هَرَمِ مَرَاتِبِ الدِّينِ",
    subtitle: "أَرْسُمُ مَعَ مَجْمُوعَتِي هَرَماً وَنَكْتُبُ عَلَيْهِ مَرَاتِبَ الدِّينِ ثُمَّ نَعْرِضُهُ عَلَى مُعَلِّمِنَا",
    maxPoints: 10,
    tts: "نشاط واحد: أرسم مع مجموعتي في ورقة خارجية هرماً ونكتب عليه مراتب الدين، ثم نعرضه على معلمنا. هيا نرتب مراتب الدين الثلاث بالترتيب الصحيح من الأولى إلى الثالثة.",
    scene: "tawhid-group-pyramid",
    sceneAlt: "طلاب الصف الثالث يرسمون هرم مراتب الدين في المجموعة",
    prompt: "تَعَاوَنْ مَعَ مَجْمُوعَتِكَ وَرَتِّبْ مَرَاتِبَ الدِّينِ الثَّلَاثَ مِنْ قَاعِدَةِ الهَرَمِ (الأُولَى) إِلَى قِمَّتِهِ (الثَّالِثَةِ):",
    task: {
      label: "🔺 هَرَمُ مَرَاتِبِ الدِّينِ الثَّلَاثِ (ص ١٤)",
      hint: "اضْغَطْ عَلَى المَرَاتِبِ بِالتَّرْتِيبِ الصَّحِيحِ: المَرْتَبَةُ الأُولَى ← الثَّانِيَةُ ← الثَّالِثَةُ:",
      items: [
        "١. المَرْتَبَةُ الأُولَى (القَاعِدَةُ): الإِسْلَامُ",
        "٢. المَرْتَبَةُ الثَّانِيَةُ (الوَسَطُ): الإِيمَانُ",
        "٣. المَرْتَبَةُ الثَّالِثَةُ (القِمَّةُ): الإِحْسَانُ",
      ],
      source: "الدرس الأول — نشاط (١) ص ١٤",
    },
    success: "مُمْتَاز! بَنَيْتُمْ هَرَمَ مَرَاتِبِ الدِّينِ بِالتَّرْتِيبِ الصَّحِيحِ: الإِسْلَامُ ثُمَّ الإِيمَانُ ثُمَّ الإِحْسَانُ.",
  },

  // 3. ص 15: معاني مراتب الدين (الإسلام والإيمان والإحسان)
  {
    type: "learn-check",
    key: "three-definitions-learn",
    lessonRef: "الدرس ١",
    page: "ص ١٥",
    strategy: "استراتيجية الخريطة الذهنية والتعلم البصري",
    icon: "📖",
    title: "تَعْرِيفُ الإِسْلَامِ وَالإِيمَانِ وَالإِحْسَانِ",
    subtitle: "نَتَعَرَّفُ عَلَى المُرَادِ بِكُلِّ مَرْتَبَةٍ مِنْ مَرَاتِبِ الدِّينِ الثَّلَاثِ",
    maxPoints: 10,
    tts: "الإسلام: هو شهادة أن لا إله إلا الله وأن محمداً صلى الله عليه وسلم رسول الله، وإقام الصلاة، وإيتاء الزكاة، وصوم رمضان، وحج البيت. الإيمان: أن نؤمن بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره. الإحسان: أن نعبد الله كأننا نراه، فإن لم نكن نراه فإنه يرانا.",
    blocks: [
      {
        kind: "image",
        scene: "islam-pillars",
        alt: "أركان الإسلام الخمسة",
      },
      {
        kind: "image",
        scene: "iman-pillars",
        alt: "أركان الإيمان الستة",
      },
      {
        kind: "image",
        scene: "ihsan-rank",
        alt: "تعريف مرتبة الإحسان",
      },
    ],
    checkQuestion: {
      prompt: "مَا المُرَادُ بِالإِحْسَانِ فِي مَرَاتِبِ الدِّينِ؟",
      options: [
        "أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا",
        "إِقَامُ الصَّلَاةِ وَإِيتَاءُ الزَّكَاةِ وَصَوْمُ رَمَضَانَ وَحَجُّ الْبَيْتِ",
        "الإِيمَانُ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الآخِرِ",
      ],
      answer: 0,
      explain: "بَارَكَ اللَّهُ فِيكَ! الإِحْسَانُ هُوَ أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا.",
    },
  },

  // 4. ص 15: إكمال تعريفات مراتب الدين الثلاث (التعلم بالاكتشاف)
  {
    type: "textbook-fill",
    key: "fill-three-definitions",
    lessonRef: "الدرس ١",
    page: "ص ١٥",
    strategy: "استراتيجية التعلم بالاكتشاف وإكمال النص",
    icon: "✍️",
    title: "أَكْمِلْ تَعْرِيفَاتِ مَرَاتِبِ الدِّينِ الثَّلَاثِ",
    subtitle: "اخْتَرِ الكَلِمَاتِ المُنَاسِبَةَ لِتَكْمِلَ تَعْرِيفَ الإِسْلَامِ وَالإِيمَانِ وَالإِحْسَانِ",
    maxPoints: 15,
    tts: "أكمل تعريفات مراتب الدين الثلاث بالضغط على الكلمة المناسبة لإكمال الفراغ المضيء.",
    prompt: "اضْغَطْ عَلَى الكَلِمَةِ المُنَاسِبَةِ مِنْ بَنْكِ الكَلِمَاتِ لإِكْمَالِ كُلِّ مَرْتَبَةٍ كَمَا فِي الكِتَابِ (ص ١٥):",
    cards: [
      {
        badge: "١ • الإِسْلَامُ",
        promptQuestion: "تَعْرِيفُ الإِسْلَامِ:",
        segments: [
          "هُوَ شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّداً ﷺ رَسُولُ اللَّهِ، وَإِقَامُ الصَّلَاةِ، وَإِيتَاءُ ",
          { blank: "الزَّكَاةِ" },
          "، وَصَوْمُ رَمَضَانَ، وَحَجُّ الْبَيْتِ.",
        ],
        note: "لِلْإِسْلَامِ خَمْسَةُ أَرْكَانٍ ظَاهِرَةٍ.",
      },
      {
        badge: "٢ • الإِيمَانُ",
        promptQuestion: "تَعْرِيفُ الإِيمَانِ:",
        segments: [
          "أَنْ نُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْيَوْمِ الآخِرِ، وَالْقَدَرِ ",
          { blank: "خَيْرِهِ وَشَرِّهِ" },
          ".",
        ],
        note: "لِلْإِيمَانِ سِتَّةُ أَرْكَانٍ عَظِيمَةٍ فِي القَلْبِ.",
      },
      {
        badge: "٣ • الإِحْسَانُ",
        promptQuestion: "تَعْرِيفُ الإِحْسَانِ:",
        segments: [
          "أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ ",
          { blank: "يَرَانَا" },
          ".",
        ],
        note: "المُحْسِنُ يُرَاقِبُ اللَّهَ فِي السِّرِّ وَالعَلَنِ لِأَنَّ اللَّهَ يَرَاهُ دَائِماً.",
      },
    ],
    bank: ["الزَّكَاةِ", "خَيْرِهِ وَشَرِّهِ", "يَرَانَا"],
    success: "رَائِعٌ يَا بَطَلُ! أَكْمَلْتَ تَعْرِيفَاتِ الإِسْلَامِ وَالإِيمَانِ وَالإِحْسَانِ بِدِقَّةٍ.",
  },

  // 5. ص 15 - نشاط (2): التسميع التعاوني وتصحيح الأخطاء بكل سرور
  {
    type: "story-mcq",
    key: "activity-2-listening",
    lessonRef: "نشاط ٢",
    page: "ص ١٥",
    strategy: "استراتيجية التعلم التعاوني والتدريس التبادلي",
    icon: "🤝",
    title: "نَشَاطُ (٢): التَّسْمِيعُ التَّعَاوُنِيُّ فِي المَجْمُوعَةِ",
    subtitle: "أَسْتَمِعُ إِلَى زُمَلَائِي وَنُصَحِّحُ أَخْطَاءَنَا حَالَ حُدُوثِهَا بِكُلِّ سُرُورٍ",
    maxPoints: 10,
    badge: "نشاط ٢ — ص ١٥",
    story:
      "فِي حَلْقَةِ التَّعَلُّمِ التَّعَاوُنِيِّ، اسْتَمَعَ فَيْصَلُ إِلَى زَمِيلِهِ عُمَرَ وَهُوَ يُسَمِّعُ مِنْ حِفْظِهِ تَعْرِيفَ الإِسْلَامِ، ثُمَّ اسْتَمَعَ إِلَى زَمِيلِهِمَا الثَّالِثِ سَالِمٍ وَهُوَ يُعَرِّفُ الإِيمَانَ، وَعِنْدَمَا نَسِيَ سَالِمُ الرُّكْنَ السَّادِسَ مِنَ الإِيمَانِ، حَانَ دَوْرُ فَيْصَلَ لِتَعْرِيفِ الإِحْسَانِ وَتَذْكِيرِ زَمِيلِهِ.",
    questionPrompt:
      "كَيْفَ يُصَحِّحُ فَيْصَلُ خَطَأَ زَمِيلِهِ سَالِمٍ وَمَا الرُّكْنُ السَّادِسُ الَّذِي يُذَكِّرُهُ بِهِ؟",
    scene: "tawhid-cooperative-circle",
    tts: "نشاط اثنين: أستمع إلى زميلي في المجموعة وهو يسمع من حفظه تعريف الإسلام، ثم نستمع إلى زميلنا الآخر وهو يعرف الإيمان، ثم يستمعون إلي وأنا أعرف الإحسان، ونصحح أخطاءنا حال حدوثها بكل سرور.",
    question: {
      prompt: "اخْتَرِ التَّصَرُّفَ الأَدَبِيَّ وَالعِلْمِيَّ الصَّحِيحَ كَمَا فِي نَشَاطِ (٢):",
      options: [
        "يُصَحِّحُ لَهُ بِأَدَبٍ وَسُرُورٍ وَيُذَكِّرُهُ بِالرُّكْنِ السَّادِسِ: الإِيمَانُ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ",
        "يَسْخَرُ مِنْ زَمِيلِهِ وَلَا يُكْمِلُ مَعَهُ المُرَاجَعَةَ",
        "يُخْبِرُهُ أَنَّ أَرْكَانَ الإِيمَانِ خَمْسَةٌ فَقَطْ وَلَيْسَتْ سِتَّةً",
      ],
      answer: 0,
      explain: "مَا شَاءَ اللَّهُ! نَتَعَاوَنُ عَلَى الحِفْظِ وَنُصَحِّحُ أَخْطَاءَنَا بِكُلِّ سُرُورٍ، وَالرُّكْنُ السَّادِسُ هُوَ الإِيمَانُ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ.",
    },
  },

  // 6. ص 15–16: مطابقة كل مرتبة بتعريفها وأركانها
  {
    type: "match-pairs",
    key: "match-ranks-meanings",
    lessonRef: "الدرس ١",
    page: "ص ١٥",
    strategy: "استراتيجية فكّر – زاوج – شارك (المطابقة الثنائية)",
    icon: "🔗",
    title: "طَابِقْ كُلَّ مَرْتَبَةٍ بِتَعْرِيفِهَا وَمِثَالِهَا",
    subtitle: "اضْغَطْ عَلَى المَرْتَبَةِ فِي اليَمِينِ ثُمَّ طَابِقْهَا بِالتَّعْرِيفِ المُنَاسِبِ لَهَا",
    maxPoints: 15,
    tts: "طابق كل مرتبة من مراتب الدين بالتعريف الصحيح لها والمثال التطبيقي عليها.",
    prompt: "ارْبِطْ كُلَّ بِطَاقَةٍ فِي العَمُودِ الأَيْمَنِ بِمَا يُنَاسِبُهَا فِي العَمُودِ الأَيْسَرِ:",
    leftHeader: "المَرْتَبَةُ / السُّلُوكُ",
    rightHeader: "المَعْنَى وَالدَّلِيلُ الصَّحِيحُ",
    pairs: [
      {
        id: "islam",
        leftTitle: "١. مَرْتَبَةُ الإِسْلَامِ",
        leftSub: "ص ١٥",
        rightTitle: "شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّداً ﷺ رَسُولُ اللَّهِ، وَالصَّلَاةُ، وَالزَّكَاةُ، وَالصَّوْمُ، وَالحَجُّ",
        rightSub: "تَشْمَلُ الأَرْكَانَ الخَمْسَةَ",
      },
      {
        id: "iman",
        leftTitle: "٢. مَرْتَبَةُ الإِيمَانِ",
        leftSub: "ص ١٥",
        rightTitle: "أَنْ نُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الآخِرِ وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ",
        rightSub: "تَشْمَلُ الأَرْكَانَ السِّتَّةَ",
      },
      {
        id: "ihsan",
        leftTitle: "٣. مَرْتَبَةُ الإِحْسَانِ",
        leftSub: "ص ١٥",
        rightTitle: "أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا",
        rightSub: "أَعْلَى مَرَاتِبِ الدِّينِ",
      },
      {
        id: "watch",
        leftTitle: "طَالِبٌ يُتْقِنُ صَلَاتَهُ وَحْدَهُ لِأَنَّ اللَّهَ يَرَاهُ",
        leftSub: "تَطْبِيقٌ حَيَاتِيٌّ",
        rightTitle: "مِثَالٌ عَمَلِيٌّ عَلَى تَحْقِيقِ مَرْتَبَةِ الإِحْسَانِ",
        rightSub: "مُرَاقَبَةُ اللَّهِ فِي كُلِّ وَقْتٍ",
      },
    ],
    success: "مُمْتَاز! مَيَّزْتَ بَيْنَ مَعَانِي الإِسْلَامِ وَالإِيمَانِ وَالإِحْسَانِ بِإِتْقَانٍ.",
  },

  // 7. ص 15–16: صح أم خطأ (التقويم التكويني السريع)
  {
    type: "truefalse",
    key: "maratib-true-false",
    lessonRef: "تقويم تكويني",
    page: "ص ١٤–١٦",
    strategy: "استراتيجية المحاكمة الفكرية والتقويم الفوري",
    icon: "✅",
    title: "صَحٌّ (✔) أَمْ خَطَأٌ (✘)؟ — تَثْبِيتُ مَرَاتِبِ الدِّينِ",
    subtitle: "اقْرَأْ كُلَّ عِبَارَةٍ بِتَمَهُّلٍ ثُمَّ اخْتَرْ (✔) أَوْ (✘)",
    maxPoints: 15,
    badge: "تقويم فوري",
    tts: "اقرأ كل عبارة جيداً ثم اختر صح أمام العبارة الصحيحة وخطأ أمام العبارة غير الصحيحة.",
    prompt: "حَدِّدِ العِبَارَةَ الصَّحِيحَةَ (✔) وَالعِبَارَةَ غَيْرَ الصَّحِيحَةِ (✘):",
    statements: [
      {
        text: "١. مَرَاتِبُ الدِّينِ ثَلَاثٌ: الإِسْلَامُ، وَالإِيمَانُ، وَالإِحْسَانُ.",
        answer: true,
        explain: "صَحِيحٌ (✔)؛ لِدِينِ الإِسْلَامِ ثَلَاثُ مَرَاتِبَ: الإِسْلَامُ ثُمَّ الإِيمَانُ ثُمَّ الإِحْسَانُ.",
      },
      {
        text: "٢. أَرْكَانُ الإِسْلَامِ سِتَّةٌ وَأَرْكَانُ الإِيمَانِ خَمْسَةٌ.",
        answer: false,
        explain: "خَطَأٌ (✘)؛ العَكْسُ هُوَ الصَّحِيحُ: أَرْكَانُ الإِسْلَامِ خَمْسَةٌ، وَأَرْكَانُ الإِيمَانِ سِتَّةٌ.",
      },
      {
        text: "٣. الإِحْسَانُ هُوَ أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا.",
        answer: true,
        explain: "صَحِيحٌ (✔)؛ هَذَا هُوَ التَّعْرِيفُ الصَّحِيحُ لِمَرْتَبَةِ الإِحْسَانِ (ص ١٥).",
      },
      {
        text: "٤. مِنَ الإِيمَانِ أَنْ نُؤْمِنَ بِالقَدَرِ خَيْرِهِ وَشَرِّهِ.",
        answer: true,
        explain: "صَحِيحٌ (✔)؛ الإِيمَانُ بِالقَدَرِ خَيْرِهِ وَشَرِّهِ هُوَ الرُّكْنُ السَّادِسُ مِنْ أَرْكَانِ الإِيمَانِ.",
      },
      {
        text: "٥. عِنْدَمَا يُخْطِئُ زَمِيلِي فِي التَّسْمِيعِ أَتْرُكُهُ وَلَا أُسَاعِدُهُ.",
        answer: false,
        explain: "خَطَأٌ (✘)؛ نَتَعَاوَنُ فِي المَجْمُوعَةِ وَنُصَحِّحُ أَخْطَاءَنَا حَالَ حُدُوثِهَا بِكُلِّ سُرُورٍ (نشاط ٢ ص ١٥).",
      },
    ],
  },

  // 8. ص 16: التقويم الختامي (أسئلة الكتاب 1 و 2 و 3 + الإحسان)
  {
    type: "multi-mcq",
    key: "textbook-evaluation",
    lessonRef: "التقويم",
    page: "ص ١٦",
    strategy: "استراتيجية التحدي الختامي (أسئلة الكتاب ص ١٦)",
    icon: "🏆",
    title: "التَّقْوِيمُ: أَسْئِلَةُ الكِتَابِ المَدْرَسِيِّ (ص ١٦)",
    subtitle: "أَجِبْ عَنْ أَسْئِلَةِ التَّقْوِيمِ لِتَتَوَّجَ بِشَهَادَةِ «بَطَلِ مَرَاتِبِ الدِّينِ»",
    maxPoints: 15,
    tts: "التقويم: أولاً: لدين الإسلام ثلاث مراتب، أعددها. ثانياً: ما الإيمان؟ ثالثاً: ما الإسلام؟ رابعاً: ما الإحسان؟",
    prompt: "اخْتَرِ الإِجَابَةَ الصَّحِيحَةَ لِكُلِّ سُؤَالٍ مِنْ أَسْئِلَةِ التَّقْوِيمِ فِي الكِتَابِ (ص ١٦):",
    questions: [
      {
        prompt: "١. لِدِينِ الإِسْلَامِ ثَلَاثُ مَرَاتِبَ، أُعَدِّدُهَا:",
        options: [
          "الإِسْلَامُ، وَالإِيمَانُ، وَالإِحْسَانُ",
          "الصَّلَاةُ، وَالصَّوْمُ، وَالحَجُّ",
          "الْمَلَائِكَةُ، وَالْكُتُبُ، وَالرُّسُلُ",
        ],
        answer: 0,
        explain: "أَحْسَنْتَ! مَرَاتِبُ الدِّينِ الثَّلَاثُ هِيَ: الإِسْلَامُ، ثُمَّ الإِيمَانُ، ثُمَّ الإِحْسَانُ.",
      },
      {
        prompt: "٢. مَا الإِيمَانُ؟",
        options: [
          "أَنْ نُؤْمِنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الآخِرِ وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ",
          "شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّداً ﷺ رَسُولُ اللَّهِ",
          "أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ",
        ],
        answer: 0,
        explain: "مُمْتَاز! هَذَا هُوَ تَعْرِيفُ الإِيمَانِ بِأَرْكَانِهِ السِّتَّةِ.",
      },
      {
        prompt: "٣. مَا الإِسْلَامُ؟",
        options: [
          "شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّداً ﷺ رَسُولُ اللَّهِ، وَإِقَامُ الصَّلَاةِ، وَإِيتَاءُ الزَّكَاةِ، وَصَوْمُ رَمَضَانَ، وَحَجُّ الْبَيْتِ",
          "الإِيمَانُ بِالْيَوْمِ الآخِرِ وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ",
          "أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا",
        ],
        answer: 0,
        explain: "رَائِعٌ! هَذَا هُوَ تَعْرِيفُ الإِسْلَامِ بِأَرْكَانِهِ الخَمْسَةِ.",
      },
      {
        prompt: "٤. أَيُّ المَرَاتِبِ الآتِيَةِ تَعْنِي أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ؟",
        options: ["الإِحْسَانُ", "الإِسْلَامُ", "الإِيمَانُ"],
        answer: 0,
        explain: "بَارَكَ اللَّهُ فِيكَ! الإِحْسَانُ أَعْلَى مَرَاتِبِ الدِّينِ.",
      },
    ],
  },
];

export const TOTAL_STATIONS = STATIONS.length;
export const TOTAL_MAX_SCORE = STATIONS.reduce((sum, s) => sum + s.maxPoints, 0);

export interface SlidePreset {
  id: string;
  label: string;
  description: string;
  keys: string[];
}

export const SLIDE_PRESETS: SlidePreset[] = [
  {
    id: "full-8",
    label: "كامل الدرس (٨ شرائح شاملة ص ١٣–١٦)",
    description:
      "يغطي مراتب الدين الثلاث ونشاطي الكتاب (١ و ٢) والمعاني والتقويم كاملاً (١٠٠ نقطة).",
    keys: STATIONS.map((s) => s.key),
  },
  {
    id: "standard-6",
    label: "الحصة المتوسطة (٦ شرائح مركّزة)",
    description:
      "يشمل الهرم، نشاط ١، تعريف المراتب الثلاث، إكمال الفراغات، المطابقة، والتقويم.",
    keys: [
      "maratib-intro",
      "activity-1-pyramid",
      "three-definitions-learn",
      "fill-three-definitions",
      "match-ranks-meanings",
      "textbook-evaluation",
    ],
  },
  {
    id: "quick-4",
    label: "مراجعة سريعة (٤ شرائح تطبيقية وتقويمية)",
    description:
      "مناسب للمراجعة السريعة أو ختام الحصة (بناء الهرم، إكمال التعريفات، صح أم خطأ، التقويم).",
    keys: [
      "activity-1-pyramid",
      "fill-three-definitions",
      "maratib-true-false",
      "textbook-evaluation",
    ],
  },
];

export interface CompetitionQuestion {
  id: number;
  prompt: string;
  options: string[];
  answer: number;
  page: string;
}

export const COMPETITION_QUESTIONS: CompetitionQuestion[] = [
  {
    id: 1,
    prompt: "كَمْ عَدَدُ مَرَاتِبِ دِينِ الإِسْلَامِ؟",
    options: ["ثَلَاثُ مَرَاتِبَ", "مَرْتَبَتَانِ", "خَمْسُ مَرَاتِبَ", "سِتُّ مَرَاتِبَ"],
    answer: 0,
    page: "ص ١٤",
  },
  {
    id: 2,
    prompt: "مَا تَرْتِيبُ مَرَاتِبِ الدِّينِ الثَّلَاثِ الصَّحِيحُ؟",
    options: [
      "الإِسْلَامُ ◀ الإِيمَانُ ◀ الإِحْسَانُ",
      "الإِحْسَانُ ◀ الإِسْلَامُ ◀ الإِيمَانُ",
      "الإِيمَانُ ◀ الإِحْسَانُ ◀ الإِسْلَامُ",
      "الإِسْلَامُ ◀ الصَّلَاةُ ◀ الصَّوْمُ",
    ],
    answer: 0,
    page: "ص ١٤",
  },
  {
    id: 3,
    prompt: "مَا المَرْتَبَةُ الأُولَى مِنْ مَرَاتِبِ الدِّينِ؟",
    options: ["الإِسْلَامُ", "الإِيمَانُ", "الإِحْسَانُ", "الزَّكَاةُ"],
    answer: 0,
    page: "ص ١٤",
  },
  {
    id: 4,
    prompt: "أَيُّ المَرَاتِبِ الآتِيَةِ تَعْنِي: أَنْ نَعْبُدَ اللَّهَ كَأَنَّنَا نَرَاهُ، فَإِنْ لَمْ نَكُنْ نَرَاهُ فَإِنَّهُ يَرَانَا؟",
    options: ["الإِحْسَانُ", "الإِسْلَامُ", "الإِيمَانُ", "الحَجُّ"],
    answer: 0,
    page: "ص ١٥",
  },
  {
    id: 5,
    prompt: "كَمْ عَدَدُ أَرْكَانِ الإِسْلَامِ المَذْكُورَةِ فِي تَعْرِيفِ الإِسْلَامِ؟",
    options: ["خَمْسَةُ أَرْكَانٍ", "ثَلَاثَةُ أَرْكَانٍ", "سِتَّةُ أَرْكَانٍ", "أَرْبَعَةُ أَرْكَانٍ"],
    answer: 0,
    page: "ص ١٥",
  },
  {
    id: 6,
    prompt: "كَمْ عَدَدُ أَرْكَانِ الإِيمَانِ؟",
    options: ["سِتَّةُ أَرْكَانٍ", "خَمْسَةُ أَرْكَانٍ", "ثَلَاثَةُ أَرْكَانٍ", "سَبْعَةُ أَرْكَانٍ"],
    answer: 0,
    page: "ص ١٥",
  },
  {
    id: 7,
    prompt: "أَيُّ المَرَاتِبِ تَشْمَلُ الإِيمَانَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الآخِرِ وَالْقَدَرِ؟",
    options: ["الإِيمَانُ", "الإِسْلَامُ", "الإِحْسَانُ", "الصَّوْمُ"],
    answer: 0,
    page: "ص ١٥",
  },
  {
    id: 8,
    prompt: "مَا الرُّكْنُ السَّادِسُ مِنْ أَرْكَانِ الإِيمَانِ؟",
    options: [
      "الإِيمَانُ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ",
      "إِقَامُ الصَّلَاةِ",
      "حَجُّ الْبَيْتِ",
      "صَوْمُ رَمَضَانَ",
    ],
    answer: 0,
    page: "ص ١٥",
  },
  {
    id: 9,
    prompt: "مَا الشَّكْلُ الَّذِي طُلِبَ مِنَّا رَسْمُهُ مَعَ المَجْمُوعَةِ فِي نَشَاطِ (١) لِكِتَابَةِ مَرَاتِبِ الدِّينِ؟",
    options: ["هَرَمٌ", "مُرَبَّعٌ", "نَجْمَةٌ", "دَائِرَةٌ"],
    answer: 0,
    page: "ص ١٤",
  },
  {
    id: 10,
    prompt: "إِذَا أَخْطَأَ زَمِيلِي أَثْنَاءَ التَّسْمِيعِ فِي نَشَاطِ (٢)، فَمَاذَا نَفْعَلُ؟",
    options: [
      "نُصَحِّحُ أَخْطَاءَنَا حَالَ حُدُوثِهَا بِكُلِّ سُرُورٍ",
      "نَتَوَقَّفُ عَنِ المَجْمُوعَةِ",
      "لَا نَسْتَمِعُ لَهُ",
      "نَضْحَكُ عَلَيْهِ",
    ],
    answer: 0,
    page: "ص ١٥",
  },
];

export const TEACHING_STRATEGIES = [
  {
    icon: "🔺",
    name: "المنظم الهرمي وبناء المعرفة (نشاط ١)",
    desc: "رسم وتكوين هرم مراتب الدين الثلاث من القاعدة (الإسلام) إلى القمة (الإحسان).",
    stations: "الشريحتان ١ و ٢ (ص ١٤)",
    how: "يرسم الطلاب مع مجموعاتهم الهرم على ورقة خارجية ثم يرتبونه تفاعلياً على السبورة.",
  },
  {
    icon: "🗣️",
    name: "القراءة النموذجية والترديد الجماعي",
    desc: "الاستماع إلى تعريفات الإسلام والإيمان والإحسان بصوت المعلم وترديدها لضبط الحركات.",
    stations: "الشريحتان ١ و ٣ (ص ١٤–١٥)",
    how: "يستخدم المعلم زر «استمع للشريحة» ثم يردد الطلاب التعريفات جماعياً وفردياً.",
  },
  {
    icon: "✍️",
    name: "التعلم بالاكتشاف وإكمال النص",
    desc: "اكتشاف الكلمة المفقودة في تعريفات الإسلام والإيمان والإحسان من بنك الكلمات المخلوط.",
    stations: "الشريحة ٤ (ص ١٥)",
    how: "يحاول الطالب اختيار المصطلح المناسب ثم يناقش المعلم سبب الترتيب والفرق بين الأركان.",
  },
  {
    icon: "🤝",
    name: "التعلم التعاوني والتدريس التبادلي (نشاط ٢)",
    desc: "تقسيم الفصل إلى مجموعات ثلاثية؛ كل طالب يسمّع مرتبة من حفظه ويصحح الزملاء بكل سرور.",
    stations: "الشريحة ٥ (نشاط ٢ ص ١٥)",
    how: "يتبادل الطلاب الأدوار: الأول يُسمّع الإسلام، الثاني الإيمان، والثالث الإحسان مع تصويب لطيف.",
  },
  {
    icon: "🔗",
    name: "فكّر – زاوج – شارك (المطابقة الثنائية)",
    desc: "التفكير الفردي ثم المناقشة الثنائية لمطابقة كل مرتبة بتعريفها وتطبيقها الحياتي.",
    stations: "الشريحة ٦ (ص ١٥)",
    how: "يمنح المعلم دقيقة للتفكير والمناقشة بين كل طالبين قبل ربط البطاقات على الشاشة.",
  },
  {
    icon: "🏆",
    name: "التقويم الفوري والتعلم باللعب",
    desc: "أسئلة صح أم خطأ وأسئلة تقويم الكتاب ص ١٦، متبوعة بمسابقة الأجهزة بالعدّاد الموسيقي ومنصة الأوائل.",
    stations: "الشريحتان ٧ و ٨ + المسابقات",
    how: "يُجري المعلم مسابقة الأجهزة الحية أو المجموعتين لترسيخ الحفظ قبل تتويج بطل مراتب الدين.",
  },
];

const PRAISE_MESSAGES = [
  "أَحْسَنْتَ يَا بَطَلُ! 🎉",
  "مُمْتَاز! بَارَكَ اللَّهُ فِيكَ ⭐",
  "إِجَابَةٌ رَائِعَةٌ وَمُتْقَنَةٌ! 🌟",
  "مَا شَاءَ اللَّهُ عَلَيْكَ! 💚",
  "عَمَلٌ رَائِعٌ وَحِفْظٌ مُمَيَّزٌ! 👏",
  "أَبْدَعْتَ يَا بَطَلَ مَرَاتِبِ الدِّينِ! 🏆",
];

const RETRY_MESSAGES = [
  "حَاوِلْ مَرَّةً أُخْرَى يَا بَطَلُ 💪",
  "قَرِيبٌ جِدًّا! تَذَكَّرْ مَرَاتِبَ الدِّينِ الثَّلَاثَ 🤔",
  "لَا بَأْسَ، رَاجِعْ تَعْرِيفَ المَرْتَبَةِ وَحَاوِلْ ثَانِيَةً 🌱",
  "اقْرَأْ بِتَمَهُّلٍ وَأَعِدِ المُحَاوَلَةَ 📚",
];

export function randomPraise(): string {
  return PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
}

export function randomRetry(): string {
  return RETRY_MESSAGES[Math.floor(Math.random() * RETRY_MESSAGES.length)];
}

export function calcPointsForTries(maxPoints: number, tries: number): number {
  if (tries <= 1) return maxPoints;
  if (tries === 2) return Math.ceil(maxPoints * 0.7);
  return Math.max(2, Math.floor(maxPoints * 0.4));
}

export function calcPercent(score: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  return Math.min(100, Math.round((score / maxScore) * 100));
}

export function calcStars(score: number, maxScore: number): number {
  if (maxScore <= 0) return 1;
  const ratio = score / maxScore;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  return 1;
}

export function getGradeLabel(percent: number): string {
  if (percent >= 90) return "ممتاز";
  if (percent >= 80) return "جيد جدًا";
  if (percent >= 70) return "جيد";
  if (percent >= 50) return "مقبول";
  return "يحتاج إلى متابعة";
}

export function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatDateTimeAr(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

export function formatDateGregorianAr(d: Date): string {
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return d.toLocaleDateString();
  }
}

export function formatDateHijriAr(d: Date): string {
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return "";
  }
}

export function formatDurationAr(sec: number | null | undefined): string {
  if (!sec || sec <= 0) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s} ث` : `${m} د ${s} ث`;
}
