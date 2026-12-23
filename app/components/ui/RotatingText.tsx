"use client";
import { useEffect, useState } from "react";

type TextProps = {
  texts: string[];
};

export default function RotatingText({ texts }: TextProps) {
  const [index, setIndex] = useState(0);
  const count = texts.length;

  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 2000);

    return () => clearInterval(interval);
  }, [count]);

  return (
    <div className="rotating-text">
      <div
        style={{
          transform: `translateY(-${index * 1.6}em)`,
        }}
      >
        {texts.map((text, i) => (
          <div key={text} aria-hidden={i !== index}>
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}
