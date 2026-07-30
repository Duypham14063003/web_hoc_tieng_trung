"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpenCheck,
  ClipboardCheck,
  Edit3,
  Plus,
  Save,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video as VideoIcon,
  X,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import type {
  Course,
  CourseEnrollment,
  Exercise,
  Lesson,
  User,
  Video,
} from "@/types";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/shared/ui";
import { toast } from "sonner";

type CourseTab = "lessons" | "exercises" | "students";
type LessonForm = {
  title: string;
  description: string;
  duration: string;
  status: "available" | "completed";
};
type VideoForm = {
  lessonId: string;
  title: string;
  description: string;
  duration: string;
  videoUrl: string;
  file?: File;
};
type ExerciseForm = {
  title: string;
  description: string;
  exerciseType: string;
  durationMinutes: string;
  passingScore: string;
  status: "active" | "draft";
};

const emptyLesson: LessonForm = {
  title: "",
  description: "",
  duration: "15",
  status: "available",
};
const emptyVideo: VideoForm = {
  lessonId: "",
  title: "",
  description: "",
  duration: "10",
  videoUrl: "",
};
const emptyExercise: ExerciseForm = {
  title: "",
  description: "",
  exerciseType: "multiple-choice",
  durationMinutes: "15",
  passingScore: "60",
  status: "active",
};

