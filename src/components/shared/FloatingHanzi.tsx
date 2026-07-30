"use client";

import { useEffect, useRef } from "react";

type HanziGlyph = {
  character: string;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  tone: "blue" | "violet" | "cyan" | "rose";
};

const glyphs: HanziGlyph[] = [
  {
    character: "学",
    left: "1.5%",
    top: "12%",
    size: 52,
    duration: 8,
    delay: -2,
    tone: "blue",
  },
  {
    character: "汉",
    left: "94%",
    top: "9%",
    size: 62,
    duration: 10,
    delay: -6,
    tone: "violet",
  },
  {
    character: "语",
    left: "76%",
    top: "30%",
    size: 43,
    duration: 7,
    delay: -3,
    tone: "cyan",
  },
  {
    character: "梦",
    left: "2%",
    top: "43%",
    size: 46,
    duration: 9,
    delay: -7,
    tone: "rose",
  },
  {
    character: "书",
    left: "95%",
    top: "54%",
    size: 50,
    duration: 8,
    delay: -1,
    tone: "blue",
  },
  {
    character: "心",
    left: "1%",
    top: "69%",
    size: 42,
    duration: 11,
    delay: -5,
    tone: "violet",
  },
  {
    character: "智",
    left: "68%",
    top: "72%",
    size: 56,
    duration: 9,
    delay: -4,
    tone: "cyan",
  },
  {
    character: "勇",
    left: "31%",
    top: "84%",
    size: 48,
    duration: 8,
    delay: -6,
    tone: "rose",
  },
  {
    character: "和",
    left: "95.5%",
    top: "88%",
    size: 44,
    duration: 10,
    delay: -2,
    tone: "blue",
  },
  {
    character: "福",
    left: "42%",
    top: "22%",
    size: 38,
    duration: 12,
    delay: -8,
    tone: "violet",
  },
];

const avoidRadius = 150;
const maximumOffset = 62;

export function FloatingHanzi({
  variant,
}: {
  variant: "dashboard" | "course";
}) {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (
      !layer ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let animationFrame: number | undefined;
    let pointerX = -1000;
    let pointerY = -1000;

    const resetGlyphs = () => {
      layer
        .querySelectorAll<HTMLElement>(".floating-hanzi-inner")
        .forEach((glyph) => {
          glyph.style.transform = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
          glyph.style.removeProperty("opacity");
        });
    };

    const updateGlyphs = () => {
      layer
        .querySelectorAll<HTMLElement>(".floating-hanzi-inner")
        .forEach((glyph) => {
          const anchor = glyph.parentElement;
          if (!anchor) return;
          const rect = anchor.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const distanceX = centerX - pointerX;
          const distanceY = centerY - pointerY;
          const distance = Math.hypot(distanceX, distanceY);

          if (distance >= avoidRadius || distance === 0) {
            glyph.style.transform =
              "translate3d(0, 0, 0) rotate(0deg) scale(1)";
            glyph.style.removeProperty("opacity");
            return;
          }

          const force = (avoidRadius - distance) / avoidRadius;
          const offset = force * maximumOffset;
          const moveX = (distanceX / distance) * offset;
          const moveY = (distanceY / distance) * offset;
          glyph.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0) rotate(${(moveX * 0.06).toFixed(1)}deg) scale(${(1 + force * 0.08).toFixed(2)})`;
          glyph.style.opacity = (0.28 + force * 0.24).toFixed(2);
        });
      animationFrame = undefined;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (animationFrame === undefined) {
        animationFrame = window.requestAnimationFrame(updateGlyphs);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.documentElement.addEventListener("pointerleave", resetGlyphs);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerleave", resetGlyphs);
      if (animationFrame !== undefined) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  return (
    <div
      ref={layerRef}
      className={`floating-hanzi-layer floating-hanzi-${variant}`}
      aria-hidden="true"
    >
      {glyphs.map((glyph, index) => (
        <span
          className="floating-hanzi-glyph"
          key={`${glyph.character}-${index}`}
          style={{
            left: glyph.left,
            top: glyph.top,
            fontSize: glyph.size,
            animationDuration: `${glyph.duration}s`,
            animationDelay: `${glyph.delay}s`,
          }}
        >
          <span className={`floating-hanzi-inner tone-${glyph.tone}`}>
            {glyph.character}
          </span>
        </span>
      ))}
    </div>
  );
}
