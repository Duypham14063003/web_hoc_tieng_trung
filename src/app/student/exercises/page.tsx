"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Exercise } from "@/types";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/shared/ui";
import { CheckCircle2, Clock3, ArrowRight } from "lucide-react";
export default function Exercises() {
  const [items, setItems] = useState<Exercise[]>([]);
  const router = useRouter();
  useEffect(() => {
    db.exercises
      .toArray()
      .then((rows) =>
        setItems(rows.filter((exercise) => exercise.status === "active")),
      );
  }, []);
  return (
    <div className="page">
      <PageHeader
        title="Bài tập HSK"
        description="Kiểm tra và củng cố kiến thức theo từng cấp độ."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((e) => (
          <div className="card p-6" key={e.id}>
            <div className="flex justify-between">
              <span className="tag">{e.level}</span>
              <span className="flex items-center gap-1 text-xs muted">
                <Clock3 size={14} /> {e.durationMinutes} phút
              </span>
            </div>
            <h2 className="mt-4 font-bold">{e.title}</h2>
            <p className="muted mt-2 text-sm leading-6">{e.description}</p>
            <div className="mt-5 flex items-center gap-4 text-xs muted">
              <span>{e.totalQuestions} câu hỏi</span>
              <span>Đạt từ {e.passingScore} điểm</span>
            </div>
            <button
              className="btn btn-primary mt-5 w-full"
              onClick={() => router.push(`/student/exercises/${e.id}`)}
            >
              Bắt đầu <ArrowRight size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
