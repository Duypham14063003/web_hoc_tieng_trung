"use client";

import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Flame,
  Gem,
  Gift,
  Layers3,
  Mic2,
  Play,
  Target,
  Trophy,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import learningBackground from "@/assets/bg1.png";
import challengeBackground from "@/assets/bg2.png";
import { AppBackground } from "@/components/shared/AppBackground";
import { SafeImage } from "@/components/shared/SafeImage";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import type { Activity as ActivityType, Course, User } from "@/types";

const tools = [
  [
    BookOpen,
    "Xem video",
    "Học qua video bài giảng",
    "/student/videos",
    "#f0eaff",
    "#7655ec",
  ],
  [
    Layers3,
    "Học flashcard",
    "Ghi nhớ từ vựng",
    "/student/flashcards",
    "#e8fbf6",
    "#23b991",
  ],
  [
    Mic2,
    "Luyện nói AI",
    "AI chấm điểm phát âm",
    "/student/speaking",
    "#eaf5ff",
    "#318bf0",
  ],
  [
    CheckCircle2,
    "Làm bài HSK",
    "Luyện đề & kiểm tra",
    "/student/exercises",
    "#fff0e9",
    "#ef8c45",
  ],
] as const;

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    setUser(getSession());
  }, []);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activities, setActivities] = useState<ActivityType[]>([]);
  useEffect(() => {
    Promise.all([
      db.courses.toArray(),
      db.activities.orderBy("createdAt").reverse().limit(4).toArray(),
    ]).then(([courseRows, activityRows]) => {
      setCourses(courseRows.filter((course) => course.status === "active"));
      setActivities(activityRows);
    });
  }, []);
  const featured = courses[0];
  return (
    <AppBackground variant="dashboard" className="min-h-[calc(100vh-82px)]">
      <div className="page student-dashboard-page">
        <div className="student-dashboard-greeting">
          <div className="student-greeting-rewards">
            <div>
              <Flame size={17} /> <b>16</b>
              <small>Chuỗi ngày</small>
            </div>
            <div>
              <Gem size={17} /> <b>2.840</b>
              <small>XP hiện có</small>
            </div>
          </div>
        </div>
        <div className="student-home-grid">
          <div
            className="student-hero-learning"
            style={{
              backgroundImage: `url("${learningBackground.src}")`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }}
          >
            <div className="student-hero-content">
              <span className="hero-kicker">◉ TIẾP TỤC HỌC</span>
              <h2>{featured?.title ?? "HSK 3 - Bài 12"}</h2>
              <p>
                {featured ? "Đọc hiểu nâng cao" : "Tiếp tục hành trình học tập"}
              </p>
              <div className="hero-progress-label">
                <span>{featured?.progress ?? 68}% hoàn thành</span>
                <span>25 phút còn lại</span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${featured?.progress ?? 68}%` }} />
              </div>
              <div className="student-hero-actions">
                <button
                  className="btn"
                  onClick={() =>
                    router.push(
                      featured
                        ? `/student/courses/${featured.id}`
                        : "/student/courses",
                    )
                  }
                >
                  <Play size={15} fill="currentColor" /> Tiếp tục học
                </button>
                <button
                  className="student-hero-link"
                  onClick={() => router.push("/student/courses")}
                >
                  Chi tiết bài học <ArrowRight size={13} className="inline" />
                </button>
              </div>
            </div>
          </div>
          <div className="student-stats-grid">
            {[
              [Flame, "16", "Chuỗi ngày", "Tuyệt vời!", "#ff8757"],
              [Layers3, "120", "Flashcards", "+12 hôm nay", "#4c83ff"],
              [Mic2, "88%", "Luyện nói AI", "Phát âm chuẩn", "#1fb997"],
              [
                Trophy,
                "HSK 3",
                "Cấp độ hiện tại",
                "Còn 30% đến HSK 4",
                "#8b5cf6",
              ],
            ].map(([Icon, value, label, note, color]) => (
              <div className="student-stat-card" key={label as string}>
                <div
                  className="student-stat-icon"
                  style={{ color: color as string }}
                >
                  <Icon size={21} />
                </div>
                <b>{value as string}</b>
                <p>{label as string}</p>
                <small style={{ color: color as string }}>
                  {note as string}
                </small>
                <div
                  className="stat-sparkline"
                  style={{
                    background: `linear-gradient(150deg, transparent 45%, ${color as string} 47%, transparent 49%, transparent 58%, ${color as string} 60%, transparent 62%)`,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <section>
          <div className="student-section-title">
            <h2>🌸 Khóa học đang học</h2>
            <button onClick={() => router.push("/student/courses")}>
              Xem tất cả <ArrowRight size={13} className="inline" />
            </button>
          </div>
          <div className="student-course-row">
            {courses.map((course, index) => (
              <button
                className="student-course-card"
                key={course.id}
                onClick={() => router.push(`/student/courses/${course.id}`)}
              >
                <div className="student-course-cover">
                  <SafeImage src={course.thumbnailUrl} alt="" />
                  <span className="course-floating-badge">
                    {index === 0 ? "Đang học" : course.level}
                  </span>
                </div>
                <h3>{course.title}</h3>
                <p>
                  Bài {course.completedLessons + 1}:{" "}
                  {index % 2 ? "Nghe hiểu" : "Đọc hiểu"}
                </p>
                <div className="student-mini-progress">
                  <span style={{ width: `${course.progress}%` }} />
                </div>
                <small>{course.progress}%</small>
              </button>
            ))}
          </div>
        </section>
        <section>
          <div className="student-section-title">
            <h2>🌸 Công cụ học tập</h2>
          </div>
          <div className="student-tools-grid">
            {tools.map(([Icon, title, description, href, bg, color]) => (
              <button
                className="student-tool-card"
                key={title}
                onClick={() => router.push(href)}
              >
                <div
                  className="student-tool-icon"
                  style={{ background: bg, color }}
                >
                  <Icon size={26} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <ArrowRight className="student-tool-arrow" size={15} />
              </button>
            ))}
          </div>
        </section>
        <div className="student-bottom-grid mt-6">
          <div
            className="challenge-card"
            style={{
              backgroundImage: `url("${challengeBackground.src}")`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }}
          >
            <span className="challenge-kicker">◎ THỬ THÁCH HÔM NAY</span>
            <h2>Hoàn thành 3 bài học bất kỳ</h2>
            <p>Tiếp tục duy trì nhịp học của bạn</p>
            <div className="challenge-score">
              <b>2 / 3</b>
              <span>⭐ 50 XP &nbsp; ◈ 20 Gems</span>
            </div>
            <div className="progress-track">
              <span style={{ width: "66%" }} />
            </div>
          </div>
          <div className="achievement-card">
            <div className="student-section-title mt-0">
              <h2>Thành tích của bạn</h2>
              <button onClick={() => router.push("/student/achievements")}>
                Xem tất cả <ArrowRight size={13} className="inline" />
              </button>
            </div>
            <div className="achievement-level">
              <div className="achievement-medal">✦</div>
              <div>
                <b>Lv. 16</b>
                <p className="muted text-xs">Học viên chăm chỉ</p>
                <div className="xp-bar mt-2 w-48">
                  <span style={{ width: "71%" }} />
                </div>
              </div>
            </div>
            <div className="badge-row">
              <span>🏅</span>
              <span>💎</span>
              <span>🎓</span>
              <span>🌿</span>
            </div>
          </div>
        </div>
        <div className="student-bottom-grid mt-6">
          <div className="activity-card">
            <div className="student-section-title mt-0">
              <h2>Hoạt động gần đây</h2>
              <button onClick={() => router.push("/student/notifications")}>
                Xem tất cả <ArrowRight size={13} className="inline" />
              </button>
            </div>
            {activities.map((item) => (
              <div className="activity-item" key={item.id}>
                <div className="activity-dot">
                  <Activity size={13} />
                </div>
                <div>
                  <b>{item.title}</b>
                  <p className="muted mt-1">{item.description}</p>
                </div>
                <small className="muted ml-auto whitespace-nowrap">
                  Hôm nay
                </small>
              </div>
            ))}
          </div>
          <div className="activity-card dashboard-streak-card">
            <div className="dashboard-streak-header">
              <div>
                <span className="dashboard-streak-kicker">
                  <CalendarDays size={13} /> Nhịp học tập
                </span>
                <h2>Chuỗi học tuần này</h2>
              </div>
              <span className="dashboard-streak-reward">
                <Gem size={15} /> +50
              </span>
            </div>
            <div className="weekly-streak-timeline dashboard-streak-timeline">
              <div className="weekly-streak-line" aria-hidden="true">
                <span />
              </div>
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day, index) => (
                <div
                  className={`weekly-streak-day${index < 5 ? " is-done" : ""}${index === 4 ? " is-today" : ""}`}
                  key={day}
                >
                  <span className="weekly-streak-node">
                    {index === 4 ? (
                      <Flame size={17} fill="currentColor" />
                    ) : index < 5 ? (
                      <Check size={16} strokeWidth={3} />
                    ) : (
                      <span className="weekly-streak-dot" />
                    )}
                  </span>
                  <b>{day}</b>
                  <small>
                    {index === 4 ? "Hôm nay" : index < 5 ? "Đã học" : "Sắp tới"}
                  </small>
                </div>
              ))}
            </div>
            <div className="dashboard-streak-summary">
              <div>
                <span className="dashboard-streak-summary-icon green">
                  <CheckCircle2 size={16} />
                </span>
                <span>
                  <b>5/7 ngày</b>
                  <small>Đã hoàn thành</small>
                </span>
              </div>
              <div>
                <span className="dashboard-streak-summary-icon orange">
                  <Trophy size={16} />
                </span>
                <span>
                  <b>16 ngày</b>
                  <small>Chuỗi tốt nhất</small>
                </span>
              </div>
              <div>
                <span className="dashboard-streak-summary-icon purple">
                  <Gift size={16} />
                </span>
                <span>
                  <b>Còn 2 ngày</b>
                  <small>Nhận quà tuần</small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppBackground>
  );
}
