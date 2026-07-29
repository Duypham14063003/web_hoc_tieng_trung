"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import type { Course, Lesson } from "@/types";
import { PageHeader, ProgressBar } from "@/components/shared/ui";
import { CheckCircle2, PlayCircle } from "lucide-react";
import { AppBackground } from "@/components/shared/AppBackground";
export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  useEffect(() => {
    Promise.all([
      db.courses.get(id),
      db.lessons.where("courseId").equals(id).sortBy("orderIndex"),
    ]).then(([c, l]) => {
      setCourse(c);
      setLessons(l);
    });
  }, [id]);
  if (!course) return <div className="page">Đang tải...</div>;
  return (
    <AppBackground variant="course" className="min-h-[calc(100vh-72px)]">
      <div className="page">
        <PageHeader title={course.title} description={course.description} />
        <div className="card overflow-hidden">
          <img
            src={course.thumbnailUrl}
            className="h-52 w-full object-cover"
            alt=""
          />
          <div className="p-6">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <span className="tag">{course.level}</span>
                <p className="muted mt-3 text-sm">
                  {course.totalLessons} bài học · {course.completedLessons} đã
                  hoàn thành
                </p>
              </div>
              <div className="w-48">
                <ProgressBar value={course.progress} />
                <p className="mt-2 text-right text-xs font-semibold">
                  {course.progress}%
                </p>
              </div>
            </div>
            <div className="mt-7 space-y-3">
              {lessons.map((l, i) => (
                <div
                  key={l.id}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-4"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{l.title}</p>
                    <p className="muted mt-1 text-xs">
                      {l.duration} phút · {l.description}
                    </p>
                  </div>
                  {l.status === "completed" ? (
                    <CheckCircle2 className="text-emerald-500" />
                  ) : (
                    <button
                      className="btn btn-soft p-2"
                      onClick={() => router.push("/student/videos")}
                    >
                      <PlayCircle size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppBackground>
  );
}
