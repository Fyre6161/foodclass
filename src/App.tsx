import { useEffect, useRef, useState } from "react";
import { GameEngine } from "./game/engine";
import { FOODS, BIOME_LABEL, RARITY_COLOR, RARITY_BORDER, type Biome } from "./game/foods";
import { Minimap } from "./components/Minimap";

type Screen = "title" | "playing" | "victory";

interface Toast {
  id: number;
  text: string;
  emoji: string;
  rarity: string;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [screen, setScreen] = useState<Screen>("title");
  const [eaten, setEaten] = useState<Set<string>>(new Set());
  const [biome, setBiome] = useState<Biome>("meadow");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const toastId = useRef(0);

  const startGame = () => {
    setScreen("playing");
  };

  useEffect(() => {
    if (screen !== "playing" || !canvasRef.current) return;
    const engine = new GameEngine(canvasRef.current, {
      onEat: (foodId) => {
        setEaten((prev) => {
          if (prev.has(foodId)) return prev;
          const next = new Set(prev);
          next.add(foodId);
          if (next.size === FOODS.length) setTimeout(() => setScreen("victory"), 900);
          return next;
        });
        const def = FOODS.find((f) => f.id === foodId)!;
        if (!eatenRef.current.has(foodId)) {
          eatenRef.current.add(foodId);
          const t = { id: ++toastId.current, text: def.name, emoji: def.emoji, rarity: def.rarity };
          setToasts((prev) => [...prev, t]);
          setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 3000);
        }
      },
      onBiomeChange: (b) => setBiome(b as Biome),
    });
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [screen]);

