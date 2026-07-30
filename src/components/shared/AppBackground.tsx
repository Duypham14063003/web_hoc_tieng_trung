import type { ReactNode } from "react";
import heroBackground from "@/assets/hero-bg.png";
import dashboardBackground from "@/assets/dashboard-bg.png";
import courseBackground from "@/assets/course-bg.png";
import { FloatingHanzi } from "@/components/shared/FloatingHanzi";

export type AppBackgroundVariant = "hero" | "dashboard" | "course";

const backgrounds: Record<
  AppBackgroundVariant,
  { src: string; className: string }
> = {
  hero: { src: heroBackground.src, className: "app-background-hero" },
  dashboard: {
    src: dashboardBackground.src,
    className: "app-background-dashboard",
  },
  course: { src: courseBackground.src, className: "app-background-course" },
};

export function AppBackground({
  variant,
  children,
  className = "",
}: {
  variant: AppBackgroundVariant;
  children: ReactNode;
  className?: string;
}) {
  const background = backgrounds[variant];

  return (
    <div
      className={`app-background relative isolate ${background.className} ${className}`}
      style={{
        backgroundImage: `url("${background.src}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {variant === "hero" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-white/[0.18]"
        />
      )}
      {variant !== "hero" && <FloatingHanzi variant={variant} />}
      <div
        className={
          variant === "hero"
            ? "relative z-10"
            : "app-background-content relative"
        }
      >
        {children}
      </div>
    </div>
  );
}
