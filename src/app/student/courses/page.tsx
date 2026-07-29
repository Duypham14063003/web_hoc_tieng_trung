"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Course } from "@/types";
import { db } from "@/lib/db";
import { PageHeader, SearchInput, ProgressBar } from "@/components/shared/ui";
import { ArrowRight } from "lucide-react";
import { AppBackground } from "@/components/shared/AppBackground";
export default function Courses() {
  const [data, setData] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const router = useRouter();
  useEffect(() => {
    db.courses.toArray().then(setData);
  }, []);
  const filtered = data.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <AppBackground variant="course" className="min-h-[calc(100vh-72px)]">
      <div className="page">
        <PageHeader
          title="Khóa học"
          description="Lộ trình được thiết kế theo từng cấp độ HSK."
          action={
            <div className="w-full sm:w-72">
              <SearchInput value={search} onChange={setSearch} />
            </div>
          }
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <div className="card overflow-hidden" key={c.id}>
              <img
                src={c.thumbnailUrl}
                className="h-40 w-full object-cover"
                alt=""
              />
              <div className="p-5">
                <div className="flex justify-between">
                  <span className="tag">{c.level}</span>
                  <span className="text-xs muted">
                    {c.totalLessons} bài học
                  </span>
                </div>
                <h2 className="mt-3 font-bold">{c.title}</h2>
                <p className="muted mt-2 text-sm leading-6">{c.description}</p>
                <div className="mt-5 flex items-center gap-3">
                  <ProgressBar value={c.progress} />
                  <span className="text-xs font-semibold">{c.progress}%</span>
                </div>
                <button
                  className="btn btn-soft mt-5 w-full"
                  onClick={() => router.push(`/student/courses/${c.id}`)}
                >
                  Xem chi tiết <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppBackground>
  );
}
