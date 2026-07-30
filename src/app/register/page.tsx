"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { initializeDatabase, db } from "@/lib/db";
import { toast, Toaster } from "sonner";
import logo from "@/assets/logo.png";
export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const update = (key: string, value: string) =>
    setForm({ ...form, [key]: value });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm)
      return toast.error("Mật khẩu xác nhận không khớp");
    await initializeDatabase();
    if (await db.users.where("email").equals(form.email).count())
      return toast.error("Email đã tồn tại");
    await db.users.add({
      id: crypto.randomUUID(),
      fullName: form.fullName,
      email: form.email,
      password: form.password,
      role: "student",
      avatarUrl: "https://i.pravatar.cc/100?img=12",
      phone: form.phone,
      level: "HSK 1",
      status: "active",
      createdAt: new Date().toISOString(),
    });
    toast.success("Đăng ký thành công");
    router.push("/login");
  }
  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top_right,#edf1ff,transparent_45%),#f8faff] p-5">
      <Toaster />
      <form onSubmit={submit} className="card w-full max-w-lg p-8">
        <div className="brand justify-center p-0">
          <img className="brand-logo" src={logo.src} alt="Mingtian Laoshi" />
        </div>
        <h1 className="mt-7 text-2xl font-bold">Tạo tài khoản học viên</h1>
        <p className="muted mt-2 text-sm">
          Bắt đầu lộ trình tiếng Trung của bạn.
        </p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {[
            ["fullName", "Họ và tên", "text"],
            ["email", "Email", "email"],
            ["phone", "Số điện thoại", "tel"],
            ["password", "Mật khẩu", "password"],
            ["confirm", "Xác nhận mật khẩu", "password"],
          ].map(([key, label, type]) => (
            <label
              key={key}
              className={`block text-sm font-semibold ${key === "fullName" || key === "email" ? "sm:col-span-2" : ""}`}
            >
              {label}
              <input
                className="input mt-2"
                type={type}
                value={form[key as keyof typeof form]}
                onChange={(e) => update(key, e.target.value)}
                required
                minLength={
                  key.includes("password") || key === "confirm" ? 6 : undefined
                }
              />
            </label>
          ))}
        </div>
        <button className="btn btn-primary mt-7 w-full">Tạo tài khoản</button>
        <button
          type="button"
          className="btn btn-ghost mt-2 w-full"
          onClick={() => router.push("/login")}
        >
          Đã có tài khoản? Đăng nhập
        </button>
      </form>
      <Toaster />
    </div>
  );
}
