"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import hsk1Background from "@/assets/bg3.png";
import hsk2Background from "@/assets/bg4.png";
import hsk3Background from "@/assets/bg5.png";
import hsk4Background from "@/assets/course-bg.png";
import hsk5Background from "@/assets/dashboard-bg.png";
import type { Course } from "@/types";
import { db } from "@/lib/db";
import { PageHeader, SearchInput, ProgressBar } from "@/components/shared/ui";
import { ArrowRight } from "lucide-react";
import { AppBackground } from "@/components/shared/AppBackground";
import { SafeImage } from "@/components/shared/SafeImage";

const courseBackgrounds: Record<string, string> = {
  "HSK 1": hsk1Background.src,
  "HSK 2": hsk2Background.src,
  "HSK 3": hsk3Background.src,
  "HSK 4": hsk4Background.src,
  "HSK 5": hsk5Background.src,
};

function getCourseBackground(course: Course) {
  return courseBackgrounds[course.level] ?? course.thumbnailUrl;
}

export default function Courses() {
  const [data, setData] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("Tất cả");
  const router = useRouter();
  useEffect(() => {
    db.courses
      .toArray()
      .then((rows) =>
        setData(rows.filter((course) => course.status === "active")),
      );
  }, []);
  const filtered = data.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) &&
      (level === "Tất cả" || c.level === level),
  );
  const featured = data.find((course) => course.level === "HSK 3") ?? data[0];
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
        {featured && (
          <div
            className="course-featured card"
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.42) 52%, rgba(255, 255, 255, 0.12) 100%), url("${getCourseBackground(featured)}")`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }}
          >
            <div>
              <span className="tag">{featured.level}</span>
              <h2>{featured.title}</h2>
              <p>
                Lộ trình từ cơ bản đến nâng cao, học theo từng bài ngắn và dễ
                nhớ.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => router.push(`/student/courses/${featured.id}`)}
              >
                Bắt đầu học <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
        <div className="course-filters">
          {["Tất cả", "HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"].map(
            (item) => (
              <button
                key={item}
                className={level === item ? "active" : ""}
                onClick={() => setLevel(item)}
              >
                {item}
              </button>
            ),
          )}
        </div>
        <div className="student-section-title course-section-heading">
          <h2>Lộ trình HSK</h2>
          <span>{filtered.length} khóa học</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <div className="card overflow-hidden" key={c.id}>
              <SafeImage
                src={getCourseBackground(c)}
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
