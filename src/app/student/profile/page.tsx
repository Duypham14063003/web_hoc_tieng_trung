"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { getSession, setSession } from "@/lib/auth";
import { PageHeader } from "@/components/shared/ui";
import { toast } from "sonner";
import type { User } from "@/types";
import { AppBackground } from "@/components/shared/AppBackground";
import { SafeImage } from "@/components/shared/SafeImage";
import { clearSession } from "@/lib/auth";
import { useRouter } from "next/navigation";
export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState("");
  useEffect(() => {
    const session = getSession();
    setUser(session);
    setName(session?.fullName ?? "");
    setPhone(session?.phone ?? "");
    setAvatar(session?.avatarUrl ?? "");
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    await db.users.update(user.id, {
      fullName: name,
      phone,
      avatarUrl: avatar,
    });
    const updatedUser = { ...user, fullName: name, phone, avatarUrl: avatar };
    setSession(updatedUser);
    setUser(updatedUser);
    toast.success("Đã cập nhật hồ sơ");
  }
  return (
    <AppBackground variant="dashboard" className="min-h-[calc(100vh-82px)]">
      <div className="page max-w-3xl">
        <PageHeader
          title="Hồ sơ cá nhân"
          description="Quản lý thông tin và mục tiêu học tập."
        />
        <form onSubmit={save} className="card p-7">
          <div className="mb-7 flex items-center gap-5">
            <SafeImage
              src={avatar || "https://i.pravatar.cc/100"}
              className="h-20 w-20 rounded-full object-cover"
              alt=""
            />
            <div>
              <h2 className="font-bold">{user?.email}</h2>
              <p className="muted mt-1 text-sm">
                {user?.level || "Quản trị viên"}
              </p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Họ tên
              <input
                className="input mt-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              Số điện thoại
              <input
                className="input mt-2"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Avatar URL
              <input
                className="input mt-2"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
              />
            </label>
          </div>
          <button className="btn btn-primary mt-7">Lưu thay đổi</button>
          <button
            type="button"
            className="btn btn-ghost ml-2"
            onClick={() => toast.info("Tính năng đang được xây dựng")}
          >
            Đổi mật khẩu
          </button>
          <button
            type="button"
            className="btn btn-ghost ml-2 text-rose-500"
            onClick={() => {
              clearSession();
              router.replace("/login");
            }}
          >
            Đăng xuất
          </button>
        </form>
      </div>
    </AppBackground>
  );
}
