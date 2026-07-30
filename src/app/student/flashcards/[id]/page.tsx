"use client";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Flashcard } from "@/types";
import { db } from "@/lib/db";
import { toast } from "sonner";

type StudyTab = "learn" | "review" | "quiz";

export default function FlashcardStudy() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tab, setTab] = useState<StudyTab>("learn");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string>();
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    db.flashcards.where("setId").equals(id).sortBy("createdAt").then(setCards);
  }, [id]);

  const card = cards[index];
  const quizCard = cards[quizIndex];

  function speak(text = card?.hanzi) {
    if (!text) return;
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      speechSynthesis.speak(utterance);
    } else toast.info("Trình duyệt chưa hỗ trợ phát âm tự động");
  }

  async function learned() {
    if (!card) return;
    const learnedCount = card.learnedCount + 1;
    await db.flashcards.update(card.id, { learnedCount });
    setCards(
      cards.map((item) =>
        item.id === card.id ? { ...item, learnedCount } : item,
      ),
    );
    toast.success("Đã ghi nhận tiến độ học");
    setIndex((current) => (current + 1) % cards.length);
    setFlipped(false);
  }

  function startQuiz() {
    setQuizIndex(0);
    setQuizScore(0);
    setQuizSelected(undefined);
    setQuizFinished(false);
  }

  function answerQuiz(choice: Flashcard) {
    if (quizSelected || !quizCard) return;
    setQuizSelected(choice.id);
    if (choice.id === quizCard.id) setQuizScore((score) => score + 1);
  }

  function nextQuizQuestion() {
    if (quizIndex >= cards.length - 1) setQuizFinished(true);
    else {
      setQuizIndex((current) => current + 1);
      setQuizSelected(undefined);
    }
  }

  if (!card) return <div className="page">Đang tải flashcard...</div>;

  return (
    <div className="page max-w-4xl">
      <button
        className="btn btn-ghost mb-4 pl-0"
        onClick={() => router.push("/student/flashcards")}
      >
        <ArrowLeft size={16} /> Quay lại flashcard
      </button>
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Học flashcard</h1>
          <p className="muted mt-1 text-sm">
            {tab === "quiz"
              ? `${Math.min(quizIndex + 1, cards.length)} / ${cards.length} câu`
              : `${index + 1} / ${cards.length} thẻ`}
          </p>
        </div>
        {tab !== "quiz" && (
          <button
            className={`btn ${card.isFavorite ? "btn-primary" : "btn-soft"}`}
            onClick={async () => {
              await db.flashcards.update(card.id, {
                isFavorite: !card.isFavorite,
              });
              setCards(
                cards.map((item) =>
                  item.id === card.id
                    ? { ...item, isFavorite: !item.isFavorite }
                    : item,
                ),
              );
            }}
          >
            <Heart size={17} />
          </button>
        )}
      </div>
      <div className="card mb-6 flex gap-2 p-2">
        {(
          [
            ["learn", "Học"],
            ["review", "Ôn tập"],
            ["quiz", "Trắc nghiệm"],
          ] as Array<[StudyTab, string]>
        ).map(([value, label]) => (
          <button
            key={value}
            className={`btn flex-1 ${tab === value ? "btn-soft" : ""}`}
            onClick={() => {
              setTab(value);
              if (value === "quiz") startQuiz();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "quiz" ? (
        <QuizCard
          card={quizCard}
          cards={cards}
          score={quizScore}
          selected={quizSelected}
          finished={quizFinished}
          onAnswer={answerQuiz}
          onNext={nextQuizQuestion}
          onRestart={startQuiz}
        />
      ) : (
        <>
          <div
            className="card min-h-[390px] cursor-pointer p-10 text-center"
            onClick={() => setFlipped(!flipped)}
          >
            <p className="muted text-sm">
              {flipped ? "Nghĩa và ví dụ" : "Nhấn để lật thẻ"}
            </p>
            {!flipped ? (
              <>
                <h2 className="my-8 text-7xl font-black tracking-wide">
                  {card.hanzi}
                </h2>
                <p className="text-2xl text-blue-600">{card.pinyin}</p>
                <button
                  className="btn btn-soft mt-8"
                  onClick={(event) => {
                    event.stopPropagation();
                    speak();
                  }}
                >
                  <Volume2 size={18} /> Nghe phát âm
                </button>
              </>
            ) : (
              <>
                <h2 className="my-8 text-4xl font-bold">{card.meaning}</h2>
                <p className="text-xl">{card.exampleChinese}</p>
                <p className="muted mt-3">{card.exampleVietnamese}</p>
              </>
            )}
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button
              className="btn btn-soft"
              onClick={() => {
                setIndex(
                  (current) => (current - 1 + cards.length) % cards.length,
                );
                setFlipped(false);
              }}
            >
              <ChevronLeft size={18} /> Trước
            </button>
            <button className="btn btn-primary" onClick={() => void learned()}>
              Đã nhớ <ChevronRight size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function QuizCard({
  card,
  cards,
  score,
  selected,
  finished,
  onAnswer,
  onNext,
  onRestart,
}: {
  card: Flashcard | undefined;
  cards: Flashcard[];
  score: number;
  selected: string | undefined;
  finished: boolean;
  onAnswer: (card: Flashcard) => void;
  onNext: () => void;
  onRestart: () => void;
}) {
  if (!card)
    return (
      <div className="card p-10 text-center">
        Chưa có flashcard để kiểm tra.
      </div>
    );
  if (finished)
    return (
      <div className="card p-10 text-center">
        <p className="muted text-sm">Hoàn thành bài kiểm tra</p>
        <h2 className="my-5 text-5xl font-black text-blue-600">
          {score}/{cards.length}
        </h2>
        <p className="muted">
          {score === cards.length
            ? "Tuyệt vời! Bạn đã nhớ toàn bộ từ."
            : "Hãy ôn lại những từ chưa nhớ và thử lại nhé."}
        </p>
        <button className="btn btn-primary mt-7" onClick={onRestart}>
          <RotateCcw size={17} /> Làm lại
        </button>
      </div>
    );
  const options =
    cards.length <= 4
      ? cards
      : [card, ...cards.filter((item) => item.id !== card.id).slice(0, 3)];
  return (
    <div className="card p-10 text-center">
      <p className="muted text-sm">Chọn nghĩa đúng của</p>
      <h2 className="my-5 text-5xl font-black">{card.hanzi}</h2>
      <p className="mb-6 text-blue-600">{card.pinyin}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option, index) => {
          const isSelected = selected === option.id;
          const isCorrect = option.id === card.id;
          return (
            <button
              key={option.id}
              className={`btn justify-start p-4 text-left ${isSelected ? (isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700") : "btn-soft"}`}
              onClick={() => onAnswer(option)}
            >
              <b>{String.fromCharCode(65 + index)}.</b> {option.meaning}
            </button>
          );
        })}
      </div>
      {selected && (
        <div
          className={`mt-5 rounded-xl p-3 text-sm ${selected === card.id ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
        >
          {selected === card.id
            ? "Chính xác!"
            : `Chưa đúng. Đáp án là: ${card.meaning}`}
        </div>
      )}
      <button
        disabled={!selected}
        className="btn btn-primary mt-7"
        onClick={onNext}
      >
        {card === cards[cards.length - 1] ? "Xem kết quả" : "Câu tiếp theo"}{" "}
        <ChevronRight size={17} />
      </button>
    </div>
  );
}
