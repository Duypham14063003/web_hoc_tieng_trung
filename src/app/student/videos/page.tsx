"use client";
import { useEffect, useState } from "react";
import type { Video } from "@/types";
import { db } from "@/lib/db";
import { PageHeader, SearchInput } from "@/components/shared/ui";
import { PlayCircle } from "lucide-react";
import { toast } from "sonner";
import { AppBackground } from "@/components/shared/AppBackground";
export default function Videos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Video>();
  useEffect(() => {
    db.videos.toArray().then(setVideos);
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
                onClick={() => setSelected(v)}
              >
                <div className="relative">
                  <img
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
        {selected && (
          <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/60 p-4">
            <div className="card w-full max-w-3xl overflow-hidden">
              <video
                className="w-full bg-black"
                controls
                autoPlay
                src={selected.videoUrl}
              />
              <div className="flex items-center justify-between p-5">
                <div>
                  <h2 className="font-bold">{selected.title}</h2>
                  <p className="muted mt-1 text-sm">{selected.description}</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setSelected(undefined);
                    toast.success("Đã hoàn thành bài học");
                  }}
                >
                  Đánh dấu hoàn thành
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppBackground>
  );
}
