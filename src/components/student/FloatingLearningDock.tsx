"use client";

import {
  BookOpen,
  Brain,
  CheckSquare,
  CircleUserRound,
  Home,
  Layers3,
  Mic2,
  Trophy,
  Video,
  MoreHorizontal,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { showUnderDevelopment } from "@/components/shared/FeatureDialog";

const desktopItems = [
  ["Trang chủ", "/student/dashboard", Home],
  // ["Video", "/student/videos", Video],
  ["Khóa học", "/student/courses", BookOpen],
  ["Flashcard", "/student/flashcards", Layers3],
  ["HSK", "/student/exercises", CheckSquare],
  ["Luyện nói", "/student/speaking", Mic2],
  ["Thành tích", "/student/achievements", Trophy],
  ["Hồ sơ", "/student/profile", CircleUserRound],
] as const;
const mobileItems = desktopItems.filter((item) =>
  ["Trang chủ", "Khóa học", "Flashcard", "HSK", "Hồ sơ"].includes(item[0]),
);

export function FloatingLearningDock() {
  const path = usePathname();
  const router = useRouter();
  const renderItem = ([label, href, Icon]: (typeof desktopItems)[number]) => (
    <button
      key={href}
      className={`learning-dock-item ${path === href || path.startsWith(`${href}/`) ? "active" : ""}`}
      onClick={() => router.push(href)}
    >
      <Icon size={18} strokeWidth={2.1} />
      <span>{label}</span>
    </button>
  );
  return (
    <>
      <nav className="learning-dock desktop-dock">
        {desktopItems.map(renderItem)}
      </nav>

      <nav className="learning-dock mobile-dock">
        {mobileItems.map(renderItem)}
        <button
          className="learning-dock-item"
          onClick={() => showUnderDevelopment("Menu học tập mở rộng")}
        >
          <MoreHorizontal size={18} />
          <span>Thêm</span>
        </button>
      </nav>
    </>
  );
}
