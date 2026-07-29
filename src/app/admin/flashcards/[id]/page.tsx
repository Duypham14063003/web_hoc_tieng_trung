"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import type { Flashcard, FlashcardSet } from "@/types";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/shared/ui";
import { toast } from "sonner";

type CardForm = Pick<
  Flashcard,
  "hanzi" | "pinyin" | "meaning" | "exampleChinese" | "exampleVietnamese"
>;
const emptyCard: CardForm = {
  hanzi: "",
  pinyin: "",
  meaning: "",
  exampleChinese: "",
  exampleVietnamese: "",
};

export default function AdminFlashcardDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [set, setSet] = useState<FlashcardSet>();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [form, setForm] = useState<CardForm>(emptyCard);
  const [editingId, setEditingId] = useState<string>();
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const [setRow, cardRows] = await Promise.all([
      db.flashcardSets.get(id),
      db.flashcards.where("setId").equals(id).toArray(),
    ]);
    setSet(setRow);
    setCards(cardRows);
  }
  useEffect(() => {
    void load();
  }, [id]);

  function update(key: keyof CardForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openCreate() {
    setEditingId(undefined);
    setForm(emptyCard);
    setShowForm(true);
  }

  function openEdit(card: Flashcard) {
    setEditingId(card.id);
    setForm({
      hanzi: card.hanzi,
      pinyin: card.pinyin,
      meaning: card.meaning,
      exampleChinese: card.exampleChinese,
      exampleVietnamese: card.exampleVietnamese,
    });
    setShowForm(true);
  }

  async function saveCard(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editingId) await db.flashcards.update(editingId, form);
    else
      await db.flashcards.add({
        id: crypto.randomUUID(),
        setId: id,
        ...form,
        imageUrl: "",
        audioUrl: "",
        isFavorite: false,
        learnedCount: 0,
        createdAt: new Date().toISOString(),
      });
    await db.flashcardSets.update(id, {
      totalCards: editingId ? cards.length : cards.length + 1,
    });
    setShowForm(false);
    await load();
    toast.success(editingId ? "Đã cập nhật flashcard" : "Đã thêm flashcard");
  }

  async function removeCard(cardId: string) {
    await db.flashcards.delete(cardId);
    await db.flashcardSets.update(id, {
      totalCards: Math.max(0, cards.length - 1),
    });
    await load();
    toast.success("Đã xóa flashcard");
  }

  if (!set) return <div className="page">Đang tải bộ flashcard...</div>;
  return (
    <div className="page">
      <PageHeader
        title={set.title}
        description={`${set.level} · ${cards.length} flashcard`}
        action={
          <div className="flex gap-2">
            <button
              className="btn btn-soft"
              onClick={() => router.push("/admin/flashcards")}
            >
              <ArrowLeft size={16} /> Quay lại
            </button>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Thêm thẻ
            </button>
          </div>
        }
      />
      <div className="card overflow-auto p-5">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs muted">
              <th className="p-3">Chữ Hán</th>
              <th className="p-3">Pinyin</th>
              <th className="p-3">Nghĩa</th>
              <th className="p-3">Ví dụ</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {cards.map((card) => (
              <tr className="border-b border-slate-50" key={card.id}>
                <td className="p-3 text-xl font-bold">{card.hanzi}</td>
                <td className="p-3 text-blue-600">{card.pinyin}</td>
                <td className="p-3">{card.meaning}</td>
                <td className="p-3 muted">{card.exampleChinese}</td>
                <td className="p-3 text-right">
                  <button
                    className="btn btn-soft mr-2 p-2"
                    onClick={() => openEdit(card)}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    className="btn btn-ghost p-2 text-rose-500"
                    onClick={() => void removeCard(card.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!cards.length && (
          <p className="py-12 text-center muted">Bộ thẻ chưa có flashcard.</p>
        )}
      </div>
      {showForm && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/35 p-4">
          <form className="card w-full max-w-2xl p-7" onSubmit={saveCard}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Sửa flashcard" : "Thêm flashcard"}
                </h2>
                <p className="muted mt-1 text-sm">
                  Thông tin thẻ được lưu ngay vào IndexedDB.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost p-2"
                onClick={() => setShowForm(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["hanzi", "Chữ Hán"],
                  ["pinyin", "Pinyin"],
                  ["meaning", "Nghĩa tiếng Việt"],
                  ["exampleChinese", "Ví dụ tiếng Trung"],
                  ["exampleVietnamese", "Nghĩa câu ví dụ"],
                ] as Array<[keyof CardForm, string]>
              ).map(([key, label]) => (
                <label className="block text-sm font-semibold" key={key}>
                  {label}
                  <input
                    className="input mt-2"
                    value={form[key]}
                    onChange={(event) => update(key, event.target.value)}
                    required
                  />
                </label>
              ))}
            </div>
            <button className="btn btn-primary mt-7 w-full">
              <Save size={16} /> Lưu flashcard
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
