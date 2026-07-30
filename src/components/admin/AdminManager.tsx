"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Edit3, Eye, Plus, Trash2, X } from "lucide-react";
import { db } from "@/lib/db";
import { PageHeader, SearchInput } from "@/components/shared/ui";
import { toast } from "sonner";

type Kind =
  "students" | "courses" | "videos" | "flashcards" | "exercises" | "results";
type Row = Record<string, string | number>;
type FormState = Record<string, string>;

const labels: Record<Kind, string> = {
  students: "Học viên",
  courses: "Khóa học",
  videos: "Video bài học",
  flashcards: "Bộ flashcard",
  exercises: "Bài tập HSK",
  results: "Kết quả học tập",
};

const initialForm: FormState = {
  title: "",
  fullName: "",
  email: "",
  password: "123456",
  phone: "",
  description: "",
  level: "HSK 1",
  category: "Từ vựng",
  status: "active",
  hanzi: "",
  pinyin: "",
  meaning: "",
  exampleChinese: "",
  exampleVietnamese: "",
  courseId: "",
  lessonId: "",
  videoUrl:
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  thumbnailUrl: "",
  duration: "10",
  durationMinutes: "15",
  passingScore: "60",
  exerciseType: "multiple-choice",
  questionText: "",
  explanation: "",
  correctLabel: "A",
  choiceA: "",
  choiceB: "",
  choiceC: "",
  choiceD: "",
};

