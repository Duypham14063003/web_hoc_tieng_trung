"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import type { Choice, Exercise, Question, QuestionType } from "@/types";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/shared/ui";
import { toast } from "sonner";

type QuestionForm = {
  questionType: QuestionType;
  passage: string;
  questionText: string;
  explanation: string;
  choiceA: string;
  choiceB: string;
  choiceC: string;
  choiceD: string;
  correctLabel: string;
};
const emptyForm: QuestionForm = {
  questionType: "multiple-choice",
  passage: "",
  questionText: "",
  explanation: "",
  choiceA: "",
  choiceB: "",
  choiceC: "",
  choiceD: "",
  correctLabel: "A",
};

export default function AdminExerciseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [exercise, setExercise] = useState<Exercise>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [form, setForm] = useState<QuestionForm>(emptyForm);
  const [editingId, setEditingId] = useState<string>();
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const [exerciseRow, questionRows] = await Promise.all([
      db.exercises.get(id),
      db.questions.where("exerciseId").equals(id).sortBy("orderIndex"),
    ]);
    setExercise(exerciseRow);
    setQuestions(questionRows);
    setChoices(
      questionRows.length
        ? await db.choices
            .where("questionId")
            .anyOf(questionRows.map((question) => question.id))
            .toArray()
        : [],
    );
  }
  useEffect(() => {
    void load();
  }, [id]);

  function update(key: keyof QuestionForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function openCreate() {
    setEditingId(undefined);
    setForm(emptyForm);
    setShowForm(true);
  }
  function openEdit(question: Question) {
    const questionChoices = choices.filter(
      (choice) => choice.questionId === question.id,
    );
    setEditingId(question.id);
    setForm({
      questionType: question.questionType,
      passage: question.passage,
      questionText: question.questionText,
      explanation: question.explanation,
      choiceA:
        questionChoices.find((choice) => choice.label === "A")?.content ?? "",
      choiceB:
        questionChoices.find((choice) => choice.label === "B")?.content ?? "",
      choiceC:
        questionChoices.find((choice) => choice.label === "C")?.content ?? "",
      choiceD:
        questionChoices.find((choice) => choice.label === "D")?.content ?? "",
      correctLabel:
        questionChoices.find((choice) => choice.isCorrect)?.label ?? "A",
    });
    setShowForm(true);
  }
  async function saveQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = [form.choiceA, form.choiceB, form.choiceC, form.choiceD];
    const questionId = editingId ?? crypto.randomUUID();
    if (editingId) {
      await db.questions.update(editingId, {
        questionType: form.questionType,
        passage: form.passage,
        questionText: form.questionText,
        explanation: form.explanation,
      });
      await db.choices.where("questionId").equals(editingId).delete();
    } else {
      await db.questions.add({
        id: questionId,
        exerciseId: id,
        orderIndex: questions.length + 1,
        questionType: form.questionType,
        passage: form.passage,
        questionText: form.questionText,
        audioUrl: "",
        imageUrl: "",
        explanation: form.explanation,
        score: Math.round(100 / (questions.length + 1)),
      });
    }
    await db.choices.bulkAdd(
      values.map((content, index) => ({
        id: crypto.randomUUID(),
        questionId,
        label: String.fromCharCode(65 + index),
        content,
        isCorrect: form.correctLabel === String.fromCharCode(65 + index),
      })),
    );
    await db.exercises.update(id, {
      totalQuestions: editingId ? questions.length : questions.length + 1,
    });
    setShowForm(false);
    await load();
    toast.success(editingId ? "Đã cập nhật câu hỏi" : "Đã thêm câu hỏi");
  }
  async function removeQuestion(questionId: string) {
    await db.choices.where("questionId").equals(questionId).delete();
    await db.questions.delete(questionId);
    await db.exercises.update(id, {
      totalQuestions: Math.max(0, questions.length - 1),
    });
    await load();
    toast.success("Đã xóa câu hỏi");
  }

  if (!exercise) return <div className="page">Đang tải bài tập...</div>;
  return (
    <div className="page">
      <PageHeader
        title={exercise.title}
        description={`${exercise.level} · ${questions.length} câu hỏi`}
        action={
          <div className="flex gap-2">
            <button
              className="btn btn-soft"
              onClick={() => router.push("/admin/exercises")}
            >
              <ArrowLeft size={16} /> Quay lại
            </button>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Thêm câu hỏi
            </button>
          </div>
        }
      />
      <div className="space-y-4">
        {questions.map((question, index) => (
          <div className="card p-5" key={question.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="tag">Câu {index + 1}</span>
                  <span className="tag">
                    {questionTypeLabel(question.questionType)}
                  </span>
                </div>
                {question.passage && (
                  <p className="mt-3 max-w-4xl whitespace-pre-line rounded-xl bg-blue-50 p-4 text-sm leading-7 text-slate-700">
                    {question.passage}
                  </p>
                )}
                <h2 className="mt-3 font-bold">{question.questionText}</h2>
                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  {choices
                    .filter((choice) => choice.questionId === question.id)
                    .map((choice) => (
                      <div
                        className={`rounded-lg p-3 ${choice.isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-slate-50"}`}
                        key={choice.id}
                      >
                        <b>{choice.label}.</b> {choice.content}
                      </div>
                    ))}
                </div>
                <p className="muted mt-3 text-xs">
                  Giải thích: {question.explanation || "Chưa có giải thích"}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  className="btn btn-soft p-2"
                  onClick={() => openEdit(question)}
                >
                  <Edit3 size={15} />
                </button>
                <button
                  className="btn btn-ghost p-2 text-rose-500"
                  onClick={() => void removeQuestion(question.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {!questions.length && (
          <div className="card py-14 text-center muted">
            Bài tập chưa có câu hỏi.
          </div>
        )}
      </div>
      {showForm && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4">
          <form
            className="card max-h-[90vh] w-full max-w-2xl overflow-auto p-7"
            onSubmit={saveQuestion}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Sửa câu hỏi" : "Thêm câu hỏi"}
                </h2>
                <p className="muted mt-1 text-sm">
                  Tạo câu hỏi 4 lựa chọn kèm đoạn văn hoặc ngữ cảnh.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost p-2"
                onClick={() => setShowForm(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Loại câu hỏi
                <select
                  className="input mt-2"
                  value={form.questionType}
                  onChange={(event) =>
                    update("questionType", event.target.value)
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
              <label className="block text-sm font-semibold sm:col-span-2">
                Đoạn văn / ngữ cảnh
                <textarea
                  className="input mt-2 min-h-32 resize-y"
                  value={form.passage}
                  onChange={(event) => update("passage", event.target.value)}
                  placeholder="Nhập đoạn văn dùng chung cho câu hỏi..."
                />
              </label>
              {(
                [
                  ["questionText", "Nội dung câu hỏi"],
                  ["choiceA", "Đáp án A"],
                  ["choiceB", "Đáp án B"],
                  ["choiceC", "Đáp án C"],
                  ["choiceD", "Đáp án D"],
                ] as Array<[keyof QuestionForm, string]>
              ).map(([key, label]) => (
                <label className="block text-sm font-semibold" key={key}>
                  {label}
                  <input
                    className="input mt-2"
                    value={form[key]}
                    onChange={(event) => update(key, event.target.value)}
                    required={key !== "explanation"}
                  />
                </label>
              ))}
              <label className="block text-sm font-semibold sm:col-span-2">
                Giải thích đáp án
                <textarea
                  className="input mt-2 min-h-24 resize-y"
                  value={form.explanation}
                  onChange={(event) =>
                    update("explanation", event.target.value)
                  }
                />
              </label>
              <label className="block text-sm font-semibold">
                Đáp án đúng
                <select
                  className="input mt-2"
                  value={form.correctLabel}
                  onChange={(event) =>
                    update("correctLabel", event.target.value)
                  }
                >
                  <option>A</option>
                  <option>B</option>
                  <option>C</option>
                  <option>D</option>
                </select>
              </label>
            </div>
            <button className="btn btn-primary mt-7 w-full">
              <Save size={16} /> Lưu câu hỏi
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function questionTypeLabel(type: QuestionType): string {
  const labels: Record<QuestionType, string> = {
    "multiple-choice": "Trắc nghiệm",
    "fill-blank": "Điền từ",
    "cloze-passage": "Đục lỗ đoạn văn",
    "reading-comprehension": "Đọc hiểu từ gạch chân",
  };
  return labels[type];
}
