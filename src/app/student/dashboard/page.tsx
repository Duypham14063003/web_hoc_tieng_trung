"use client";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers3,
  Mic2,
  PlayCircle,
  Target,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import type { Activity as ActivityType, Course } from "@/types";
import { PageHeader, ProgressBar } from "@/components/shared/ui";
import { AppBackground } from "@/components/shared/AppBackground";
export default function Dashboard() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [activities, setActivities] = useState<ActivityType[]>([]);
  useEffect(() => {
    Promise.all([
      db.courses.toArray(),
      db.activities.orderBy("createdAt").reverse().limit(5).toArray(),
    ]).then(([c, a]) => {
      setCourses(c);
      setActivities(a);
    });
  }, []);
  const user = getSession();
  return (
    <AppBackground variant="dashboard" className="min-h-[calc(100vh-72px)]">
      <div className="page">
        <PageHeader
          title={`Xin chào, ${user?.fullName?.split(" ").slice(-1)[0] ?? "bạn"} 👋`}
          description="Cùng tiếp tục chinh phục tiếng Trung hôm nay nhé."
          action={
            <button
              className="btn btn-soft"
              onClick={() => router.push("/student/profile")}
            >
              Hồ sơ cá nhân
            </button>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            [Flame, "15", "Ngày học liên tiếp", "text-orange-500"],
            [Layers3, "120/500", "Flashcard đã học", "text-blue-600"],
            [CheckCircle2, "8", "Bài học hoàn thành", "text-emerald-500"],
            [Target, "85", "Điểm trung bình", "text-violet-600"],
          ].map(([Icon, n, l, c]) => (
            <div className="card stat" key={l as string}>
              <div className="flex items-center justify-between">
                <span className="text-sm muted">{l as string}</span>
                {typeof Icon === "function" && (
                  <Icon className={c as string} size={21} />
                )}
              </div>
              <b className="mt-4 block text-2xl">{n as string}</b>
              <p className="mt-1 text-xs text-emerald-600">
                +12% so với tuần trước
              </p>
            </div>
          ))}
        </div>
        <div className="mt-7 grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
          <div className="card p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">Học tiếp hôm nay</p>
                <p className="muted mt-1 text-xs">
                  Tiếp tục nơi bạn đã dừng lại
                </p>
              </div>
              <button
                className="text-sm font-semibold text-blue-600"
                onClick={() => router.push("/student/courses")}
              >
                Tất cả khóa học <ArrowRight size={15} className="inline" />
              </button>
            </div>
            {courses.slice(0, 2).map((c) => (
              <div
                key={c.id}
                className="mb-4 flex gap-4 rounded-xl bg-slate-50 p-3"
              >
                <img
                  src={c.thumbnailUrl}
                  className="h-20 w-28 rounded-lg object-cover"
                  alt=""
                />
                <div className="flex-1">
                  <span className="tag">{c.level}</span>
                  <h3 className="mt-2 text-sm font-bold">{c.title}</h3>
                  <div className="mt-3 flex items-center gap-3">
                    <ProgressBar value={c.progress} />
                    <span className="text-xs muted">{c.progress}%</span>
                  </div>
                </div>
                <button
                  className="btn btn-primary self-center p-2"
                  onClick={() => router.push(`/student/courses/${c.id}`)}
                >
                  <PlayCircle size={17} />
                </button>
              </div>
            ))}
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-50 p-3 text-blue-600">
                <Target />
              </div>
              <div>
                <p className="font-bold">Mục tiêu tuần</p>
                <p className="muted text-xs">5/7 bài học hoàn thành</p>
              </div>
            </div>
            <div className="my-7 flex justify-center">
              <div
                className="grid h-32 w-32 place-items-center rounded-full"
                style={{ background: "conic-gradient(#3564e8 70%,#edf1f8 0)" }}
              >
                <div className="grid h-24 w-24 place-items-center rounded-full bg-white text-center">
                  <b className="text-2xl">70%</b>
                  <span className="text-[10px] muted">tiến độ</span>
                </div>
              </div>
            </div>
            <button
              className="btn btn-soft w-full"
              onClick={() => router.push("/student/exercises")}
            >
              Làm bài tập tiếp theo
            </button>
          </div>
        </div>
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-bold">Công cụ học tập</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                [BookOpen, "Xem video", "/student/videos"],
                [Layers3, "Học flashcard", "/student/flashcards"],
                [CheckCircle2, "Làm bài tập", "/student/exercises"],
                [Mic2, "Luyện nói AI", "/student/speaking"],
              ].map(([Icon, label, href]) => (
                <button
                  key={label as string}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left text-sm font-semibold hover:bg-blue-50"
                  onClick={() => router.push(href as string)}
                >
                  {typeof Icon === "function" && (
                    <Icon className="text-blue-600" size={19} />
                  )}{" "}
                  {label as string}
                </button>
              ))}
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-blue-600" />
              <h2 className="font-bold">Hoạt động gần đây</h2>
            </div>
            {activities.map((a) => (
              <div
                className="mt-4 flex gap-3 border-b border-slate-100 pb-3 text-sm last:border-0"
                key={a.id}
              >
                <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="muted text-xs">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppBackground>
  );
}
