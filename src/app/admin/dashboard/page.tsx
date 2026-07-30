"use client";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  LineChart,
  Line,
} from "recharts";
import { Users, BookOpen, CheckSquare, TrendingUp } from "lucide-react";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/shared/ui";
import { showUnderDevelopment } from "@/components/shared/FeatureDialog";
export default function AdminDashboard() {
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  useEffect(() => {
    Promise.all([
      db.users.count(),
      db.courses.count(),
      db.exercises.count(),
      db.attempts.count(),
    ]).then(setCounts);
  }, []);
  const data = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day, i) => ({
    day,
    active: 30 + i * 7,
    score: 65 + i * 3,
  }));
  return (
    <div className="page">
      <PageHeader
        title="Tổng quan hệ thống"
        description="Theo dõi hoạt động học tập trên Mingtian Laoshi."
        action={
          <button
            className="btn btn-soft"
            onClick={() => showUnderDevelopment("Bộ lọc khoảng thời gian")}
          >
            Tháng này
          </button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [Users, counts[0], "Học viên"],
          [BookOpen, counts[1], "Khóa học"],
          [CheckSquare, counts[2], "Bài tập"],
          [TrendingUp, "87.6%", "Tỷ lệ hoàn thành"],
        ].map(([I, n, l]) => (
          <div className="card stat" key={String(l)}>
            <div className="flex justify-between">
              <span className="muted text-sm">{l as string}</span>
              {typeof I === "function" && (
                <I className="text-blue-600" size={20} />
              )}
            </div>
            <b className="mt-4 block text-3xl">{n as string | number}</b>
            <p className="mt-1 text-xs text-emerald-600">+8.4% tháng này</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
        <div className="card p-6">
          <h2 className="font-bold">Hoạt động học tập</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf1f7" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="active"
                  stroke="#3564e8"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#7c6ce7"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Phân bố trình độ HSK</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { level: "HSK1", value: 40 },
                  { level: "HSK2", value: 32 },
                  { level: "HSK3", value: 20 },
                  { level: "HSK4", value: 8 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#edf1f7" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3564e8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
