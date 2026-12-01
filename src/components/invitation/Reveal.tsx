"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  variant?: "fade-up" | "zoom-soft" | "tilt-up";
  stagger?: boolean;
}

export function Reveal({
  children,
  className = "",
  variant = "fade-up",
  stagger = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const variantClass =
    variant === "zoom-soft"
      ? "reveal-zoom"
      : variant === "tilt-up"
        ? "reveal-tilt-up"
        : "";
  const staggerClass = stagger ? "reveal-stagger" : "";

  return (
    <div
      ref={ref}
      className={`reveal-base ${variantClass} ${staggerClass} ${
        visible ? "reveal-visible" : ""
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
}
