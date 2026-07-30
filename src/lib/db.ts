import Dexie, { type Table } from "dexie";
import type {
  User,
  Course,
  Lesson,
  Video,
  FlashcardSet,
  Flashcard,
  Exercise,
  Question,
  Choice,
  Attempt,
  AttemptAnswer,
  SpeakingExercise,
  SpeakingAttempt,
  Activity,
  CourseEnrollment,
} from "@/types";
export class ChineseProDB extends Dexie {
  users!: Table<User>;
  courses!: Table<Course>;
  lessons!: Table<Lesson>;
  videos!: Table<Video>;
  flashcardSets!: Table<FlashcardSet>;
  flashcards!: Table<Flashcard>;
  exercises!: Table<Exercise>;
  questions!: Table<Question>;
  choices!: Table<Choice>;
  attempts!: Table<Attempt>;
  attemptAnswers!: Table<AttemptAnswer>;
  speakingExercises!: Table<SpeakingExercise>;
  speakingAttempts!: Table<SpeakingAttempt>;
  activities!: Table<Activity>;
  courseEnrollments!: Table<CourseEnrollment>;
  constructor() {
    super("chinesepro-demo");
    this.version(1).stores({
      users: "id,email,role",
      courses: "id,level,status",
      lessons: "id,courseId",
      videos: "id,courseId,lessonId",
      flashcardSets: "id,level",
      flashcards: "id,setId",
      exercises: "id,level,status",
      questions: "id,exerciseId",
      choices: "id,questionId",
      attempts: "id,exerciseId,studentId,status",
      attemptAnswers: "id,attemptId,questionId",
      speakingExercises: "id",
      speakingAttempts: "id,studentId",
      activities: "id,userId,createdAt",
    });
    this.version(2)
      .stores({
        exercises: "id,courseId,level,status",
        courseEnrollments: "id,courseId,studentId,[courseId+studentId],status",
      })
      .upgrade(async (transaction) => {
        const courses = await transaction.table<Course>("courses").toArray();
        await transaction
          .table<Exercise>("exercises")
          .toCollection()
          .modify((exercise) => {
            if (exercise.courseId) return;
            exercise.courseId = courses.find(
              (course) => course.level === exercise.level,
            )?.id;
          });
      });
  }
}
export const db = new ChineseProDB();
const now = new Date().toISOString();
export async function seedDemoData(): Promise<void> {
  if (await db.users.count()) return;
  const users: User[] = [
    {
      id: "u-student",
      fullName: "Nguyễn Văn A",
      email: "student@demo.vn",
      password: "123456",
      role: "student",
      avatarUrl: "https://i.pravatar.cc/100?img=12",
      phone: "0901234567",
      level: "HSK 2",
      status: "active",
      createdAt: now,
    },
    {
      id: "u-admin",
      fullName: "Quản trị viên",
      email: "admin@demo.vn",
      password: "123456",
      role: "admin",
      avatarUrl: "https://i.pravatar.cc/100?img=68",
      phone: "",
      level: "",
      status: "active",
      createdAt: now,
    },
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `u-${i}`,
      fullName: `Học viên mẫu ${i + 1}`,
      email: `student${i + 1}@demo.vn`,
      password: "123456",
      role: "student" as const,
      avatarUrl: `https://i.pravatar.cc/100?img=${20 + i}`,
      phone: "",
      level: `HSK ${(i % 4) + 1}`,
      status: "active" as const,
      createdAt: now,
    })),
  ];
  const courses: Course[] = [
    "HSK 1 – Nhập môn",
    "HSK 2 – Giao tiếp cơ bản",
    "HSK 3 – Đọc hiểu",
    "HSK 4 – Ngữ pháp nâng cao",
  ].map((title, i) => ({
    id: `c-${i + 1}`,
    title,
    description:
      "Lộ trình bài bản, thực tế giúp bạn tự tin sử dụng tiếng Trung mỗi ngày.",
    level: `HSK ${i + 1}`,
    thumbnailUrl: `https://images.unsplash.com/photo-${i === 0 ? "1547981609-4b6bf67db7d0" : "1528360983277-13d401cdc186"}?auto=format&fit=crop&w=900&q=80`,
    progress: i === 0 ? 60 : i === 1 ? 32 : 0,
    totalLessons: 3,
    completedLessons: i === 0 ? 2 : i === 1 ? 1 : 0,
    status: "active",
    createdAt: now,
  }));
  const lessons: Lesson[] = courses.flatMap((c) =>
    Array.from({ length: 3 }, (_, i) => ({
      id: `l-${c.id}-${i + 1}`,
      courseId: c.id,
      title: `Bài ${i + 1}: ${["Chào hỏi và giới thiệu", "Gia đình và bạn bè", "Luyện nghe thực tế"][i]}`,
      description: "Video bài giảng và bài luyện tập tương tác.",
      orderIndex: i + 1,
      duration: 18 + i * 4,
      status: (c.completedLessons > i ? "completed" : "available") as
        "completed" | "available",
    })),
  );
  const videos: Video[] = lessons.map((l, i) => ({
    id: `v-${i + 1}`,
    lessonId: l.id,
    courseId: l.courseId,
    title: l.title,
    description: l.description,
    videoUrl:
      "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    thumbnailUrl: courses.find((c) => c.id === l.courseId)?.thumbnailUrl ?? "",
    duration: l.duration,
    orderIndex: l.orderIndex,
    status: "active",
    createdAt: now,
  }));
  const examples = [
    [
      "你好",
      "nǐ hǎo",
      "Xin chào",
      "你好，我叫王明。",
      "Xin chào, tôi tên là Vương Minh.",
    ],
    [
      "朋友",
      "péng yǒu",
      "Bạn bè",
      "他是我的好朋友。",
      "Anh ấy là bạn tốt của tôi.",
    ],
    [
      "学习",
      "xué xí",
      "Học tập",
      "我每天学习中文。",
      "Tôi học tiếng Trung mỗi ngày.",
    ],
    [
      "谢谢",
      "xiè xie",
      "Cảm ơn",
      "谢谢你的帮助。",
      "Cảm ơn sự giúp đỡ của bạn.",
    ],
  ];
  const sets: FlashcardSet[] = Array.from({ length: 4 }, (_, i) => ({
    id: `fs-${i + 1}`,
    title: `HSK ${i + 1} – Từ vựng nền tảng`,
    description: "Học từ vựng theo chủ đề với ví dụ dễ nhớ.",
    level: `HSK ${i + 1}`,
    category: "Từ vựng",
    totalCards: examples.length,
    createdBy: "u-admin",
    createdAt: now,
    status: "active",
  }));
  const cards: Flashcard[] = sets.flatMap((s) =>
    examples.map((e, i) => ({
      id: `fc-${s.id}-${i}`,
      setId: s.id,
      hanzi: e[0],
      pinyin: e[1],
      meaning: e[2],
      exampleChinese: e[3],
      exampleVietnamese: e[4],
      imageUrl: "",
      audioUrl: "",
      isFavorite: false,
      learnedCount: 0,
      createdAt: now,
    })),
  );
  const exercises: Exercise[] = Array.from({ length: 4 }, (_, i) => ({
    id: `ex-${i + 1}`,
    courseId: `c-${i + 1}`,
    title: `HSK ${i + 1} – Kiểm tra tổng hợp`,
    description: "Bài kiểm tra nhanh giúp củng cố kiến thức sau mỗi cấp độ.",
    level: `HSK ${i + 1}`,
    exerciseType: "Trắc nghiệm",
    durationMinutes: 15,
    totalQuestions: 5,
    passingScore: 60,
    status: "active",
    createdBy: "u-admin",
    createdAt: now,
  }));
  const questions: Question[] = exercises.flatMap((e, ei) =>
    Array.from({ length: 5 }, (_, i) => ({
      id: `q-${ei + 1}-${i + 1}`,
      exerciseId: e.id,
      orderIndex: i + 1,
      questionType: "multiple-choice",
      passage: "",
      questionText: [
        "Chọn nghĩa đúng của 你好",
        "Chọn từ thích hợp: 我是___。",
        "Từ nào có nghĩa là bạn bè?",
        "Chọn câu đúng ngữ pháp.",
        "Chọn đáp án phù hợp.",
      ][i],
      audioUrl: "",
      imageUrl: "",
      explanation: "Đây là đáp án được dùng trong tình huống giao tiếp cơ bản.",
      score: 20,
    })),
  );
  const choices: Choice[] = questions
    .flatMap(
      (q) =>
        [
          ["A", "你好"],
          ["B", "朋友"],
          ["C", "学习"],
          ["D", "谢谢"].map((v) => v),
        ] as unknown as string[][],
    )
    .map((x, i) => ({
      id: `ch-${i}`,
      questionId: questions[Math.floor(i / 4)].id,
      label: x[0],
      content: x[1],
      isCorrect: i % 4 === 0,
    }));
  const speaking: SpeakingExercise[] = examples
    .concat([
      [
        "再见",
        "zài jiàn",
        "Tạm biệt",
        "再见，明天见。",
        "Hẹn gặp lại, mai gặp.",
      ],
    ])
    .map((e, i) => ({
      id: `sp-${i + 1}`,
      title: `Luyện nói câu ${i + 1}`,
      referenceText: e[3],
      pinyin: e[1],
      translation: e[4],
      level: "HSK 1",
      durationSeconds: 30,
    }));
  const activities: Activity[] = Array.from({ length: 10 }, (_, i) => ({
    id: `a-${i}`,
    userId: "u-student",
    activityType: "learning",
    title: ["Hoàn thành bài học", "Luyện flashcard", "Làm bài HSK"][i % 3],
    description: "Tiếp tục duy trì nhịp học của bạn.",
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  }));
  const enrollments: CourseEnrollment[] = courses.flatMap((course) =>
    users
      .filter((user) => user.role === "student")
      .slice(0, 3)
      .map((user) => ({
        id: `enrollment-${course.id}-${user.id}`,
        courseId: course.id,
        studentId: user.id,
        enrolledAt: now,
        status: "active" as const,
      })),
  );
  await db.transaction(
    "rw",
    [
      db.users,
      db.courses,
      db.lessons,
      db.videos,
      db.flashcardSets,
      db.flashcards,
      db.exercises,
      db.questions,
      db.choices,
      db.speakingExercises,
      db.activities,
      db.courseEnrollments,
    ],
    async () => {
      await Promise.all([
        db.users.bulkAdd(users),
        db.courses.bulkAdd(courses),
        db.lessons.bulkAdd(lessons),
        db.videos.bulkAdd(videos),
        db.flashcardSets.bulkAdd(sets),
        db.flashcards.bulkAdd(cards),
        db.exercises.bulkAdd(exercises),
        db.questions.bulkAdd(questions),
        db.choices.bulkAdd(choices),
        db.speakingExercises.bulkAdd(speaking),
        db.activities.bulkAdd(activities),
        db.courseEnrollments.bulkAdd(enrollments),
      ]);
    },
  );
}
export async function initializeDatabase(): Promise<void> {
  await db.open();
  await seedDemoData();
  await ensureHskCourseDemoData();
}
export async function clearDatabase(): Promise<void> {
  await db.delete();
}
export async function resetDemoData(): Promise<void> {
  await clearDatabase();
  await db.open();
  await seedDemoData();
  await ensureHskCourseDemoData();
}

