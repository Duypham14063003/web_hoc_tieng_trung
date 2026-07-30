"use client";

import { Bell, Gem, Flame, LogOut, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { clearSession, getSession } from "@/lib/auth";
import { initializeDatabase } from "@/lib/db";
import logo from "@/assets/logo.png";
import type { User } from "@/types";
import {
  FeatureUnderDevelopmentDialog,
  showUnderDevelopment,
} from "@/components/shared/FeatureDialog";
import { FloatingLearningDock } from "./FloatingLearningDock";
import { SafeImage } from "@/components/shared/SafeImage";

export function StudentPageShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    initializeDatabase().then(() => {
      const session = getSession();
      if (!session || session.role !== "student") router.replace("/login");
      else {
        setUser(session);
        setReady(true);
      }
    });
  }, [router]);
  useEffect(() => {
    function syncSession(event: Event) {
      const detail = (event as CustomEvent<User>).detail;
      setUser(detail ?? getSession());
    }
    window.addEventListener("Mingtian Laoshi-session-updated", syncSession);
    return () =>
      window.removeEventListener("Mingtian Laoshi-session-updated", syncSession);
  }, []);
  if (!ready)
    return (
      <div className="student-loading-screen">
        <img
          className="student-loading-logo"
          src={logo.src}
          alt="Mingtian Laoshi"
        />
        <div className="student-loading-line" />
        <p>Đang mở không gian học tập...</p>
        <FeatureUnderDevelopmentDialog />
      </div>
    );
  const firstName = user?.fullName?.split(" ").slice(-1)[0] ?? "bạn";
  return (
    <div className="student-app">
      <header className="student-topbar">
        <button
          className="student-brand"
          onClick={() => router.push("/student/dashboard")}
        >
          <img
            className="student-brand-logo"
            src={logo.src}
            alt="Mingtian Laoshi"
          />
        </button>

        <div className="student-top-actions">
          <label className="student-search">
            <Search size={16} />
            <input
              placeholder="Tìm kiếm bài học, từ vựng..."
              readOnly
              onClick={() =>
                showUnderDevelopment("Tìm kiếm bài học và từ vựng")
              }
            />
          </label>
          <div className="student-pill xp-pill">
            <Gem size={15} /> 2.840 <b>+</b>
          </div>
          <div className="student-pill streak-pill">
            <Flame size={17} /> 16 <small>Chuỗi ngày</small>
          </div>
          <button
            className="student-icon-button"
            onClick={() => router.push("/student/notifications")}
          >
            <Bell size={19} />
            <i />
          </button>
          <button
            className="student-avatar-button"
            onClick={() => router.push("/student/profile")}
          >
            <SafeImage
              src={user?.avatarUrl || "https://i.pravatar.cc/100?img=12"}
              alt="avatar"
            />
          </button>
          <button
            className="student-logout-button"
            aria-label="Đăng xuất"
            title="Đăng xuất"
            onClick={() => {
              clearSession();
              router.replace("/login");
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>
      <main
        className={`student-content ${path === "/student/dashboard" ? "student-content-home" : ""}`}
      >
        {children}
      </main>
      <FloatingLearningDock />
      <FeatureUnderDevelopmentDialog />
    </div>
  );
}