export function AdminManager({ kind }: { kind: Kind }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string>();
  const [form, setForm] = useState<FormState>(initialForm);
  const [courses, setCourses] = useState<Row[]>([]);
  const [lessons, setLessons] = useState<Row[]>([]);

  async function loadRows() {
    const data =
      kind === "students"
        ? await db.users.toArray()
        : kind === "courses"
          ? await db.courses.toArray()
          : kind === "videos"
            ? await db.videos.toArray()
            : kind === "flashcards"
              ? await db.flashcardSets.toArray()
              : kind === "exercises"
                ? await db.exercises.toArray()
                : await db.attempts.toArray();
    setRows(data as unknown as Row[]);
  }

  useEffect(() => {
    void loadRows();
    Promise.all([db.courses.toArray(), db.lessons.toArray()]).then(
      ([courseRows, lessonRows]) => {
        setCourses(courseRows as unknown as Row[]);
        setLessons(lessonRows as unknown as Row[]);
        setForm((current) => ({
          ...current,
          courseId: current.courseId || String(courseRows[0]?.id ?? ""),
          lessonId: current.lessonId || String(lessonRows[0]?.id ?? ""),
        }));
      },
    );
  }, [kind]);

  const title = labels[kind];
  const filtered = rows.filter((row) =>
    Object.values(row).some((value) =>
      String(value).toLowerCase().includes(q.toLowerCase()),
    ),
  );

  function update(key: string, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openCreate() {
    setEditingId(undefined);
    setForm({
      ...initialForm,
      courseId: String(courses[0]?.id ?? ""),
      lessonId: String(lessons[0]?.id ?? ""),
    });
    setShowCreate(true);
  }

  function openEdit(row: Row) {
    setEditingId(String(row.id));
    setForm((current) => ({
      ...current,
      title: String(row.title ?? ""),
      fullName: String(row.fullName ?? ""),
      email: String(row.email ?? ""),
      phone: String(row.phone ?? ""),
      description: String(row.description ?? ""),
      level: String(row.level ?? "HSK 1"),
      thumbnailUrl: String(row.thumbnailUrl ?? ""),
      videoUrl: String(row.videoUrl ?? current.videoUrl),
      duration: String(row.duration ?? "10"),
      durationMinutes: String(row.durationMinutes ?? "15"),
      passingScore: String(row.passingScore ?? "60"),
      exerciseType: String(row.exerciseType ?? "multiple-choice"),
      status: String(row.status ?? "active"),
      courseId: String(row.courseId ?? current.courseId),
      lessonId: String(row.lessonId ?? current.lessonId),
    }));
    setShowCreate(true);
  }

  async function remove(id: string) {
    if (kind === "students") await db.users.delete(id);
    if (kind === "courses") await db.courses.delete(id);
    if (kind === "videos") await db.videos.delete(id);
    if (kind === "flashcards") {
      await db.flashcards.where("setId").equals(id).delete();
      await db.flashcardSets.delete(id);
    }
    if (kind === "exercises") {
      const questionIds = (
        await db.questions.where("exerciseId").equals(id).toArray()
      ).map((question) => question.id);
      await db.choices.where("questionId").anyOf(questionIds).delete();
      await db.questions.where("exerciseId").equals(id).delete();
      await db.exercises.delete(id);
    }
    if (kind === "results") await db.attempts.delete(id);
    await loadRows();
    toast.success("Đã xóa dữ liệu");
  }

  async function createRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const createdAt = new Date().toISOString();
    if (kind === "flashcards") {
      const setId = crypto.randomUUID();
      await db.flashcardSets.add({
        id: setId,
        title: form.title,
        description: form.description,
        level: form.level,
        category: form.category,
        totalCards: 0,
        createdBy: "u-admin",
        createdAt,
        status: form.status as "active" | "draft",
      });
    }
    if (kind === "videos") {
      const video = {
        lessonId: form.lessonId,
        courseId: form.courseId,
        title: form.title,
        description: form.description,
        videoUrl: form.videoUrl,
        thumbnailUrl:
          form.thumbnailUrl || courses[0]?.thumbnailUrl?.toString() || "",
        duration: Number(form.duration) || 10,
        orderIndex: 99,
        status: form.status as "active" | "draft",
        createdAt,
      };
      if (editingId) await db.videos.update(editingId, video);
      else await db.videos.add({ id: crypto.randomUUID(), ...video });
      /*
       * The same form is used for create and edit so the admin never loses
       * the URL or lesson relationship when correcting a video.
       */
    }
    if (kind === "students") {
      const student = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        level: form.level,
        status: form.status as "active" | "locked",
      };
      if (editingId) await db.users.update(editingId, student);
      else
        await db.users.add({
          id: crypto.randomUUID(),
          ...student,
          password: form.password,
          role: "student",
          avatarUrl: "https://i.pravatar.cc/100?img=12",
          status: form.status as "active" | "locked",
          createdAt,
        });
    }
    if (kind === "courses") {
      const course = {
        title: form.title,
        description: form.description,
        level: form.level,
        thumbnailUrl: form.thumbnailUrl,
        status: form.status as "active" | "draft",
      };
      if (editingId) await db.courses.update(editingId, course);
      else
        await db.courses.add({
          id: crypto.randomUUID(),
          ...course,
          progress: 0,
          totalLessons: 0,
          completedLessons: 0,
          status: form.status as "active" | "draft",
          createdAt,
        });
    }
    if (kind === "exercises") {
      if (editingId) {
        await db.exercises.update(editingId, {
          title: form.title,
          description: form.description,
          level: form.level,
          courseId: form.courseId || undefined,
          exerciseType: form.exerciseType,
          durationMinutes: Number(form.durationMinutes) || 15,
          passingScore: Number(form.passingScore) || 60,
          status: form.status as "active" | "draft",
        });
      } else {
        const exerciseId = crypto.randomUUID();
        await db.exercises.add({
          id: exerciseId,
          courseId: form.courseId || undefined,
          title: form.title,
          description: form.description,
          level: form.level,
          exerciseType: form.exerciseType,
          durationMinutes: Number(form.durationMinutes) || 15,
          totalQuestions: 0,
          passingScore: Number(form.passingScore) || 60,
          status: form.status as "active" | "draft",
          createdBy: "u-admin",
          createdAt,
        });
      }
    }
    setShowCreate(false);
    setEditingId(undefined);
    setForm(initialForm);
    await loadRows();
    toast.success(`Đã tạo ${title.toLowerCase()}`);
  }

  function exportCsv() {
    const csv = filtered.map((row) => Object.values(row).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `${kind}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success("Đã xuất CSV");
  }

  return (
    <div className="page">
      <PageHeader
        title={`Quản lý ${title.toLowerCase()}`}
        description="Dữ liệu demo được lưu trực tiếp trong IndexedDB."
        action={
          <div className="flex gap-2">
            <button className="btn btn-soft" onClick={exportCsv}>
              <Download size={16} /> Xuất CSV
            </button>
            {kind !== "results" && (
              <button className="btn btn-primary" onClick={openCreate}>
                <Plus size={16} /> Thêm mới
              </button>
            )}
          </div>
        }
      />
      <div className="mb-5 max-w-sm">
        <SearchInput value={q} onChange={setQ} />
      </div>
      <div className="card overflow-auto p-5">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs muted">
              <th className="p-3">Tên / tiêu đề</th>
              <th className="p-3">Thông tin</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr className="border-b border-slate-50" key={String(row.id)}>
                <td className="p-3 font-semibold">
                  {String(row.fullName ?? row.title ?? row.name ?? row.id)}
                </td>
                <td className="p-3 muted">
                  {String(
                    row.email ??
                      row.level ??
                      row.description ??
                      row.exerciseId ??
                      "Dữ liệu",
                  )}
                </td>
                <td className="p-3">
                  <span className="tag">{String(row.status ?? "active")}</span>
                </td>
                <td className="p-3 text-right">
                  {kind === "flashcards" && (
                    <button
                      className="btn btn-soft mr-2 p-2 text-xs"
                      onClick={() =>
                        router.push(`/admin/flashcards/${String(row.id)}`)
                      }
                    >
                      Xem thẻ
                    </button>
                  )}
                  {kind === "exercises" && (
                    <button
                      className="btn btn-soft mr-2 p-2 text-xs"
                      onClick={() =>
                        router.push(`/admin/exercises/${String(row.id)}`)
                      }
                      aria-label="Xem câu hỏi"
                    >
                      <Eye size={16} />
                    </button>
                  )}
                  {kind === "courses" && (
                    <button
                      className="btn btn-soft mr-2 p-2 text-xs"
                      onClick={() =>
                        router.push(`/admin/courses/${String(row.id)}`)
                      }
                      aria-label="Xem bài học"
                    >
                      <Eye size={16} />
                    </button>
                  )}
                  {kind !== "flashcards" && kind !== "results" && (
                    <button
                      className="btn btn-soft mr-2 p-2"
                      onClick={() => openEdit(row)}
                      aria-label="Sửa"
                    >
                      <Edit3 size={16} />
                    </button>
                  )}
                  <button
                    className="btn btn-ghost p-2 text-rose-500"
                    onClick={() => void remove(String(row.id))}
                    aria-label="Xóa"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <p className="py-12 text-center muted">Không tìm thấy dữ liệu.</p>
        )}
      </div>
      {showCreate && (
        <CreateDialog
          kind={kind}
          title={editingId ? `Sửa ${title.toLowerCase()}` : title}
          form={form}
          courses={courses}
          lessons={lessons}
          update={update}
          onClose={() => setShowCreate(false)}
          onSubmit={createRecord}
        />
      )}
    </div>
  );
}

function CreateDialog({
  kind,
  title,
  form,
  courses,
  lessons,
  update,
  onClose,
  onSubmit,
}: {
  kind: Kind;
  title: string;
  form: FormState;
  courses: Row[];
  lessons: Row[];
  update: (key: string, value: string) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const field = (
    key: string,
    label: string,
    type = "text",
    required = true,
  ) => (
    <label className="block text-sm font-semibold" key={key}>
      {label}
      <input
        className="input mt-2"
        type={type}
        value={form[key]}
        onChange={(event) => update(key, event.target.value)}
        required={required}
      />
    </label>
  );
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4">
      <form
        className="card max-h-[90vh] w-full max-w-2xl overflow-auto p-7"
        onSubmit={onSubmit}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Thêm {title.toLowerCase()}</h2>
            <p className="muted mt-1 text-sm">
              {kind === "flashcards" || kind === "exercises"
                ? "Lưu thông tin trước, sau đó thêm nội dung chi tiết ở trang quản lý."
                : "Thông tin sẽ được lưu ngay vào IndexedDB."}
            </p>
          </div>
          <button type="button" className="btn btn-ghost p-2" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {kind === "students" && (
            <>
              {field("fullName", "Họ và tên")}
              {field("email", "Email", "email")}
              {field("phone", "Số điện thoại", "tel", false)}
              {field("password", "Mật khẩu", "password")}
              {field("level", "Trình độ")}
              <StudentStatusField value={form.status} update={update} />
            </>
          )}
          {kind === "courses" && (
            <>
              {field("title", "Tên khóa học")}
              {field("level", "HSK level")}
              {field("description", "Mô tả")}
              {field("thumbnailUrl", "Thumbnail URL", "url", false)}
              <StatusField value={form.status} update={update} />
            </>
          )}
          {kind === "flashcards" && (
            <>
              {field("title", "Tên bộ thẻ")}
              {field("level", "HSK level", "text")}
              {field("description", "Mô tả")}
              {field("category", "Chủ đề")}
              <StatusField value={form.status} update={update} />
            </>
          )}
          {kind === "videos" && (
            <>
              {field("title", "Tên video")}
              {field("duration", "Thời lượng (phút)", "number")}
              {field("description", "Mô tả")}
              {field("videoUrl", "Video URL", "url")}
              <SelectField
                label="Khóa học"
                value={form.courseId}
                options={courses}
                onChange={(value) => update("courseId", value)}
              />
              <SelectField
                label="Bài học"
                value={form.lessonId}
                options={lessons.filter(
                  (lesson) =>
                    !form.courseId || lesson.courseId === form.courseId,
                )}
                onChange={(value) => update("lessonId", value)}
              />
              {field("thumbnailUrl", "Thumbnail URL", "url", false)}
              <StatusField value={form.status} update={update} />
            </>
          )}
          {kind === "exercises" && (
            <>
              {field("title", "Tên bài tập")}
              {field("level", "HSK level")}
              {field("description", "Mô tả")}
              <SelectField
                label="Khóa học"
                value={form.courseId}
                options={courses}
                onChange={(value) => update("courseId", value)}
              />
              <label className="block text-sm font-semibold">
                Dạng bài
                <select
                  className="input mt-2"
                  value={form.exerciseType}
                  onChange={(event) =>
                    update("exerciseType", event.target.value)
                  }
                >
                  <option value="multiple-choice">Trắc nghiệm</option>
                  <option value="fill-blank">Điền từ</option>
                  <option value="cloze-passage">Đục lỗ đoạn văn</option>
                  <option value="reading-comprehension">
                    Đọc hiểu từ gạch chân
                  </option>
                </select>
              </label>
              {field("durationMinutes", "Thời gian (phút)", "number")}
              {field("passingScore", "Điểm đạt", "number")}
              <StatusField value={form.status} update={update} />
            </>
          )}
        </div>
        <button className="btn btn-primary mt-7 w-full" type="submit">
          Lưu {title.toLowerCase()}
        </button>
      </form>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Row[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select
        className="input mt-2"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      >
        {options.map((option) => (
          <option key={String(option.id)} value={String(option.id)}>
            {String(option.title ?? option.id)}
          </option>
        ))}
      </select>
    </label>
  );
}

function StatusField({
  value,
  update,
}: {
  value: string;
  update: (key: string, value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      Trạng thái
      <select
        className="input mt-2"
        value={value}
        onChange={(event) => update("status", event.target.value)}
      >
        <option value="active">Đã công bố</option>
        <option value="draft">Bản nháp</option>
      </select>
    </label>
  );
}

function StudentStatusField({
  value,
  update,
}: {
  value: string;
  update: (key: string, value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      Trạng thái
      <select
        className="input mt-2"
        value={value}
        onChange={(event) => update("status", event.target.value)}
      >
        <option value="active">Đang hoạt động</option>
        <option value="locked">Đã khóa</option>
      </select>
    </label>
  );
}
