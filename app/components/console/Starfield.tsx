"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; depth: number; phase: number; speed: number };

const frameTime = 40;

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars: Star[] = [];
    let width = 0, height = 0, ratio = 1;
    let lastDraw = 0, frame = 0, color = "";
    let pointer = 0, drift = 0;

    function draw(now: number) {
      const time = now / 1000;
      drift += (pointer - drift) * 0.05;
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      context!.clearRect(0, 0, width, height);
      context!.fillStyle = color;
      for (const { x, y, depth, phase, speed } of stars) {
        const left = (x - time * 2.2 * (0.3 + depth) + drift * 14 * depth) % width;
        const top = (y - window.scrollY * 0.05 * (0.2 + depth)) % height;
        context!.globalAlpha = (0.12 + depth * 0.42) * (0.72 + 0.28 * Math.sin(time * speed + phase));
        context!.beginPath();
        context!.arc((left + width) % width, (top + height) % height, 0.45 + depth, 0, Math.PI * 2);
        context!.fill();
      }
    }

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = width * ratio;
      canvas!.height = height * ratio;
      color = getComputedStyle(canvas!).color;
      stars = Array.from({ length: Math.min(240, Math.floor((width * height) / 11_000)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        depth: Math.random() ** 2.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.1,
      }));
      draw(lastDraw);
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (now - lastDraw < frameTime) return;
      lastDraw = now;
      draw(now);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "mouse") pointer = (0.5 - event.clientX / window.innerWidth) * 2;
    }

    // Phone browsers change the height as their toolbars slide away. Only a new width needs a new sky.
    function onResize() {
      if (canvas!.clientWidth !== width || Math.abs(canvas!.clientHeight - height) > 160) resize();
    }

    const themeObserver = new MutationObserver(() => {
      color = getComputedStyle(canvas).color;
      draw(lastDraw);
    });

    resize();
    window.addEventListener("resize", onResize);
    themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });
    if (!still) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      frame = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
