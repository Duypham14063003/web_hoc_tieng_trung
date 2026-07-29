"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Choice, Exercise, Question } from "@/types";
import { db } from "@/lib/db";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Clock3, Send } from "lucide-react";
export default function TakeExercise() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [exercise, setExercise] = useState<Exercise>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [time, setTime] = useState(0);
  const draftKey = `chinesepro-exercise-draft-${id}`;
  useEffect(() => {
    Promise.all([
      db.exercises.get(id),
      db.questions.where("exerciseId").equals(id).sortBy("orderIndex"),
    ]).then(async ([e, q]) => {
      setExercise(e);
      setQuestions(q);
      setTime((e?.durationMinutes ?? 15) * 60);
      const c = await db.choices
        .where("questionId")
        .anyOf(q.map((x) => x.id))
        .toArray();
      setChoices(c);
    });
  }, [id]);
  useEffect(() => {
    const draft = localStorage.getItem(draftKey);
    if (draft) {
      try {
        setAnswers(JSON.parse(draft) as Record<string, string>);
      } catch {
        localStorage.removeItem(draftKey);
      }
    }
  }, [draftKey]);
  useEffect(() => {
    if (!time || !questions.length) return;
    const t = setInterval(() => setTime((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [time, questions.length]);
  async function submit() {
    if (!exercise) return;
    const attemptId = crypto.randomUUID();
    let correct = 0;
    const aa = questions.map((q) => {
      const choice = choices.find((c) => c.id === answers[q.id]);
      const ok = Boolean(choice?.isCorrect);
      if (ok) correct++;
      return {
        id: crypto.randomUUID(),
        attemptId,
        questionId: q.id,
        selectedChoiceId: answers[q.id] ?? "",
        textAnswer: "",
        isCorrect: ok,
        earnedScore: ok ? q.score : 0,
      };
    });
    await db.attempts.add({
      id: attemptId,
      exerciseId: id,
      studentId: "u-student",
      startedAt: new Date(
        Date.now() - (exercise.durationMinutes * 60 - time) * 1000,
      ).toISOString(),
      submittedAt: new Date().toISOString(),
      totalScore: (correct / questions.length) * 100,
      correctCount: correct,
      wrongCount: questions.length - correct,
      status: "submitted",
    });
    await db.attemptAnswers.bulkAdd(aa);
    localStorage.removeItem(draftKey);
    toast.success("Đã nộp bài");
    router.push(`/student/exercises/${id}/result?attempt=${attemptId}`);
  }
  if (!exercise || !questions.length)
    return <div className="page">Đang tải bài tập...</div>;
  const q = questions[current];
  const qChoices = choices.filter((c) => c.questionId === q.id);
  function selectAnswer(questionId: string, choiceId: string) {
    const next = { ...answers, [questionId]: choiceId };
    setAnswers(next);
    localStorage.setItem(draftKey, JSON.stringify(next));
  }
  return (
    <div className="page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{exercise.title}</h1>
          <p className="muted mt-1 text-sm">
            Câu {current + 1} / {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-blue-600 shadow-sm">
          <Clock3 size={18} />
          {Math.floor(Math.max(time, 0) / 60)
            .toString()
            .padStart(2, "0")}
          :{(Math.max(time, 0) % 60).toString().padStart(2, "0")}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="card h-fit p-5">
          <p className="mb-4 text-sm font-bold">Danh sách câu</p>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((x, i) => (
              <button
                key={x.id}
                className={`btn p-2 text-xs ${i === current ? "btn-primary" : answers[x.id] ? "btn-soft" : "bg-slate-50"}`}
                onClick={() => setCurrent(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button className="btn btn-primary mt-7 w-full" onClick={submit}>
            <Send size={15} /> Nộp bài
          </button>
        </aside>
        <div className="card p-7">
          <p className="muted text-sm">Câu hỏi {current + 1}</p>
          <h2 className="mt-5 text-xl font-bold leading-8">{q.questionText}</h2>
          <div className="mt-7 space-y-3">
            {qChoices.map((c) => (
              <button
                key={c.id}
                className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${answers[q.id] === c.id ? "border-blue-500 bg-blue-50" : "border-slate-100 hover:border-blue-200"}`}
                onClick={() => selectAnswer(q.id, c.id)}
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-sm font-bold">
                  {c.label}
                </span>
                {c.content}
              </button>
            ))}
          </div>
          <div className="mt-10 flex justify-between">
            <button
              className="btn btn-ghost"
              disabled={!current}
              onClick={() => setCurrent(current - 1)}
            >
              <ArrowLeft size={16} /> Câu trước
            </button>
            <button
              className="btn btn-soft"
              disabled={current === questions.length - 1}
              onClick={() => setCurrent(current + 1)}
            >
              Câu tiếp <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
