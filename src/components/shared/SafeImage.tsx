"use client";

import type { ImgHTMLAttributes, SyntheticEvent } from "react";
import courseBackground from "@/assets/course-bg.png";

type SafeImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc?: string;
};

export function SafeImage({
  fallbackSrc = courseBackground.src,
  onError,
  ...props
}: SafeImageProps) {
  function handleError(event: SyntheticEvent<HTMLImageElement>) {
    onError?.(event);
    const image = event.currentTarget;
    if (image.dataset.fallbackApplied === "true") {
      image.style.display = "none";
      return;
    }
    image.dataset.fallbackApplied = "true";
    image.src = fallbackSrc;
  }
  return <img {...props} onError={handleError} />;
}
