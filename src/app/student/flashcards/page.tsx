"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Flashcard, FlashcardSet } from "@/types";
import { db } from "@/lib/db";
import { PageHeader, SearchInput, ProgressBar } from "@/components/shared/ui";
import { Layers3, ArrowRight } from "lucide-react";
export default function Flashcards() {
  const [sets, setSets] = useState<Array<FlashcardSet & { learned: number }>>(
    [],
  );
  const [search, setSearch] = useState("");
  const router = useRouter();
  async function loadSets() {
    const [setRows, cardRows] = await Promise.all([
      db.flashcardSets.toArray(),
      db.flashcards.toArray(),
    ]);
    setSets(
      setRows
        .filter((set) => set.status === "active")
        .map((set) => ({
          ...set,
          learned: cardRows.filter(
            (card: Flashcard) => card.setId === set.id && card.learnedCount > 0,
          ).length,
        })),
    );
  }
  useEffect(() => {
    void loadSets();
  }, []);
  return (
    <div className="page">
      <PageHeader
        title="Flashcard"
        description="Mở rộng vốn từ vựng mỗi ngày, ghi nhớ lâu hơn."
        action={
          <div className="w-full sm:w-72">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tìm bộ flashcard..."
            />
          </div>
        }
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {sets
          .filter((s) => s.title.toLowerCase().includes(search.toLowerCase()))
          .map((s) => (
            <div className="card p-5" key={s.id}>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Layers3 />
              </div>
              <span className="tag mt-5 inline-block">{s.level}</span>
              <h2 className="mt-3 font-bold">{s.title}</h2>
              <p className="muted mt-2 text-sm leading-6">{s.description}</p>
              <div className="mt-5 flex justify-between text-xs muted">
                <span>{s.totalCards} thẻ</span>
                <span>
                  {s.learned}/{s.totalCards} đã học
                </span>
              </div>
              <ProgressBar
                value={
                  s.totalCards
                    ? Math.round((s.learned / s.totalCards) * 100)
                    : 0
                }
              />
              <button
                className="btn btn-primary mt-5 w-full"
                onClick={() => router.push(`/student/flashcards/${s.id}`)}
              >
                Học ngay <ArrowRight size={15} />
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