  const eatenRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    eatenRef.current = eaten;
  }, [eaten]);

  if (screen === "title") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-950 via-stone-900 to-amber-950 flex flex-col items-center justify-center p-6 text-stone-100">
        <div className="text-7xl mb-2 animate-bounce">🍗</div>
        <h1 className="text-5xl md:text-6xl font-black tracking-tight text-center mb-3" style={{ fontFamily: "'Georgia', serif" }}>
          The Great Feast
        </h1>
        <p className="text-lg text-stone-300 text-center max-w-md mb-8 leading-relaxed">
          An open world of seven wild lands. Somewhere out there, one of every food grows, floats, or hides. Eat them all.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <div className="bg-stone-800/60 rounded-xl px-5 py-3 text-sm text-stone-300 border border-stone-700">
            <span className="text-amber-300 font-semibold">WASD / Arrows</span> to roam
          </div>
          <div className="bg-stone-800/60 rounded-xl px-5 py-3 text-sm text-stone-300 border border-stone-700">
            Walk into food to <span className="text-amber-300 font-semibold">eat it</span>
          </div>
          <div className="bg-stone-800/60 rounded-xl px-5 py-3 text-sm text-stone-300 border border-stone-700">
            Fill your <span className="text-amber-300 font-semibold">Feast Log</span>
          </div>
        </div>
        <button
          onClick={startGame}
          className="px-10 py-4 bg-amber-500 hover:bg-amber-400 active:scale-95 transition rounded-full text-stone-900 font-bold text-xl shadow-xl shadow-amber-900/40 cursor-pointer"
        >
          Begin the Feast
        </button>
        <p className="text-xs text-stone-500 mt-8">{FOODS.length} foods await across 7 biomes</p>
      </div>
    );
  }

  if (screen === "victory") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 via-stone-900 to-emerald-950 flex flex-col items-center justify-center p-6 text-stone-100">
        <div className="text-7xl mb-4">👑</div>
        <h1 className="text-4xl md:text-5xl font-black text-center mb-4 text-amber-300" style={{ fontFamily: "'Georgia', serif" }}>
          A Feast Legend
        </h1>
        <p className="text-lg text-stone-300 text-center max-w-md mb-8">
          You have eaten one of every food in the world. The dragon fruit was the last. The mountain rumbles approvingly.
        </p>
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 mb-10 max-w-lg">
          {FOODS.map((f) => (
            <div key={f.id} className="text-2xl text-center" title={f.name}>
              {f.emoji}
            </div>
          ))}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-10 py-4 bg-amber-500 hover:bg-amber-400 active:scale-95 transition rounded-full text-stone-900 font-bold text-lg shadow-xl cursor-pointer"
        >
          Feast Again in a New World
        </button>
      </div>
    );
  }

  // playing screen
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-stone-900 select-none">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* biome banner */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none">
        <div className="bg-stone-900/70 backdrop-blur px-5 py-2 rounded-full border border-stone-600 text-stone-100 font-semibold text-sm shadow-lg">
          {BIOME_LABEL[biome]}
        </div>
      </div>

      {/* counter */}
      <div className="absolute top-4 left-4 bg-stone-900/70 backdrop-blur rounded-xl border border-stone-600 px-4 py-3 shadow-lg">
        <div className="text-amber-300 font-bold text-lg leading-none">{eaten.size} / {FOODS.length}</div>
        <div className="text-stone-400 text-xs mt-1">foods tasted</div>
        <div className="w-40 h-1.5 bg-stone-700 rounded-full mt-2 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500 rounded-full"
            style={{ width: `${(eaten.size / FOODS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* minimap + log */}
      <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
        <Minimap engineRef={engineRef} />
        <button
          onClick={() => setShowLog(true)}
          className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold text-sm px-4 py-2 rounded-full shadow-lg transition active:scale-95 cursor-pointer"
        >
          Feast Log ({eaten.size}/{FOODS.length})
        </button>
      </div>

      {/* hints */}
      <div className="absolute bottom-4 left-4 text-stone-300/80 text-xs bg-stone-900/50 backdrop-blur rounded-lg px-3 py-2 border border-stone-700">
        WASD / Arrows to move · Walk into food to eat it
        <button onClick={() => setShowHelp(true)} className="ml-2 underline hover:text-amber-300 cursor-pointer">
          more
        </button>
      </div>

      {/* eat toasts */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="bg-stone-900/85 backdrop-blur border border-amber-500/60 rounded-full px-5 py-2 flex items-center gap-2 shadow-lg animate-[toastIn_0.3s_ease-out]"
          >
            <span className="text-2xl">{t.emoji}</span>
            <span className="text-stone-100 font-semibold text-sm">Ate {t.text}</span>
            <span className={`text-xs uppercase tracking-wide font-bold ${RARITY_COLOR[t.rarity as keyof typeof RARITY_COLOR]}`}>
              {t.rarity}
            </span>
          </div>
        ))}
      </div>

      {/* nearest-food indicator */}
      {engineRef.current && (
        <NearestHint engineRef={engineRef} eaten={eaten} />
      )}

      {/* Feast Log drawer */}
      {showLog && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-20" onClick={() => setShowLog(false)}>
          <div
            className="bg-stone-900 border border-stone-600 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-black text-amber-300" style={{ fontFamily: "'Georgia', serif" }}>Feast Log</h2>
              <span className="text-stone-400 text-sm">{eaten.size} of {FOODS.length} tasted</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FOODS.map((f) => {
                const has = eaten.has(f.id);
                return (
                  <div
                    key={f.id}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                      has ? `bg-stone-800 ${RARITY_BORDER[f.rarity]}` : "bg-stone-800/40 border-stone-700/50 opacity-50"
                    }`}
                  >
                    <span className={`text-3xl ${has ? "" : "grayscale"}`}>{f.emoji}</span>
                    <div className="min-w-0">
                      <div className="font-semibold text-stone-100 text-sm flex items-center gap-2">
                        {f.name}
                        <span className={`text-[10px] uppercase tracking-wider font-bold ${has ? RARITY_COLOR[f.rarity] : "text-stone-500"}`}>
                          {f.rarity}
                        </span>
                      </div>
                      <div className="text-xs text-stone-400 truncate">{has ? f.blurb : "Not yet tasted"}</div>
                      <div className="text-[10px] text-stone-500">{BIOME_LABEL[f.biome]}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => setShowLog(false)}
              className="mt-5 w-full bg-stone-700 hover:bg-stone-600 text-stone-100 font-semibold py-3 rounded-xl transition cursor-pointer"
            >
              Back to the Wild
            </button>
          </div>
        </div>
      )}

      {/* help modal */}
      {showHelp && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-20" onClick={() => setShowHelp(false)}>
          <div className="bg-stone-900 border border-stone-600 rounded-2xl max-w-md w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-black text-amber-300 mb-4" style={{ fontFamily: "'Georgia', serif" }}>How to Feast</h2>
            <ul className="space-y-3 text-sm text-stone-300 leading-relaxed">
              <li><span className="text-amber-300 font-semibold">Move</span> with WASD or the arrow keys. The camera follows you.</li>
              <li><span className="text-amber-300 font-semibold">Eat</span> by walking into any food you see. Every food has a home biome.</li>
              <li><span className="text-amber-300 font-semibold">Rare foods</span> spawn fewer times. Legendary foods spawn exactly once per world.</li>
              <li><span className="text-amber-300 font-semibold">The minimap</span> glows yellow at every uneaten food. Chase the sparkles.</li>
              <li><span className="text-amber-300 font-semibold">Win</span> by tasting all {FOODS.length} foods.</li>
            </ul>
            <button
              onClick={() => setShowHelp(false)}
              className="mt-5 w-full bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold py-3 rounded-xl transition cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function NearestHint({ engineRef, eaten }: { engineRef: React.RefObject<GameEngine | null>; eaten: Set<string> }) {
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    const iv = setInterval(() => {
      const e = engineRef.current;
      if (!e) return;
      if (e.nearestFoodId && e.nearestDist < 220 && !eaten.has(e.nearestFoodId)) {
        setHint(e.nearestFoodId);
      } else {
        setHint(null);
      }
    }, 300);
    return () => clearInterval(iv);
  }, [engineRef, eaten]);

  if (!hint) return null;
  const def = FOODS.find((f) => f.id === hint);
  if (!def || eaten.has(hint)) return null;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-stone-900/80 backdrop-blur border border-amber-500/40 rounded-full px-4 py-2 text-stone-100 text-sm pointer-events-none">
      <span className="mr-2">{def.emoji}</span>
      Something <span className="text-amber-300 font-semibold">{def.name}</span>-ish is near...
    </div>
  );
}
