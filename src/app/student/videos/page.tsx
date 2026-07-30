"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Video } from "@/types";
import { db } from "@/lib/db";
import { PageHeader, SearchInput } from "@/components/shared/ui";
import { PlayCircle } from "lucide-react";
import { AppBackground } from "@/components/shared/AppBackground";
import { SafeImage } from "@/components/shared/SafeImage";
export default function Videos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [q, setQ] = useState("");
  const router = useRouter();
  useEffect(() => {
    db.videos
      .toArray()
      .then((rows) =>
        setVideos(rows.filter((video) => video.status === "active")),
      );
  }, []);
  return (
    <AppBackground variant="course" className="min-h-[calc(100vh-72px)]">
      <div className="page">
        <PageHeader
          title="Video bài học"
          description="Học qua những bài giảng ngắn và thực tế."
          action={
            <div className="w-full sm:w-72">
              <SearchInput value={q} onChange={setQ} />
            </div>
          }
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {videos
            .filter((v) => v.title.toLowerCase().includes(q.toLowerCase()))
            .map((v) => (
              <button
                className="card overflow-hidden text-left"
                key={v.id}
                onClick={() => router.push(`/student/videos/${v.id}`)}
              >
                <div className="relative">
                  <SafeImage
                    src={v.thumbnailUrl}
                    className="h-40 w-full object-cover"
                    alt=""
                  />
                  <span className="absolute inset-0 grid place-items-center text-white">
                    <PlayCircle size={48} />
                  </span>
                </div>
                <div className="p-5">
                  <p className="font-bold">{v.title}</p>
                  <p className="muted mt-2 text-xs">{v.duration} phút · HSK</p>
                </div>
              </button>
            ))}
        </div>
      </div>
    </AppBackground>
  );
}
