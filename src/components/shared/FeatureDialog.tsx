"use client";
import { Wrench, X } from "lucide-react";
import { useState } from "react";
import { create } from "zustand";
interface FeatureState {
  open: boolean;
  name: string;
  show: (name: string) => void;
  close: () => void;
}
export const useFeatureDialog = create<FeatureState>((set) => ({
  open: false,
  name: "",
  show: (name) => set({ open: true, name }),
  close: () => set({ open: false }),
}));
export function FeatureUnderDevelopmentDialog() {
  const { open, name, close } = useFeatureDialog();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4">
      <div className="card w-full max-w-md p-7 relative">
        <button
          className="absolute right-4 top-4 btn btn-ghost p-2"
          onClick={close}
        >
          <X size={18} />
        </button>
        <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 grid place-items-center mb-5">
          <Wrench size={22} />
        </div>
        <h2 className="text-xl font-bold">Tính năng đang được xây dựng</h2>
        <p className="muted mt-2 leading-7">
          {name
            ? `${name} chưa có trong phiên bản demo hiện tại.`
            : "Chức năng này chưa có trong phiên bản demo hiện tại và sẽ được cập nhật trong phiên bản tiếp theo."}
        </p>
        <button className="btn btn-primary mt-6 w-full" onClick={close}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}
export const showUnderDevelopment = (name: string) =>
  useFeatureDialog.getState().show(name);
