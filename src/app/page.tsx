"use client";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Mic2,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import logo from "@/assets/logo.png";
import { AppBackground } from "@/components/shared/AppBackground";
export default function Home() {
  const router = useRouter();
  return (
    <AppBackground variant="hero" className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="brand p-0">
          <img className="brand-logo" src={logo.src} alt="Mingtian Laoshi" />
        </div>
        <nav className="hidden gap-8 text-sm font-semibold text-slate-600 md:flex">
          <a href="#features">Tính năng</a>
          <a href="#about">Giới thiệu</a>
          <a href="#stats">Thống kê</a>
        </nav>
        <button
          className="btn btn-primary"
          onClick={() => router.push("/login")}
        >
          Đăng nhập <ArrowRight size={16} />
        </button>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-16 lg:grid-cols-2">
          <div>
            <div className="tag inline-flex mb-5">
              Nền tảng học tập thế hệ mới
            </div>
            <h1 className="text-5xl font-black leading-tight tracking-tight text-slate-900 md:text-6xl">
              Học tiếng Trung
              <br />
              <span className="text-blue-600">dễ hơn – hiệu quả hơn</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">
              Nền tảng học tiếng Trung hiện đại với video bài giảng, flashcard
              thông minh, bài tập HSK và chấm phát âm.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                className="btn btn-primary px-6 py-3"
                onClick={() => router.push("/login")}
              >
                Bắt đầu học ngay <ArrowRight size={17} />
              </button>
              <button
                className="btn btn-soft px-6 py-3"
                onClick={() =>
                  document
                    .getElementById("features")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Xem giới thiệu
              </button>
            </div>
          </div>
          <div className="relative">
            <div className="card overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-500 p-8 text-white">
              <div className="mb-14 flex justify-between">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs">
                  Bảng điều khiển học tập
                </span>
                <Sparkles />
              </div>
              <p className="text-sm text-blue-100">Tiến độ hôm nay</p>
              <div className="mt-2 text-5xl font-bold">68%</div>
              <div className="mt-7 h-3 rounded-full bg-white/20">
                <div className="h-full w-2/3 rounded-full bg-white" />
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/10 p-3">
                  <BookOpen size={18} />
                  <b className="mt-3 block">12</b>
                  <small className="text-blue-100">Bài học</small>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <Brain size={18} />
                  <b className="mt-3 block">120</b>
                  <small className="text-blue-100">Từ mới</small>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <Mic2 size={18} />
                  <b className="mt-3 block">85</b>
                  <small className="text-blue-100">Điểm nói</small>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="stats" className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
            {[
              ["1.000+", "Học viên"],
              ["500+", "Video bài học"],
              ["10.000+", "Flashcard"],
              ["98%", "Hài lòng"],
            ].map(([n, l]) => (
              <div key={l} className="text-center">
                <b className="text-3xl text-blue-600">{n}</b>
                <p className="mt-1 text-sm text-slate-500">{l}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="features" className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-10 text-center">
            <span className="tag">Học theo cách của bạn</span>
            <h2 className="mt-3 text-3xl font-bold">
              Công cụ giúp bạn tiến bộ mỗi ngày
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-4">
            {[
              [PlayCircle, "Video bài học", "Bài giảng ngắn gọn, trực quan"],
              [Brain, "Flashcard thông minh", "Ghi nhớ từ vựng lâu hơn"],
              [CheckCircle2, "Bài tập HSK", "Luyện thi theo cấp độ"],
              [Mic2, "Luyện nói AI", "Tự tin phát âm chuẩn"],
            ].map(([Icon, title, text]) => (
              <div className="card p-6" key={title as string}>
                <div className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  {typeof Icon === "function" && <Icon size={21} />}
                </div>
                <h3 className="font-bold">{title as string}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {text as string}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        © 2026 Mingtian Laoshi. Học tiếng Trung thông minh hơn.
      </footer>
    </AppBackground>
  );
}
