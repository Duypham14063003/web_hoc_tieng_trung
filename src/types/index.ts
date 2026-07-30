export type Role = "student" | "admin";
export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: Role;
  avatarUrl: string;
  phone: string;
  level: string;
  status: "active" | "locked";
  createdAt: string;
}
export interface Course {
  id: string;
  title: string;
  description: string;
  level: string;
  thumbnailUrl: string;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  status: "active" | "draft";
  createdAt: string;
}
export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  orderIndex: number;
  duration: number;
  status: "completed" | "available";
}
export interface Video {
  id: string;
  lessonId: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  videoBlob?: Blob;
  thumbnailUrl: string;
  duration: number;
  orderIndex: number;
  status: "active" | "draft";
  createdAt: string;
}
export interface CourseEnrollment {
  id: string;
  courseId: string;
  studentId: string;
  enrolledAt: string;
  status: "active" | "completed";
}
export interface FlashcardSet {
  id: string;
  title: string;
  description: string;
  level: string;
  category: string;
  totalCards: number;
  createdBy: string;
  createdAt: string;
  status: "active" | "draft";
}
export interface Flashcard {
  id: string;
  setId: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  exampleChinese: string;
  exampleVietnamese: string;
  imageUrl: string;
  audioUrl: string;
  isFavorite: boolean;
  learnedCount: number;
  createdAt: string;
}
export type QuestionType =
  "multiple-choice" | "fill-blank" | "cloze-passage" | "reading-comprehension";
export interface Exercise {
  id: string;
  courseId?: string;
  title: string;
  description: string;
  level: string;
  exerciseType: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
  status: "active" | "draft";
  createdBy: string;
  createdAt: string;
}
export interface Question {
  id: string;
  exerciseId: string;
  orderIndex: number;
  questionType: QuestionType;
  passage: string;
  questionText: string;
  audioUrl: string;
  imageUrl: string;
  explanation: string;
  score: number;
}
export interface Choice {
  id: string;
  questionId: string;
  label: string;
  content: string;
  isCorrect: boolean;
}
export interface Attempt {
  id: string;
  exerciseId: string;
  studentId: string;
  startedAt: string;
  submittedAt: string;
  totalScore: number;
  correctCount: number;
  wrongCount: number;
  status: "in-progress" | "submitted";
}
export interface AttemptAnswer {
  id: string;
  attemptId: string;
  questionId: string;
  selectedChoiceId: string;
  textAnswer: string;
  isCorrect: boolean;
  earnedScore: number;
}
export interface SpeakingExercise {
  id: string;
  title: string;
  referenceText: string;
  pinyin: string;
  translation: string;
  level: string;
  durationSeconds: number;
}
export interface SpeakingAttempt {
  id: string;
  exerciseId: string;
  studentId: string;
  audioBlob?: Blob;
  transcript: string;
  accuracyScore: number;
  fluencyScore: number;
  completenessScore: number;
  pronunciationScore: number;
  totalScore: number;
  feedback: string;
  createdAt: string;
}
export interface Activity {
  id: string;
  userId: string;
  activityType: string;
  title: string;
  description: string;
  createdAt: string;
}
