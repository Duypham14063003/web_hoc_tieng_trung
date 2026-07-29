import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "ChinesePro – Học tiếng Trung hiện đại",
  description: "Nền tảng học tiếng Trung demo",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
