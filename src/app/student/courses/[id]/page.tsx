"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import type { Course, Exercise, Lesson, Video } from "@/types";
import { PageHeader, ProgressBar } from "@/components/shared/ui";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AppBackground } from "@/components/shared/AppBackground";
import { SafeImage } from "@/components/shared/SafeImage";
import { isPublished } from "@/lib/utils";
export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  useEffect(() => {
    Promise.all([
      db.courses.get(id),
      db.lessons.where("courseId").equals(id).sortBy("orderIndex"),
      db.videos.where("courseId").equals(id).sortBy("orderIndex"),
      db.exercises.where("courseId").equals(id).toArray(),
    ]).then(([c, l, v, exerciseRows]) => {
      setCourse(c && isPublished(c.status) ? c : undefined);
      setLessons(l);
      setVideos(v.filter((video) => isPublished(video.status)));
      setExercises(
        exerciseRows.filter((exercise) => isPublished(exercise.status)),
      );
    });
  }, [id]);
  if (!course) return <div className="page">Đang tải...</div>;
  return (
    <AppBackground variant="course" className="min-h-[calc(100vh-72px)]">
      <div className="page">
        <button
          className="btn btn-ghost mb-4 pl-0"
          onClick={() => router.push("/student/courses")}
        >
          <ArrowLeft size={16} /> Quay lại khóa học
        </button>
        <PageHeader title={course.title} description={course.description} />
        <div className="card overflow-hidden">
          <SafeImage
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
              <div className="student-course-content-title">
                <PlayCircle size={18} />
                <div>
                  <h2>Bài học & video</h2>
                  <p>Học lần lượt theo lộ trình của khóa học</p>
                </div>
              </div>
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
                  <button
                    className={`btn p-2 ${l.status === "completed" ? "btn-soft text-emerald-600" : "btn-primary"}`}
                    title={
                      l.status === "completed"
                        ? "Xem lại bài học"
                        : "Mở video bài học"
                    }
                    onClick={() => {
                      const video = videos.find(
                        (item) => item.lessonId === l.id,
                      );
                      if (video) router.push(`/student/videos/${video.id}`);
                      else toast.info("Video của bài học đang được cập nhật");
                    }}
                  >
                    {l.status === "completed" ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <PlayCircle size={18} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <section className="student-course-exercises card mt-5 p-6">
          <div className="student-course-content-title">
            <ClipboardCheck size={19} />
            <div>
              <h2>Bài tập HSK trong khóa học</h2>
              <p>Luyện tập sau video để củng cố kiến thức</p>
            </div>
            <span>{exercises.length} bài</span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {exercises.map((exercise) => (
              <button
                className="student-course-exercise-card"
                key={exercise.id}
                onClick={() => router.push(`/student/exercises/${exercise.id}`)}
              >
                <span className="student-course-exercise-icon">
                  <ClipboardCheck size={20} />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <small>{exercise.exerciseType}</small>
                  <b>{exercise.title}</b>
                  <span>
                    <Clock3 size={12} /> {exercise.durationMinutes} phút ·{" "}
                    {exercise.totalQuestions} câu
                  </span>
                </span>
                <ArrowRight size={17} />
              </button>
            ))}
          </div>
          {!exercises.length && (
            <div className="mt-5 rounded-2xl bg-slate-50 px-5 py-10 text-center muted">
              Bài tập của khóa học đang được cập nhật.
            </div>
          )}
        </section>
      </div>
    </AppBackground>
  );
}