export default function AdminCourseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<CourseTab>("lessons");
  const [course, setCourse] = useState<Course>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [lessonForm, setLessonForm] = useState<LessonForm>(emptyLesson);
  const [editingLessonId, setEditingLessonId] = useState<string>();
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [videoForm, setVideoForm] = useState<VideoForm>(emptyVideo);
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [exerciseForm, setExerciseForm] = useState<ExerciseForm>(emptyExercise);
  const [showExerciseForm, setShowExerciseForm] = useState(false);

  async function load() {
    const [
      courseRow,
      lessonRows,
      videoRows,
      exerciseRows,
      studentRows,
      enrollmentRows,
    ] = await Promise.all([
      db.courses.get(id),
      db.lessons.where("courseId").equals(id).sortBy("orderIndex"),
      db.videos.where("courseId").equals(id).sortBy("orderIndex"),
      db.exercises.where("courseId").equals(id).toArray(),
      db.users.where("role").equals("student").toArray(),
      db.courseEnrollments.where("courseId").equals(id).toArray(),
    ]);
    setCourse(courseRow);
    setLessons(lessonRows);
    setVideos(videoRows);
    setExercises(exerciseRows);
    setStudents(studentRows);
    setEnrollments(enrollmentRows);
    const enrolledIds = new Set(enrollmentRows.map((item) => item.studentId));
    setSelectedStudentId(
      studentRows.find((student) => !enrolledIds.has(student.id))?.id ?? "",
    );
  }

  useEffect(() => {
    void load();
  }, [id]);

  function openCreateLesson() {
    setEditingLessonId(undefined);
    setLessonForm(emptyLesson);
    setShowLessonForm(true);
  }

  function openEditLesson(lesson: Lesson) {
    setEditingLessonId(lesson.id);
    setLessonForm({
      title: lesson.title,
      description: lesson.description,
      duration: String(lesson.duration),
      status: lesson.status,
    });
    setShowLessonForm(true);
  }

  function openVideoForm(lesson: Lesson) {
    const existing = videos.find((video) => video.lessonId === lesson.id);
    setVideoForm({
      lessonId: lesson.id,
      title: existing?.title ?? lesson.title,
      description: existing?.description ?? lesson.description,
      duration: String(existing?.duration ?? lesson.duration),
      videoUrl: existing?.videoUrl ?? "",
    });
    setShowVideoForm(true);
  }

  async function saveLesson(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = {
      title: lessonForm.title,
      description: lessonForm.description,
      duration: Number(lessonForm.duration) || 15,
      status: lessonForm.status,
    };
    if (editingLessonId) await db.lessons.update(editingLessonId, values);
    else {
      await db.lessons.add({
        id: crypto.randomUUID(),
        courseId: id,
        orderIndex: lessons.length + 1,
        ...values,
      });
      await db.courses.update(id, { totalLessons: lessons.length + 1 });
    }
    setShowLessonForm(false);
    await load();
    toast.success(editingLessonId ? "Đã cập nhật bài học" : "Đã thêm bài học");
  }

  async function removeLesson(lessonId: string) {
    await db.videos.where("lessonId").equals(lessonId).delete();
    await db.lessons.delete(lessonId);
    await db.courses.update(id, {
      totalLessons: Math.max(0, lessons.length - 1),
    });
    await load();
    toast.success("Đã xóa bài học và video liên quan");
  }

  async function saveVideo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const existing = videos.find(
      (video) => video.lessonId === videoForm.lessonId,
    );
    if (!videoForm.file && !videoForm.videoUrl && !existing) {
      toast.error("Hãy chọn file video hoặc nhập URL video");
      return;
    }
    const values = {
      lessonId: videoForm.lessonId,
      courseId: id,
      title: videoForm.title,
      description: videoForm.description,
      duration: Number(videoForm.duration) || 10,
      videoUrl: videoForm.file ? "" : videoForm.videoUrl,
      ...(videoForm.file ? { videoBlob: videoForm.file } : {}),
      thumbnailUrl: course?.thumbnailUrl ?? "",
      orderIndex:
        existing?.orderIndex ??
        lessons.find((lesson) => lesson.id === videoForm.lessonId)
          ?.orderIndex ??
        1,
      status: "active" as const,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    if (existing) await db.videos.update(existing.id, values);
    else await db.videos.add({ id: crypto.randomUUID(), ...values });
    setShowVideoForm(false);
    await load();
    toast.success(existing ? "Đã cập nhật video" : "Đã tải video lên");
  }

  async function saveExercise(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const exerciseId = crypto.randomUUID();
    await db.exercises.add({
      id: exerciseId,
      courseId: id,
      title: exerciseForm.title,
      description: exerciseForm.description,
      level: course?.level ?? "HSK 1",
      exerciseType: exerciseForm.exerciseType,
      durationMinutes: Number(exerciseForm.durationMinutes) || 15,
      totalQuestions: 0,
      passingScore: Number(exerciseForm.passingScore) || 60,
      status: exerciseForm.status,
      createdBy: "u-admin",
      createdAt: new Date().toISOString(),
    });
    setShowExerciseForm(false);
    setExerciseForm(emptyExercise);
    await load();
    toast.success("Đã tạo bài tập trong khóa học");
    router.push(`/admin/exercises/${exerciseId}`);
  }

  async function detachExercise(exerciseId: string) {
    await db.exercises.update(exerciseId, { courseId: undefined });
    await load();
    toast.success("Đã gỡ bài tập khỏi khóa học");
  }

  async function addStudent() {
    if (!selectedStudentId) {
      toast.info("Không còn học viên để thêm");
      return;
    }
    const existing = await db.courseEnrollments
      .where("[courseId+studentId]")
      .equals([id, selectedStudentId])
      .first();
    if (existing) {
      toast.info("Học viên đã tham gia khóa học");
      return;
    }
    await db.courseEnrollments.add({
      id: crypto.randomUUID(),
      courseId: id,
      studentId: selectedStudentId,
      enrolledAt: new Date().toISOString(),
      status: "active",
    });
    await load();
    toast.success("Đã thêm học viên vào khóa học");
  }

  async function removeStudent(enrollmentId: string) {
    await db.courseEnrollments.delete(enrollmentId);
    await load();
    toast.success("Đã gỡ học viên khỏi khóa học");
  }

  if (!course) return <div className="page">Đang tải khóa học...</div>;
  const enrolledStudents = enrollments
    .map((enrollment) => ({
      enrollment,
      student: students.find((student) => student.id === enrollment.studentId),
    }))
    .filter((item): item is { enrollment: CourseEnrollment; student: User } =>
      Boolean(item.student),
    );
  const enrolledIds = new Set(enrollments.map((item) => item.studentId));
  const availableStudents = students.filter(
    (student) => !enrolledIds.has(student.id),
  );

  return (
    <div className="page">
      <PageHeader
        title={course.title}
        description={`${course.level} · ${lessons.length} bài học · ${exercises.length} bài tập · ${enrollments.length} học viên`}
        action={
          <button
            className="btn btn-soft"
            onClick={() => router.push("/admin/courses")}
          >
            <ArrowLeft size={16} /> Quay lại
          </button>
        }
      />

      <div className="course-admin-tabs card mb-5">
        <CourseTabButton
          active={tab === "lessons"}
          icon={BookOpenCheck}
          label="Bài học & video"
          count={lessons.length}
          onClick={() => setTab("lessons")}
        />
        <CourseTabButton
          active={tab === "exercises"}
          icon={ClipboardCheck}
          label="Bài tập HSK"
          count={exercises.length}
          onClick={() => setTab("exercises")}
        />
        <CourseTabButton
          active={tab === "students"}
          icon={Users}
          label="Học viên"
          count={enrollments.length}
          onClick={() => setTab("students")}
        />
      </div>

      {tab === "lessons" && (
        <section>
          <div className="mb-4 flex justify-end">
            <button className="btn btn-primary" onClick={openCreateLesson}>
              <Plus size={16} /> Thêm bài học
            </button>
          </div>
          <div className="card overflow-auto p-5">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs muted">
                  <th className="p-3">STT</th>
                  <th className="p-3">Bài học</th>
                  <th className="p-3">Video</th>
                  <th className="p-3">Thời lượng</th>
                  <th className="p-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lesson) => {
                  const lessonVideo = videos.find(
                    (video) => video.lessonId === lesson.id,
                  );
                  return (
                    <tr className="border-b border-slate-50" key={lesson.id}>
                      <td className="p-3">{lesson.orderIndex}</td>
                      <td className="p-3">
                        <b>{lesson.title}</b>
                        <p className="muted mt-1 text-xs">
                          {lesson.description}
                        </p>
                      </td>
                      <td className="p-3">
                        <span
                          className={`tag ${lessonVideo ? "" : "opacity-60"}`}
                        >
                          {lessonVideo ? lessonVideo.title : "Chưa có video"}
                        </span>
                      </td>
                      <td className="p-3">{lesson.duration} phút</td>
                      <td className="p-3 text-right">
                        <button
                          className="btn btn-soft mr-2 p-2"
                          title={lessonVideo ? "Thay video" : "Tải video lên"}
                          onClick={() => openVideoForm(lesson)}
                        >
                          <Upload size={15} />
                        </button>
                        <button
                          className="btn btn-soft mr-2 p-2"
                          title="Sửa bài học"
                          onClick={() => openEditLesson(lesson)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          className="btn btn-ghost p-2 text-rose-500"
                          title="Xóa bài học"
                          onClick={() => void removeLesson(lesson.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!lessons.length && (
              <p className="py-14 text-center muted">
                Khóa học chưa có bài học. Hãy tạo bài học trước khi tải video.
              </p>
            )}
          </div>
        </section>
      )}

      {tab === "exercises" && (
        <section>
          <div className="mb-4 flex justify-end">
            <button
              className="btn btn-primary"
              onClick={() => setShowExerciseForm(true)}
            >
              <Plus size={16} /> Thêm bài tập HSK
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {exercises.map((exercise) => (
              <article className="card p-5" key={exercise.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <span className="tag">{exercise.level}</span>
                      <span className="tag">
                        {exercise.status === "active" ? "Công bố" : "Nháp"}
                      </span>
                    </div>
                    <h2 className="mt-3 font-bold">{exercise.title}</h2>
                    <p className="muted mt-2 text-sm leading-6">
                      {exercise.description}
                    </p>
                  </div>
                  <ClipboardCheck className="text-indigo-500" size={25} />
                </div>
                <p className="muted mt-4 text-xs">
                  {exercise.exerciseType} · {exercise.totalQuestions} câu ·{" "}
                  {exercise.durationMinutes} phút
                </p>
                <div className="mt-5 flex gap-2">
                  <button
                    className="btn btn-primary flex-1"
                    onClick={() =>
                      router.push(`/admin/exercises/${exercise.id}`)
                    }
                  >
                    Quản lý câu hỏi
                  </button>
                  <button
                    className="btn btn-ghost text-rose-500"
                    onClick={() => void detachExercise(exercise.id)}
                  >
                    Gỡ
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!exercises.length && (
            <div className="card py-14 text-center muted">
              Khóa học chưa có bài tập HSK.
            </div>
          )}
        </section>
      )}

      {tab === "students" && (
        <section className="card p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <select
              className="input flex-1"
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
              disabled={!availableStudents.length}
            >
              {!availableStudents.length && (
                <option value="">Tất cả học viên đã được thêm</option>
              )}
              {availableStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.fullName} · {student.email}
                </option>
              ))}
            </select>
            <button
              className="btn btn-primary"
              onClick={() => void addStudent()}
            >
              <UserPlus size={16} /> Thêm học viên
            </button>
          </div>
          <div className="overflow-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs muted">
                  <th className="p-3">Học viên</th>
                  <th className="p-3">Trình độ</th>
                  <th className="p-3">Ngày tham gia</th>
                  <th className="p-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.map(({ enrollment, student }) => (
                  <tr className="border-b border-slate-50" key={enrollment.id}>
                    <td className="p-3">
                      <b>{student.fullName}</b>
                      <p className="muted mt-1 text-xs">{student.email}</p>
                    </td>
                    <td className="p-3">{student.level}</td>
                    <td className="p-3">
                      {new Date(enrollment.enrolledAt).toLocaleDateString(
                        "vi-VN",
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        className="btn btn-ghost text-rose-500"
                        onClick={() => void removeStudent(enrollment.id)}
                      >
                        Gỡ khỏi khóa học
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!enrolledStudents.length && (
            <p className="py-12 text-center muted">
              Chưa có học viên tham gia.
            </p>
          )}
        </section>
      )}

      {showLessonForm && (
        <LessonDialog
          form={lessonForm}
          editing={Boolean(editingLessonId)}
          setForm={setLessonForm}
          onClose={() => setShowLessonForm(false)}
          onSubmit={saveLesson}
        />
      )}
      {showVideoForm && (
        <VideoDialog
          form={videoForm}
          setForm={setVideoForm}
          onClose={() => setShowVideoForm(false)}
          onSubmit={saveVideo}
        />
      )}
      {showExerciseForm && (
        <ExerciseDialog
          form={exerciseForm}
          setForm={setExerciseForm}
          onClose={() => setShowExerciseForm(false)}
          onSubmit={saveExercise}
        />
      )}
    </div>
  );
}

function CourseTabButton({
  active,
  icon: Icon,
  label,
  count,
  onClick,
}: {
  active: boolean;
  icon: typeof BookOpenCheck;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button className={active ? "active" : ""} onClick={onClick}>
      <Icon size={17} /> {label} <span>{count}</span>
    </button>
  );
}

function ModalShell({
  title,
  description,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4">
      <form
        className="card max-h-[90vh] w-full max-w-xl overflow-auto p-7"
        onSubmit={onSubmit}
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="muted mt-1 text-sm">{description}</p>
          </div>
          <button type="button" className="btn btn-ghost p-2" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </form>
    </div>
  );
}

function LessonDialog({
  form,
  editing,
  setForm,
  onClose,
  onSubmit,
}: {
  form: LessonForm;
  editing: boolean;
  setForm: React.Dispatch<React.SetStateAction<LessonForm>>;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <ModalShell
      title={editing ? "Sửa bài học" : "Thêm bài học"}
      description="Sau khi lưu, tải video trực tiếp tại dòng bài học."
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="grid gap-4">
        <FormInput
          label="Tên bài học"
          value={form.title}
          onChange={(title) => setForm({ ...form, title })}
        />
        <FormInput
          label="Mô tả"
          value={form.description}
          onChange={(description) => setForm({ ...form, description })}
        />
        <FormInput
          label="Thời lượng (phút)"
          value={form.duration}
          type="number"
          onChange={(duration) => setForm({ ...form, duration })}
        />
      </div>
      <button className="btn btn-primary mt-7 w-full">
        <Save size={16} /> Lưu bài học
      </button>
    </ModalShell>
  );
}

function VideoDialog({
  form,
  setForm,
  onClose,
  onSubmit,
}: {
  form: VideoForm;
  setForm: React.Dispatch<React.SetStateAction<VideoForm>>;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <ModalShell
      title="Video bài học"
      description="File video được lưu trực tiếp trong IndexedDB của trình duyệt."
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="grid gap-4">
        <FormInput
          label="Tên video"
          value={form.title}
          onChange={(title) => setForm({ ...form, title })}
        />
        <FormInput
          label="Mô tả"
          value={form.description}
          onChange={(description) => setForm({ ...form, description })}
        />
        <label className="text-sm font-semibold">
          File video (khuyến nghị clip ngắn)
          <input
            className="input mt-2"
            type="file"
            accept="video/*"
            onChange={(event) =>
              setForm({ ...form, file: event.target.files?.[0] })
            }
          />
        </label>
        <FormInput
          label="Hoặc Video URL"
          value={form.videoUrl}
          type="url"
          required={false}
          onChange={(videoUrl) => setForm({ ...form, videoUrl })}
        />
        <FormInput
          label="Thời lượng"
          value={form.duration}
          type="number"
          onChange={(duration) => setForm({ ...form, duration })}
        />
      </div>
      <button className="btn btn-primary mt-7 w-full">
        <VideoIcon size={16} /> Lưu video
      </button>
    </ModalShell>
  );
}

function ExerciseDialog({
  form,
  setForm,
  onClose,
  onSubmit,
}: {
  form: ExerciseForm;
  setForm: React.Dispatch<React.SetStateAction<ExerciseForm>>;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <ModalShell
      title="Thêm bài tập HSK"
      description="Bài tập được gắn tự động vào khóa học hiện tại."
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormInput
            label="Tên bài tập"
            value={form.title}
            onChange={(title) => setForm({ ...form, title })}
          />
        </div>
        <label className="text-sm font-semibold sm:col-span-2">
          Dạng bài
          <select
            className="input mt-2"
            value={form.exerciseType}
            onChange={(event) =>
              setForm({ ...form, exerciseType: event.target.value })
            }
          >
            <option value="multiple-choice">Trắc nghiệm</option>
            <option value="fill-blank">Điền từ</option>
            <option value="cloze-passage">Đục lỗ đoạn văn</option>
            <option value="reading-comprehension">Đọc hiểu từ gạch chân</option>
          </select>
        </label>
        <div className="sm:col-span-2">
          <FormInput
            label="Mô tả"
            value={form.description}
            onChange={(description) => setForm({ ...form, description })}
          />
        </div>
        <FormInput
          label="Thời gian (phút)"
          value={form.durationMinutes}
          type="number"
          onChange={(durationMinutes) => setForm({ ...form, durationMinutes })}
        />
        <FormInput
          label="Điểm đạt"
          value={form.passingScore}
          type="number"
          onChange={(passingScore) => setForm({ ...form, passingScore })}
        />
        <label className="text-sm font-semibold sm:col-span-2">
          Trạng thái
          <select
            className="input mt-2"
            value={form.status}
            onChange={(event) =>
              setForm({
                ...form,
                status: event.target.value as ExerciseForm["status"],
              })
            }
          >
            <option value="active">Công bố</option>
            <option value="draft">Bản nháp</option>
          </select>
        </label>
      </div>
      <button className="btn btn-primary mt-7 w-full">
        <ClipboardCheck size={16} /> Tạo và thêm câu hỏi
      </button>
    </ModalShell>
  );
}

function FormInput({
  label,
  value,
  type = "text",
  required = true,
  onChange,
}: {
  label: string;
  value: string;
  type?: string;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        className="input mt-2"
        type={type}
        min={type === "number" ? 1 : undefined}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
