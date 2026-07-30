"use client";

import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast, Toaster } from "sonner";
import { setSession } from "@/lib/auth";
import { db, initializeDatabase } from "@/lib/db";
import logo from "@/assets/logo.png";

export default function Login() {
    const router = useRouter();
    const [email, setEmail] = useState("student@demo.vn");
    const [password, setPassword] = useState("123456");
    const [showPassword, setShowPassword] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        void initializeDatabase();
    }, []);

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        const user = await db.users.where("email").equals(email.trim()).first();
        if (!user || user.password !== password) {
            toast.error("Email hoặc mật khẩu không đúng");
            setBusy(false);
            return;
        }
        if (user.status === "locked") {
            toast.error("Tài khoản đang bị khóa");
            setBusy(false);
            return;
        }
        setSession(user);
        toast.success("Đăng nhập thành công");
        router.push(
            user.role === "admin" ? "/admin/dashboard" : "/student/dashboard",
        );
    }

    return (
        <main className="login-page">
            <Toaster position="top-right" />
            <section className="login-layout">
                <motion.div
                    className="login-intro"
                    initial={{ opacity: 0, x: -28 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                >
                    <div className="brand login-brand">
                        <img className="brand-logo" src={logo.src} alt="Mingtian Laoshi" />
                    </div>
                    <motion.div
                        className="login-intro-copy"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.55, ease: "easeOut" }}
                    >
                        <span className="tag login-tag">Học tiếng Trung thông minh</span>
                        <h1>
                            Chào mừng bạn trở lại với hành trình chinh phục tiếng Trung.
                        </h1>
                        <p>
                            Video ngắn, flashcard trực quan và bài luyện HSK giúp bạn tiến bộ
                            đều đặn mỗi ngày.
                        </p>
                    </motion.div>
                    <motion.div
                        className="login-orbit orbit-one"
                        animate={{ y: [0, -12, 0], rotate: [-12, -7, -12] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    >
                        学
                    </motion.div>
                    <motion.div
                        className="login-orbit orbit-two"
                        animate={{ y: [0, 10, 0], rotate: [10, 15, 10] }}
                        transition={{
                            duration: 6,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 0.4,
                        }}
                    >
                        中
                    </motion.div>
                    <motion.div
                        className="login-orbit orbit-three"
                        animate={{ y: [0, -8, 0], rotate: [17, 10, 17] }}
                        transition={{
                            duration: 4.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 0.8,
                        }}
                    >
                        好
                    </motion.div>
                    <div className="login-intro-footer">
                        <span className="status-dot" /> Hơn 1.000 học viên đang học cùng
                        Mingtian Laoshi
                    </div>
                </motion.div>
                <div className="login-form-wrap">
                    <motion.div
                        className="login-card"
                        initial={{ opacity: 0, y: 28, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: 0.12, duration: 0.6, ease: "easeOut" }}
                    >
                        <motion.div
                            className="login-card-heading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h2>Đăng nhập</h2>
                            <p>Tiếp tục nơi bạn đã dừng lại.</p>
                        </motion.div>
                        <motion.form
                            onSubmit={submit}
                            className="login-form"
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: {},
                                visible: {
                                    transition: { delayChildren: 0.35, staggerChildren: 0.08 },
                                },
                            }}
                        >
                            <motion.label
                                className="login-field"
                                variants={{
                                    hidden: { opacity: 0, y: 10 },
                                    visible: { opacity: 1, y: 0 },
                                }}
                            >
                                <span>Email</span>
                                <div className="login-input-wrap">
                                    <Mail size={17} aria-hidden="true" />
                                    <input
                                        className="login-input"
                                        type="email"
                                        value={email}
                                        autoComplete="email"
                                        onChange={(event) => setEmail(event.target.value)}
                                        required
                                    />
                                </div>
                            </motion.label>
                            <motion.label
                                className="login-field"
                                variants={{
                                    hidden: { opacity: 0, y: 10 },
                                    visible: { opacity: 1, y: 0 },
                                }}
                            >
                                <span>Mật khẩu</span>
                                <div className="login-input-wrap">
                                    <LockKeyhole size={17} aria-hidden="true" />
                                    <input
                                        className="login-input"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        autoComplete="current-password"
                                        onChange={(event) => setPassword(event.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                        onClick={() => setShowPassword((value) => !value)}
                                    >
                                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                    </button>
                                </div>
                            </motion.label>
                            <motion.div
                                className="login-options"
                                variants={{
                                    hidden: { opacity: 0, y: 10 },
                                    visible: { opacity: 1, y: 0 },
                                }}
                            >
                                <label>
                                    <input type="checkbox" /> Nhớ đăng nhập
                                </label>
                                <button
                                    type="button"
                                    onClick={() => toast.info("Tính năng đang được xây dựng")}
                                >
                                    Quên mật khẩu?
                                </button>
                            </motion.div>
                            <motion.button
                                disabled={busy}
                                className="btn btn-primary login-submit"
                                variants={{
                                    hidden: { opacity: 0, y: 10 },
                                    visible: { opacity: 1, y: 0 },
                                }}
                            >
                                {busy ? "Đang đăng nhập..." : "Đăng nhập"}
                                {!busy && <ArrowRight size={17} />}
                            </motion.button>
                        </motion.form>
                        <div className="login-divider">
                            <span>ĐĂNG NHẬP NHANH</span>
                        </div>
                        <div className="login-demo-grid">
                            <button
                                className="btn btn-soft"
                                onClick={() => {
                                    setEmail("student@demo.vn");
                                    setPassword("123456");
                                }}
                            >
                                Học viên demo
                            </button>
                            <button
                                className="btn btn-soft"
                                onClick={() => {
                                    setEmail("admin@demo.vn");
                                    setPassword("123456");
                                }}
                            >
                                Admin demo
                            </button>
                        </div>
                        <p className="login-register">
                            Chưa có tài khoản?{" "}
                            <button onClick={() => router.push("/register")}>
                                Đăng ký ngay
                            </button>
                        </p>
                    </motion.div>
                    <p className="login-legal">
                        Bằng việc đăng nhập, bạn đồng ý với điều khoản sử dụng của
                        Mingtian Laoshi.
                    </p>
                </div>
            </section>
        </main>
    );
}
