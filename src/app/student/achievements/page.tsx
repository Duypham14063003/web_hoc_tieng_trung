"use client";
import { Check, Flame, Gem, Medal, Sparkles, Star, Trophy } from "lucide-react";
import { AppBackground } from "@/components/shared/AppBackground";
import { PageHeader } from "@/components/shared/ui";
const badges = [
  [Trophy, "Bắt đầu hành trình", "Hoàn thành bài học đầu tiên", "#ffd66b"],
  [Flame, "Bền bỉ 7 ngày", "Duy trì chuỗi học 7 ngày", "#ff9d6b"],
  [Star, "Từ vựng tốt", "Học 100 flashcard", "#c596ff"],
  [Medal, "Giọng nói rõ ràng", "Đạt 85 điểm speaking", "#70d9bf"],
] as const;

const weekDays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

export default function Achievements() {
  return (
    <AppBackground variant="dashboard" className="min-h-[calc(100vh-82px)]">
      <div className="page student-achievements-page">
        <PageHeader
          title="Thành tích của bạn"
          description="Mỗi ngày một bước nhỏ, mỗi tuần một phiên bản tốt hơn."
        />
        <div className="achievement-hero card">
          <div className="achievement-hero-icon">✦</div>
          <div>
            <span>LEVEL 16</span>
            <h2>Học viên chăm chỉ</h2>
            <p>2.840 / 4.000 XP để lên cấp tiếp theo</p>
            <div className="xp-bar mt-3 w-full max-w-md">
              <span style={{ width: "71%" }} />
            </div>
          </div>
          <div className="achievement-hero-stat">
            <Flame size={20} />
            <b>16</b>
            <small>ngày liên tiếp</small>
          </div>
        </div>
        <div className="grid gap-5 mt-6 md:grid-cols-2 xl:grid-cols-4">
          {badges.map(([Icon, title, description, color]) => (
            <div className="achievement-badge-card card" key={title}>
              <div
                className="achievement-badge-icon"
                style={{ background: color }}
              >
                <Icon size={25} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span>Đã mở khóa</span>
            </div>
          ))}
        </div>
        <section className="weekly-streak-card card mt-6">
          <div className="weekly-streak-header">
            <div>
              <span className="weekly-streak-kicker">
                <Sparkles size={13} /> Mục tiêu tuần
              </span>
              <h2>Chuỗi học tuần này</h2>
              <p>Bạn đã học 5 ngày liên tiếp. Cố gắng thêm 2 ngày nữa nhé!</p>
            </div>
            <div className="weekly-streak-reward">
              <span>
                <Gem size={18} /> +50
              </span>
              <small>Quà khi đủ 7 ngày</small>
            </div>
          </div>
          <div className="weekly-streak-timeline">
            <div className="weekly-streak-line" aria-hidden="true">
              <span />
            </div>
            {weekDays.map((day, index) => {
              const isDone = index < 5;
              const isToday = index === 4;
              return (
                <div
                  className={`weekly-streak-day${isDone ? " is-done" : ""}${isToday ? " is-today" : ""}`}
                  key={day}
                  title={isToday ? "Hôm nay" : isDone ? "Đã học" : "Chưa học"}
                >
                  <span className="weekly-streak-node">
                    {isToday ? (
                      <Flame size={19} fill="currentColor" />
                    ) : isDone ? (
                      <Check size={18} strokeWidth={3} />
                    ) : (
                      <span className="weekly-streak-dot" />
                    )}
                  </span>
                  <b>{day}</b>
                  <small>
                    {isToday ? "Hôm nay" : isDone ? "Đã học" : "Sắp tới"}
                  </small>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppBackground>
  );
}
