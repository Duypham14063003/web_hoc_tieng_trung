"use client";

import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  ListVideo,
  MessageCircle,
  PlayCircle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppBackground } from "@/components/shared/AppBackground";
import type { Course, Lesson, Video } from "@/types";
import { db } from "@/lib/db";
import { toast } from "sonner";

export default function VideoLearning() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [video, setVideo] = useState<Video>();
  const [course, setCourse] = useState<Course>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [videoSource, setVideoSource] = useState("");
  const [tab, setTab] = useState("Nội dung");

  useEffect(() => {
    let objectUrl = "";
    async function load() {
      const selected = await db.videos.get(id);
      if (!selected || selected.status !== "active") return;
      const [courseRow, lessonRows, videoRows] = await Promise.all([
        db.courses.get(selected.courseId),
        db.lessons
          .where("courseId")
          .equals(selected.courseId)
          .sortBy("orderIndex"),
        db.videos
          .where("courseId")
          .equals(selected.courseId)
          .sortBy("orderIndex"),
      ]);
      setVideo(selected);
      if (selected.videoBlob) {
        objectUrl = URL.createObjectURL(selected.videoBlob);
        setVideoSource(objectUrl);
      } else setVideoSource(selected.videoUrl);
      setCourse(courseRow);
      setLessons(lessonRows);
      setVideos(videoRows);
    }
    void load();
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  async function markCompleted() {
    if (!video || !course) return;
    const lesson = lessons.find((item) => item.id === video.lessonId);
    if (lesson?.status !== "completed") {
      await db.lessons.update(video.lessonId, { status: "completed" });
      const completedLessons = Math.min(
        course.totalLessons,
        course.completedLessons + 1,
      );
      await db.courses.update(course.id, {
        completedLessons,
        progress: course.totalLessons
          ? Math.round((completedLessons / course.totalLessons) * 100)
          : 0,
      });
      setLessons(
        lessons.map((item) =>
          item.id === video.lessonId ? { ...item, status: "completed" } : item,
        ),
      );
      setCourse({
        ...course,
        completedLessons,
        progress: course.totalLessons
          ? Math.round((completedLessons / course.totalLessons) * 100)
          : 0,
      });
    }
    toast.success("Đã hoàn thành bài học");
  }

  if (!video || !course) return <div className="page">Đang tải bài học...</div>;
  const currentIndex = videos.findIndex((item) => item.id === video.id);
  const previous = videos[currentIndex - 1];
  const next = videos[currentIndex + 1];
  return (
    <AppBackground variant="course" className="min-h-[calc(100vh-82px)]">
      <div className="page video-learning-page">
        <button
          className="btn btn-ghost mb-5 pl-0"
          onClick={() => router.push(`/student/courses/${course.id}`)}
        >
          <ArrowLeft size={16} /> {course.title}
        </button>
        <div className="video-learning-layout">
          <section>
            <div className="video-player-card">
              <video
                className="video-player"
                controls
                autoPlay
                src={videoSource || video.videoUrl}
                poster={video.thumbnailUrl}
              />
              <div className="video-player-footer">
                <div>
                  <span className="tag">{course.level}</span>
                  <h1>{video.title}</h1>
                  <p>{video.description}</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => void markCompleted()}
                >
                  <CheckCircle2 size={16} /> Hoàn thành
                </button>
              </div>
            </div>
            <div className="video-tabs card">
              <button
                className={tab === "Nội dung" ? "active" : ""}
                onClick={() => setTab("Nội dung")}
              >
                <ListVideo size={15} /> Nội dung
              </button>
              <button
                className={tab === "Tài liệu" ? "active" : ""}
                onClick={() => setTab("Tài liệu")}
              >
                <FileText size={15} /> Tài liệu
              </button>
              <button
                className={tab === "Ghi chú" ? "active" : ""}
                onClick={() => setTab("Ghi chú")}
              >
                <MessageCircle size={15} /> Ghi chú
              </button>
              <button
                className={tab === "Hỏi đáp" ? "active" : ""}
                onClick={() => setTab("Hỏi đáp")}
              >
                <MessageCircle size={15} /> Hỏi đáp
              </button>
            </div>
            <div className="card video-tab-content">
              <h2>{tab}</h2>
              <p>
                {tab === "Nội dung"
                  ? "Bài giảng tập trung vào từ vựng và cấu trúc câu thường gặp trong giao tiếp tiếng Trung."
                  : "Tài nguyên demo cho bài học sẽ được cập nhật trong phiên bản tiếp theo."}
              </p>
            </div>
          </section>
          <aside className="video-playlist card">
            <div className="video-playlist-header">
              <div>
                <h2>Nội dung bài học</h2>
                <p>
                  {lessons.length} bài · {course.completedLessons} đã hoàn thành
                </p>
              </div>
              <span>
                {currentIndex + 1}/{videos.length}
              </span>
            </div>
            {videos.map((item) => {
              const lesson = lessons.find(
                (entry) => entry.id === item.lessonId,
              );
              return (
                <button
                  key={item.id}
                  className={`playlist-item ${item.id === video.id ? "active" : ""}`}
                  onClick={() => router.push(`/student/videos/${item.id}`)}
                >
                  <span className="playlist-number">{lesson?.orderIndex}</span>
                  <span className="playlist-copy">
                    <b>{item.title}</b>
                    <small>{item.duration} phút</small>
                  </span>
                  {lesson?.status === "completed" ? (
                    <CheckCircle2 className="text-emerald-500" size={17} />
                  ) : (
                    <PlayCircle className="text-slate-300" size={17} />
                  )}
                </button>
              );
            })}
          </aside>
        </div>
        <div className="video-learning-nav">
          <button
            className="btn btn-soft"
            disabled={!previous}
            onClick={() =>
              previous && router.push(`/student/videos/${previous.id}`)
            }
          >
            <SkipBack size={16} /> Bài trước
          </button>
          <button
            className="btn btn-primary"
            disabled={!next}
            onClick={() => next && router.push(`/student/videos/${next.id}`)}
          >
            Bài tiếp theo <SkipForward size={16} />
          </button>
        </div>
      </div>
    </AppBackground>
  );
}
