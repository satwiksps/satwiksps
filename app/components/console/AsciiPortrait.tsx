"use client";

import { useEffect, useRef } from "react";

const ramp = " .:-=+*csoxOX#%@";
const frameTime = 50;

type Cell = {
  x: number;
  y: number;
  light: number;
  delay: number;
  glow: number;
  settled: boolean;
};

const randomCharacter = (from: number, count: number) => ramp[from + Math.floor(Math.random() * count)];

export default function AsciiPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const image = new window.Image();
    let cells: Cell[] = [];
    let columns = 0, rows = 0, cellWidth = 0, cellHeight = 0, ratio = 1;
    let font = "", ink = "", accent = "";
    let pointerX = -999, pointerY = -999;
    let startedAt = 0, lastPaint = 0, frame = 0, visible = false;

    function readTheme() {
      const style = getComputedStyle(canvas!);
      ink = style.color;
      accent = style.getPropertyValue("--accent").trim();
      font = `500 ${cellWidth * 1.66}px ${style.fontFamily}`;
    }

    function layOut() {
      const width = canvas!.clientWidth, height = canvas!.clientHeight;
      if (!width || !height || !image.naturalWidth) return;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = width * ratio;
      canvas!.height = height * ratio;
      // Fewer, larger characters on phones keep them readable as text.
      columns = Math.round(Math.max(72, Math.min(112, width / 4.7)));
      cellWidth = width / columns;
      cellHeight = cellWidth * 1.75;
      rows = Math.floor(height / cellHeight);

      const sample = document.createElement("canvas");
      sample.width = columns;
      sample.height = rows;
      const sampleContext = sample.getContext("2d", { willReadFrequently: true })!;
      sampleContext.fillStyle = "#000";
      sampleContext.fillRect(0, 0, columns, rows);
      const size = image.naturalWidth;
      sampleContext.drawImage(image, size * 0.1, size * 0.115, size * 0.82, (size * 0.82 * height) / width, 0, 0, columns, rows);
      const pixels = sampleContext.getImageData(0, 0, columns, rows).data;

      cells = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const light = pixels[(y * columns + x) * 4] / 255;
          if (light > 0.05) cells.push({ x, y, light, delay: Math.random() * 0.9 + (y / rows) * 0.7, glow: 0, settled: false });
        }
      }
      readTheme();
      repaint();
    }

    function repaint() {
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      context!.clearRect(0, 0, canvas!.clientWidth, canvas!.clientHeight);
      for (const cell of cells) cell.settled = false;
      lastPaint = 0;
      if (still) paint(startedAt + 10_000);
    }

    // Only characters that changed since the last frame are redrawn.
    function paint(now: number) {
      const elapsed = (now - startedAt) / 1000;
      context!.font = font;
      context!.textBaseline = "top";
      for (const cell of cells) {
        const progress = (elapsed - cell.delay) / 0.4;
        if (progress < 0) continue;

        const left = cell.x * cellWidth, top = cell.y * cellHeight;
        const near = (left - pointerX) ** 2 + (top - pointerY) ** 2 < 5200;
        // The streaks on the windward side of the head keep flickering.
        const windy = !still && cell.x < columns * 0.42 && cell.light < 0.75 && cell.y < rows * 0.62 && Math.random() < 0.07;
        cell.glow += ((near ? 1 : 0) - cell.glow) * 0.22;
        if (cell.settled && !near && cell.glow < 0.02 && !windy) continue;

        let character = ramp[Math.min(15, 1 + Math.floor(cell.light ** 1.15 * 15))];
        if (progress < 1 || (cell.glow > 0.3 && Math.random() < 0.35)) character = randomCharacter(2, 13);
        else if (windy) character = randomCharacter(1, 7);

        context!.clearRect(left, top, cellWidth, cellHeight);
        context!.globalAlpha = Math.min(1, 0.16 + cell.light ** 0.9 * 0.84 + cell.glow * 0.5);
        context!.fillStyle = cell.glow > 0.25 ? accent : ink;
        context!.fillText(character, left, top);
        cell.settled = progress >= 1 && cell.glow < 0.02 && !windy;
      }
      context!.globalAlpha = 1;
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (now - lastPaint < frameTime) return;
      lastPaint = now;
      paint(now);
    }

    function updateLoop() {
      cancelAnimationFrame(frame);
      if (visible && !still && cells.length) frame = requestAnimationFrame(loop);
    }

    function onPointerMove(event: PointerEvent) {
      const bounds = canvas!.getBoundingClientRect();
      pointerX = event.clientX - bounds.left;
      pointerY = event.clientY - bounds.top;
    }

    function onPointerLeave() {
      pointerX = pointerY = -999;
    }

    function replay() {
      if (still) return;
      startedAt = performance.now();
      repaint();
    }

    const sizeObserver = new ResizeObserver(layOut);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateLoop();
    });
    const themeObserver = new MutationObserver(() => {
      readTheme();
      repaint();
    });

    image.onload = async () => {
      try {
        await document.fonts.ready;
      } finally {
        startedAt = performance.now();
        layOut();
        sizeObserver.observe(canvas);
        visibilityObserver.observe(canvas);
        themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });
      }
    };
    image.src = "/images/portrait-source.webp";

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);
    canvas.addEventListener("click", replay);
    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      canvas.removeEventListener("click", replay);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-portrait"
      role="img"
      aria-label="Portrait of Satwik Sai Prakash Sahoo drawn in text characters: a glowing head dissolving into streaks of light"
    />
  );
}
