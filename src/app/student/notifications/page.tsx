"use client";
import { Bell, BookOpen, Flame, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AppBackground } from "@/components/shared/AppBackground";
import { PageHeader } from "@/components/shared/ui";
import { db } from "@/lib/db";
import type { Activity } from "@/types";
export default function Notifications() {
  const [items, setItems] = useState<Activity[]>([]);
  useEffect(() => {
    db.activities.orderBy("createdAt").reverse().toArray().then(setItems);
  }, []);
  return (
    <AppBackground variant="dashboard" className="min-h-[calc(100vh-82px)]">
      <div className="page max-w-4xl">
        <PageHeader
          title="Thông báo"
          description="Cập nhật mới nhất về hành trình học tập của bạn."
          action={
            <div className="flex gap-2">
              <button
                className="btn btn-soft"
                onClick={() =>
                  db.activities
                    .orderBy("createdAt")
                    .reverse()
                    .toArray()
                    .then(setItems)
                }
              >
                Tất cả
              </button>
              <button className="btn btn-ghost" onClick={() => setItems([])}>
                Đánh dấu đã đọc
              </button>
            </div>
          }
        />
        <div className="card p-5">
          <p className="notification-group-title">Hôm nay</p>
          {items.map((item, index) => (
            <div className="notification-item" key={item.id}>
              <div
                className={`notification-icon ${index % 3 === 0 ? "green" : index % 3 === 1 ? "orange" : "blue"}`}
              >
                {index % 3 === 0 ? (
                  <CheckCircle2 size={17} />
                ) : index % 3 === 1 ? (
                  <Flame size={17} />
                ) : (
                  <BookOpen size={17} />
                )}
              </div>
              <div>
                <b>{item.title}</b>
                <p>{item.description}</p>
                <small>Vừa xong</small>
              </div>
              <span className="notification-unread" />
            </div>
          ))}
          {!items.length && (
            <div className="py-14 text-center muted">
              <Bell className="mx-auto" />
              <p className="mt-3">Bạn đã xem hết thông báo.</p>
            </div>
          )}
        </div>
      </div>
    </AppBackground>
  );
}
