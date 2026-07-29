"use client";
import { useEffect, useRef, useState } from "react";
import { db } from "@/lib/db";
import type { SpeakingExercise } from "@/types";
import { PageHeader } from "@/components/shared/ui";
import { Mic, Square, Volume2, Sparkles } from "lucide-react";
import { toast } from "sonner";
export default function Speaking() {
  const [items, setItems] = useState<SpeakingExercise[]>([]);
  const [current, setCurrent] = useState<SpeakingExercise>();
  const [recording, setRecording] = useState(false);
  const [score, setScore] = useState<number>();
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  useEffect(() => {
    db.speakingExercises.toArray().then((x) => {
      setItems(x);
      setCurrent(x[0]);
    });
  }, []);
  function sample() {
    if (current && "speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(current.referenceText);
      u.lang = "zh-CN";
      speechSynthesis.speak(u);
    }
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia)
      return toast.error("Trình duyệt chưa hỗ trợ ghi âm");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const r = new MediaRecorder(stream);
    recorder.current = r;
    chunks.current = [];
    r.ondataavailable = (e) => chunks.current.push(e.data);
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      setRecording(false);
      toast.success("Đã ghi âm, sẵn sàng chấm điểm");
    };
    r.start();
    setRecording(true);
  }
  async function scoreIt() {
    if (!chunks.current.length)
      return toast.info("Hãy ghi âm trước khi chấm điểm");
    await new Promise((r) => setTimeout(r, 1600));
    const s = 84;
    setScore(s);
    if (current)
      await db.speakingAttempts.add({
        id: crypto.randomUUID(),
        exerciseId: current.id,
        studentId: "u-student",
        audioBlob: new Blob(chunks.current),
        transcript: current.referenceText,
        accuracyScore: 86,
        fluencyScore: 82,
        completenessScore: 88,
        pronunciationScore: 80,
        totalScore: s,
        feedback:
          "Bạn đọc khá rõ và đúng phần lớn nội dung. Cần chú ý thanh điệu của từ 朋友.",
        createdAt: new Date().toISOString(),
      });
    toast.success("Đã chấm điểm mô phỏng");
  }
  if (!current) return <div className="page">Đang tải...</div>;
  return (
    <div className="page max-w-5xl">
      <PageHeader
        title="Luyện nói AI"
        description="Luyện phát âm và nhận phản hồi tức thì."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="card p-8 text-center">
          <div className="mb-6 flex justify-center gap-2">
            {items.map((x) => (
              <button
                key={x.id}
                className={`btn p-2 text-xs ${x.id === current.id ? "btn-primary" : "btn-soft"}`}
                onClick={() => {
                  setCurrent(x);
                  setScore(undefined);
                }}
              >
                {x.id.replace("sp-", "Câu ")}
              </button>
            ))}
          </div>
          <span className="tag">{current.level}</span>
          <h2 className="my-7 text-4xl font-black">{current.referenceText}</h2>
          <p className="text-xl text-blue-600">{current.pinyin}</p>
          <p className="muted mt-3">{current.translation}</p>
          <button className="btn btn-soft mt-7" onClick={sample}>
            <Volume2 size={18} /> Nghe câu mẫu
          </button>
          <div className="my-9 flex justify-center">
            <button
              className={`grid h-24 w-24 place-items-center rounded-full text-white shadow-lg transition ${recording ? "bg-rose-500 animate-pulse" : "bg-blue-600"}`}
              onClick={recording ? () => recorder.current?.stop() : start}
            >
              {recording ? <Square /> : <Mic size={30} />}
            </button>
          </div>
          <p className="muted text-sm">
            {recording
              ? "Đang ghi âm... bấm để dừng"
              : "Bấm nút để bắt đầu ghi âm"}
          </p>
          <button className="btn btn-primary mt-6" onClick={scoreIt}>
            <Sparkles size={17} /> Chấm điểm
          </button>
          {score !== undefined && (
            <div className="mt-8 rounded-2xl bg-blue-50 p-6">
              <p className="text-sm font-semibold text-blue-700">
                Kết quả mô phỏng
              </p>
              <b className="mt-2 block text-5xl text-blue-600">{score}</b>
              <div className="mt-5 grid grid-cols-4 gap-2 text-xs">
                <span>
                  Phát âm
                  <br />
                  <b>80</b>
                </span>
                <span>
                  Độ chính xác
                  <br />
                  <b>86</b>
                </span>
                <span>
                  Lưu loát
                  <br />
                  <b>82</b>
                </span>
                <span>
                  Hoàn chỉnh
                  <br />
                  <b>88</b>
                </span>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Điểm chấm nói hiện tại là dữ liệu mô phỏng phục vụ demo.
              </p>
            </div>
          )}
        </div>
        <div className="card h-fit p-6">
          <h3 className="font-bold">Mẹo luyện nói</h3>
          <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
            <li>• Nghe câu mẫu trước khi thu âm.</li>
            <li>• Đọc chậm và rõ từng thanh điệu.</li>
            <li>• Lặp lại 2-3 lần để ghi nhớ.</li>
          </ul>
          <button
            className="btn btn-soft mt-6 w-full"
            onClick={() => toast.info("Tính năng đang được xây dựng")}
          >
            Phân tích thanh điệu nâng cao
          </button>
        </div>
      </div>
    </div>
  );
}