async function ensureHskCourseDemoData(): Promise<void> {
  const course =
    (await db.courses.where("level").equals("HSK 4").first()) ??
    (await db.courses.toCollection().first());
  if (!course) return;

  const demoExercises: Exercise[] = [
    {
      id: "ex-hsk-cloze-demo",
      courseId: course.id,
      title: "HSK 4 - Hoàn thành đoạn văn",
      description:
        "Chọn từ phù hợp với nghĩa và ngữ pháp để điền vào từng vị trí trống.",
      level: "HSK 4",
      exerciseType: "Đục lỗ đoạn văn",
      durationMinutes: 20,
      totalQuestions: 4,
      passingScore: 60,
      status: "active",
      createdBy: "u-admin",
      createdAt: now,
    },
    {
      id: "ex-hsk-reading-demo",
      courseId: course.id,
      title: "HSK 4 - Giải thích từ trong ngữ cảnh",
      description:
        "Đọc đoạn văn và chọn cách giải thích đúng cho từ hoặc cụm từ được hỏi.",
      level: "HSK 4",
      exerciseType: "Đọc hiểu từ gạch chân",
      durationMinutes: 15,
      totalQuestions: 4,
      passingScore: 60,
      status: "active",
      createdBy: "u-admin",
      createdAt: now,
    },
  ];
  const clozePassage =
    "买衣服只考虑价格当然不好，但是只考虑好看的也不一定对。我买衣服的（12）______是‘只买对的，不买贵的’。第一，自己穿着（13）______；第二，衣服的质量要好，而且又不能太贵。（14）______我来说，衣服的样子流行不流行并不重要。";
  const readingPassage =
    "大家好，欢迎乘船来参观美丽的漓江。漓江是中国南方有名的旅游风景区，许多国内外的游客都来此游玩儿。这里不但交通方便，还住着很多少数民族，如壮族、苗族等，而且还有许多好吃的食品，如漓江啤酒鱼、桂林米粉、荷包鸭等。";
  const demoQuestions: Question[] = [
    [
      "cloze-12",
      "Chọn từ phù hợp cho vị trí (12)",
      "标准",
      "Cách chọn quần áo được nói đến là một tiêu chuẩn.",
      "B",
    ],
    [
      "cloze-13",
      "Chọn từ phù hợp cho vị trí (13)",
      "舒服",
      "舒服 diễn tả cảm giác thoải mái khi mặc.",
      "A",
    ],
    [
      "cloze-14",
      "Chọn từ phù hợp cho vị trí (14)",
      "对",
      "对我来说 có nghĩa là ‘đối với tôi’.",
      "A",
    ],
    [
      "cloze-15",
      "Chọn từ phù hợp cho vị trí (15)",
      "些",
      "些 dùng với danh từ số nhiều không xác định.",
      "B",
    ],
  ].map(([suffix, questionText, , explanation], index) => ({
    id: `q-${suffix}`,
    exerciseId: "ex-hsk-cloze-demo",
    orderIndex: index + 1,
    questionType: "cloze-passage" as const,
    passage: clozePassage,
    questionText,
    audioUrl: "",
    imageUrl: "",
    explanation,
    score: 25,
  }));
  const readingQuestions: Question[] = [
    [
      "reading-25",
      "Trong đoạn văn, từ “此” chỉ điều gì?",
      "漓江",
      "此 thay cho địa điểm vừa được nhắc tới là 漓江.",
    ],
    [
      "reading-26",
      "“壮族” trong đoạn văn là gì?",
      "少数民族",
      "壮族 là tên một dân tộc thiểu số tại Trung Quốc.",
    ],
    [
      "reading-27",
      "“桂林米粉” thuộc nhóm nào?",
      "食品",
      "桂林米粉 là một món ăn đặc trưng của Quế Lâm.",
    ],
    [
      "reading-28",
      "“乱扔垃圾” có nghĩa là gì?",
      "扔垃圾",
      "乱扔垃圾 nghĩa là vứt rác bừa bãi.",
    ],
  ].map(([suffix, questionText, , explanation], index) => ({
    id: `q-${suffix}`,
    exerciseId: "ex-hsk-reading-demo",
    orderIndex: index + 1,
    questionType: "reading-comprehension" as const,
    passage: readingPassage,
    questionText,
    audioUrl: "",
    imageUrl: "",
    explanation,
    score: 25,
  }));
  const clozeChoices = [
    ["水平", "标准", "方式", "办法"],
    ["舒服", "齐全", "时髦", "严肃"],
    ["对", "从", "拿", "据"],
    ["片", "些", "项", "群"],
  ];
  const readingChoices = [
    ["国外", "参加", "漓江", "旅游"],
    ["国外游客", "景点", "交通", "少数民族"],
    ["地名", "食品", "饮料", "动物"],
    ["扔垃圾", "抽烟", "游玩", "环境"],
  ];
  const correctIndexes = [1, 0, 0, 1, 2, 3, 1, 0];
  const allQuestions = [...demoQuestions, ...readingQuestions];
  const allChoiceGroups = [...clozeChoices, ...readingChoices];
  const demoChoices: Choice[] = allChoiceGroups.flatMap((group, groupIndex) =>
    group.map((content, choiceIndex) => ({
      id: `ch-${allQuestions[groupIndex].id}-${choiceIndex}`,
      questionId: allQuestions[groupIndex].id,
      label: String.fromCharCode(65 + choiceIndex),
      content,
      isCorrect: correctIndexes[groupIndex] === choiceIndex,
    })),
  );

  await db.transaction(
    "rw",
    [db.exercises, db.questions, db.choices, db.courseEnrollments, db.users],
    async () => {
      for (const exercise of demoExercises) {
        if (!(await db.exercises.get(exercise.id))) {
          await db.exercises.add(exercise);
        }
      }
      for (const question of allQuestions) {
        if (!(await db.questions.get(question.id))) {
          await db.questions.add(question);
        }
      }
      for (const choice of demoChoices) {
        if (!(await db.choices.get(choice.id))) await db.choices.add(choice);
      }
      const student = await db.users.where("role").equals("student").first();
      if (student) {
        const enrollmentId = `enrollment-${course.id}-${student.id}`;
        if (!(await db.courseEnrollments.get(enrollmentId))) {
          await db.courseEnrollments.add({
            id: enrollmentId,
            courseId: course.id,
            studentId: student.id,
            enrolledAt: now,
            status: "active",
          });
        }
      }
    },
  );
}
