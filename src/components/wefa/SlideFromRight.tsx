import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Slides in from the left or the right as the block enters the viewport while
 * scrolling down, and slides back out the same way when scrolling up.
 */
export function SlideFromRight({
  children,
  className,
  from = "right",
}: {
  children: ReactNode;
  className?: string;
  from?: "left" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState({ progress: 0, shift: 0 });

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotion({ progress: 1, shift: 0 });
      return;
    }

    let frame = 0;
    const update = () => {
      const rect = node.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const travel = Math.max(rect.height * 0.85, viewport * 0.42);
      const progress = clamp((viewport - rect.top) / travel);
      const distance =
        from === "left"
          ? rect.right
          : Math.max(0, window.innerWidth - rect.left);
      const shift = (1 - progress) * (from === "left" ? -distance : distance);
      setMotion((current) => {
        if (Math.abs(current.progress - progress) < 0.004 && Math.abs(current.shift - shift) < 0.5) {
          return current;
        }
        return { progress, shift };
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [from]);

  return (
    <div ref={ref} className={cn("w-full", className)}>
      <div
        style={{
          transform: `translate3d(${motion.shift}px, 0, 0)`,
          opacity: motion.progress,
        }}
      >
        {children}
      </div>
    </div>
  );
}
