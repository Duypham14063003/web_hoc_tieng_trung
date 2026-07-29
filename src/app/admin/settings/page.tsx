"use client";
import { PageHeader } from "@/components/shared/ui";
import { showUnderDevelopment } from "@/components/shared/FeatureDialog";
export default function Settings() {
  return (
    <div className="page">
      <PageHeader
        title="Cài đặt hệ thống"
        description="Quản lý các tuỳ chọn vận hành demo."
      />
      <div className="card max-w-2xl p-6">
        <h2 className="font-bold">Tính năng hệ thống</h2>
        {[
          "Gửi email",
          "Thông báo hàng loạt",
          "Báo cáo nâng cao",
          "Đồng bộ cloud",
          "Phân quyền nâng cao",
        ].map((x) => (
          <div
            className="flex items-center justify-between border-b border-slate-100 py-5 text-sm"
            key={x}
          >
            <span>{x}</span>
            <button
              className="btn btn-soft"
              onClick={() => showUnderDevelopment(x)}
            >
              {x === "Báo cáo nâng cao" ? "Mở" : "Cấu hình"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
