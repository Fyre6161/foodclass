import { useEffect, useRef, useState } from "react";
import { GameEngine } from "@/game/engine";
import { BIOME_ACCENT } from "@/game/world";
import type { Biome } from "@/game/foods";

export function Minimap({ engineRef }: { engineRef: React.RefObject<GameEngine | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const cv = canvasRef.current;
      const engine = engineRef.current;
      if (cv && engine) {
        const ctx = cv.getContext("2d");
        const data = engine.getMinimapData();
        if (ctx) {
          const S = cv.width;
          const scale = S / data.size;
          ctx.clearRect(0, 0, S, S);
          ctx.fillStyle = "#1a3a52";
          ctx.fillRect(0, 0, S, S);
          // biome squares (coarse)
          const step = 6;
          const gs = engine.world.gridCount;
          for (let y = 0; y < gs; y += step) {
            for (let x = 0; x < gs; x += step) {
              const b = engine.world.biomes[y][x];
              ctx.fillStyle = BIOME_ACCENT[b];
              ctx.fillRect(x * scale, y * scale, step * scale + 1, step * scale + 1);
            }
          }
          // uneaten foods
          for (const f of data.foods) {
            ctx.fillStyle = "rgba(255,235,150,0.9)";
            ctx.fillRect(f.x * scale - 1.5, f.y * scale - 1.5, 3, 3);
          }
          // player
          ctx.fillStyle = "#ff5722";
          ctx.beginPath();
          ctx.arc(data.player.x * scale, data.player.y * scale, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [engineRef]);

  return (
    <canvas
      ref={canvasRef}
      width={190}
      height={190}
      className="rounded-lg border-2 border-stone-700 shadow-lg block"
    />
  );
}
