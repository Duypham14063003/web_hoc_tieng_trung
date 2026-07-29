"use client";
import {
  Bell,
  BookOpen,
  Brain,
  CheckSquare,
  ChevronRight,
  CircleUserRound,
  Crown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic2,
  Settings,
  Video,
  Users,
  Layers3,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { clearSession, getSession } from "@/lib/auth";
import { initializeDatabase } from "@/lib/db";
import type { Role, User } from "@/types";
import {
  FeatureUnderDevelopmentDialog,
  showUnderDevelopment,
} from "./FeatureDialog";
const studentNav = [
  ["Tổng quan", "/student/dashboard", LayoutDashboard],
  ["Khóa học", "/student/courses", BookOpen],
  ["Video bài học", "/student/videos", Video],
  ["Flashcard", "/student/flashcards", Layers3],
  ["Bài tập HSK", "/student/exercises", CheckSquare],
  ["Luyện nói AI", "/student/speaking", Mic2],
  ["Kết quả học tập", "/student/results", Brain],
  ["Hồ sơ", "/student/profile", CircleUserRound],
] as const;
const adminNav = [
  ["Tổng quan", "/admin/dashboard", LayoutDashboard],
  ["Học viên", "/admin/students", Users],
  ["Khóa học", "/admin/courses", BookOpen],
  ["Video bài học", "/admin/videos", Video],
  ["Flashcard", "/admin/flashcards", Layers3],
  ["Bài tập HSK", "/admin/exercises", CheckSquare],
  ["Kết quả học tập", "/admin/results", Brain],
  ["Cài đặt hệ thống", "/admin/settings", Settings],
] as const;
export function AppShell({
  children,
  role,
}: {
  children: ReactNode;
  role: Role;
}) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    initializeDatabase().then(() => {
      const u = getSession();
      if (!u || u.role !== role) router.replace("/login");
      else setUser(u);
    });
  }, [role, router]);
  const nav = role === "admin" ? adminNav : studentNav;
  return (
    <>
      <div className="shell">
        <aside className={`sidebar ${open ? "open" : ""}`}>
          <div className="brand">
            <span className="brand-mark">
              <GraduationCap size={19} />
            </span>
            ChinesePro
          </div>
          <div className="nav-label">
            Không gian {role === "admin" ? "quản trị" : "học tập"}
          </div>
          {nav.map(([label, href, Icon]) => (
            <button
              key={href}
              className={`nav-item ${path === href || path.startsWith(href + "/") ? "active" : ""}`}
              onClick={() => {
                setOpen(false);
                router.push(href);
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
          <div className="nav-label">Khác</div>
          <button
            className="nav-item"
            onClick={() => showUnderDevelopment("Từ điển và cộng đồng")}
          >
            <ChevronRight size={17} />
            <span>Tính năng khác</span>
            <small className="nav-new">Mới</small>
          </button>
          {role === "student" && (
            <div className="upgrade-box">
              <Crown size={21} />
              <b>Mở rộng Pro</b>
              <p>Mở khóa toàn bộ kho học</p>
              <button
                onClick={() => showUnderDevelopment("Nâng cấp tài khoản")}
              >
                Nâng cấp ngay
              </button>
            </div>
          )}
          <div className="sidebar-footer">
            <img
              src={user?.avatarUrl || "https://i.pravatar.cc/100"}
              alt="avatar"
            />
            <div>
              <b>{user?.fullName || "Người dùng"}</b>
              <small>{role === "admin" ? "Quản trị viên" : "Học viên"}</small>
            </div>
            <button
              aria-label="Đăng xuất"
              onClick={() => {
                clearSession();
                router.replace("/login");
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </aside>
        <main className="main">
          <header className="topbar">
            <button
              className="btn btn-ghost mobile-menu"
              onClick={() => setOpen(!open)}
            >
              <Menu size={20} />
            </button>
            <div className="topbar-copy hidden sm:block">
              <p className="font-semibold">
                {role === "admin"
                  ? "Tổng quan hệ thống"
                  : "Xin chào, " + (user?.fullName ?? "bạn")}{" "}
                <span>👋</span>
              </p>
              <p className="text-xs muted mt-1">
                Chúc bạn một ngày học tập hiệu quả.
              </p>
            </div>
            <div className="topbar-actions">
              <button
                className="icon-btn"
                onClick={() => showUnderDevelopment("Thông báo")}
              >
                <Bell size={18} />
                <i />
              </button>
              <button
                className="profile-trigger"
                onClick={() =>
                  router.push(
                    role === "admin" ? "/admin/settings" : "/student/profile",
                  )
                }
              >
                <img
                  src={user?.avatarUrl || "https://i.pravatar.cc/100"}
                  alt="avatar"
                />
                <span className="hidden sm:block text-sm font-semibold">
                  {user?.fullName}
                </span>
              </button>
            </div>
          </header>
          {children}
        </main>
      </div>
      <FeatureUnderDevelopmentDialog />
    </>
  );
}
