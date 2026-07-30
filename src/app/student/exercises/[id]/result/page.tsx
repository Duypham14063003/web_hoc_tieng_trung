"use client";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import type {
  Attempt,
  Exercise,
  Question,
  AttemptAnswer,
  Choice,
} from "@/types";
import { PageHeader } from "@/components/shared/ui";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Printer,
  RotateCcw,
} from "lucide-react";
export default function Result() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<{
    a: Attempt;
    q: Question[];
    aa: AttemptAnswer[];
    c: Choice[];
    e: Exercise;
  } | null>(null);
  useEffect(() => {
    const aid = params.get("attempt");
    if (!aid) return;
    Promise.all([
      db.attempts.get(aid),
      db.questions.where("exerciseId").equals(id).sortBy("orderIndex"),
      db.attemptAnswers.where("attemptId").equals(aid).toArray(),
      db.exercises.get(id),
    ]).then(async ([a, q, aa, e]) => {
      if (a && e)
        setData({
          a,
          q,
          aa,
          c: await db.choices
            .where("questionId")
            .anyOf(q.map((x) => x.id))
            .toArray(),
          e,
        });
    });
  }, [id, params]);
  if (!data) return <div className="page">Đang tải kết quả...</div>;
  return (
    <div className="page">
      <button
        className="btn btn-ghost mb-4 pl-0"
        onClick={() => router.push(`/student/exercises/${id}`)}
      >
        <ArrowLeft size={16} /> Quay lại bài tập
      </button>
      <PageHeader
        title="Kết quả bài tập"
        description={data.e.title}
        action={
          <div className="flex gap-2">
            <button className="btn btn-soft" onClick={() => window.print()}>
              <Printer size={16} /> In kết quả
            </button>
            <button
              className="btn btn-primary"
              onClick={() => router.push(`/student/exercises/${id}`)}
            >
              <RotateCcw size={16} /> Làm lại
            </button>
          </div>
        }
      />
      <div className="grid gap-5 md:grid-cols-3">
        <div className="card p-6 text-center md:col-span-1">
          <div
            className="mx-auto grid h-32 w-32 place-items-center rounded-full"
            style={{
              background: `conic-gradient(#3564e8 ${data.a.totalScore}%,#edf1f8 0)`,
            }}
          >
            <div className="grid h-24 w-24 place-items-center rounded-full bg-white">
              <b className="text-3xl">{Math.round(data.a.totalScore)}</b>
            </div>
          </div>
          <p className="mt-5 font-bold text-emerald-600">
            {data.a.totalScore >= data.e.passingScore
              ? "Đạt yêu cầu"
              : "Chưa đạt"}
          </p>
        </div>
        <div className="card p-6 md:col-span-2">
          <h2 className="font-bold">Tóm tắt</h2>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div>
              <b className="text-2xl">{data.a.correctCount}</b>
              <p className="muted mt-1 text-xs">Câu đúng</p>
            </div>
            <div>
              <b className="text-2xl">{data.a.wrongCount}</b>
              <p className="muted mt-1 text-xs">Câu sai</p>
            </div>
            <div>
              <b className="text-2xl">{data.q.length}</b>
              <p className="muted mt-1 text-xs">Tổng câu</p>
            </div>
          </div>
        </div>
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-bold">Chi tiết từng câu</h2>
        {data.q.map((q, i) => {
          const aa = data.aa.find((x) => x.questionId === q.id);
          const selected = data.c.find((c) => c.id === aa?.selectedChoiceId);
          const correct = data.c.find(
            (c) => c.questionId === q.id && c.isCorrect,
          );
          return (
            <div
              key={q.id}
              className="border-b border-slate-100 py-5 last:border-0"
            >
              <div className="flex gap-3">
                <span
                  className={`mt-1 ${aa?.isCorrect ? "text-emerald-500" : "text-rose-500"}`}
                >
                  {aa?.isCorrect ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <XCircle size={19} />
                  )}
                </span>
                <div>
                  <p className="font-semibold">
                    Câu {i + 1}: {q.questionText}
                  </p>
                  <p className="muted mt-2 text-sm">
                    Bạn chọn: <b>{selected?.label ?? "Chưa trả lời"}</b> · Đáp
                    án đúng: <b>{correct?.label}</b>
                  </p>
                  <p className="muted mt-1 text-xs">{q.explanation}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
