"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/shared/ui";
import type { Attempt, Exercise } from "@/types";
export default function Results() {
  const [rows, setRows] = useState<Array<Attempt & { exercise?: Exercise }>>(
    [],
  );
  useEffect(() => {
    Promise.all([
      db.attempts.where("studentId").equals("u-student").toArray(),
      db.exercises.toArray(),
    ]).then(([a, e]) =>
      setRows(
        a.map((x) => ({
          ...x,
          exercise: e.find((y) => y.id === x.exerciseId),
        })),
      ),
    );
  }, []);
  return (
    <div className="page">
      <PageHeader
        title="Kết quả học tập"
        description="Theo dõi tiến bộ qua từng bài kiểm tra."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="muted text-sm">Tổng bài đã làm</p>
          <b className="mt-3 block text-3xl">{rows.length}</b>
        </div>
        <div className="card p-5">
          <p className="muted text-sm">Điểm trung bình</p>
          <b className="mt-3 block text-3xl">
            {rows.length
              ? Math.round(
                  rows.reduce((s, x) => s + x.totalScore, 0) / rows.length,
                )
              : 85}
          </b>
        </div>
        <div className="card p-5">
          <p className="muted text-sm">Điểm cao nhất</p>
          <b className="mt-3 block text-3xl">
            {rows.length ? Math.max(...rows.map((x) => x.totalScore)) : 92}
          </b>
        </div>
      </div>
      <div className="card mt-6 overflow-auto p-5">
        <h2 className="mb-4 font-bold">Lịch sử bài làm</h2>
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs muted">
              <th className="p-3">Bài tập</th>
              <th className="p-3">Ngày làm</th>
              <th className="p-3">Điểm</th>
              <th className="p-3">Đúng / sai</th>
              <th className="p-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr className="border-b border-slate-50" key={x.id}>
                <td className="p-3 font-semibold">
                  {x.exercise?.title ?? "Bài tập"}
                </td>
                <td className="p-3">
                  {new Date(x.submittedAt).toLocaleDateString("vi-VN")}
                </td>
                <td className="p-3 font-bold text-blue-600">
                  {Math.round(x.totalScore)}
                </td>
                <td className="p-3">
                  {x.correctCount} / {x.wrongCount}
                </td>
                <td className="p-3 text-emerald-600">Đã hoàn thành</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
