import type { Biome } from "./foods";
import { FOODS } from "./foods";

export interface FoodSpawn {
  foodId: string;
  x: number;
  y: number;
  eaten: boolean;
}

export interface Decoration {
  x: number;
  y: number;
  kind: "tree" | "rock" | "grass" | "snowmound" | "ashpile" | "reed";
  r: number;
  shade: number;
}

export interface World {
  size: number;
  biomes: Biome[][]; // grid of cells
  cellSize: number;
  gridCount: number;
  foods: FoodSpawn[];
  decorations: Decoration[];
  center: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LAND_BIOMES: Biome[] = ["meadow", "forest", "desert", "tundra", "swamp", "volcanic"];

export const BIOME_BASE: Record<Biome, string> = {
  meadow: "#79a83e",
  forest: "#2f6b33",
  desert: "#d4b26a",
  tundra: "#dbe4ea",
  swamp: "#54713f",
  ocean: "#2a6f9e",
  volcanic: "#57453e",
};

export const BIOME_ACCENT: Record<Biome, string> = {
  meadow: "#8fc055",
  forest: "#3d8b40",
  desert: "#e0c17c",
  tundra: "#eef3f7",
  swamp: "#648450",
  ocean: "#3a87b8",
  volcanic: "#685650",
};

// Biomes are laid out as large wedges around the map center for open-world travel.
function biomeAtAngle(cx: number, cy: number, x: number, y: number, radius: number): Biome {
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > radius * 0.86) return "ocean";
  const angle = Math.atan2(dy, dx);
  const sector = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 6);
  return LAND_BIOMES[sector % 6];
}

export function generateWorld(seed: number): World {
  const rand = mulberry32(seed);
  const size = 4800;
  const cellSize = 80;
  const gridCount = Math.ceil(size / cellSize);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2;

  const biomes: Biome[][] = [];
  for (let gy = 0; gy < gridCount; gy++) {
    const row: Biome[] = [];
    for (let gx = 0; gx < gridCount; gx++) {
      const px = gx * cellSize + cellSize / 2;
      const py = gy * cellSize + cellSize / 2;
      // organic wobble on the boundary lookup
      const jx = px + (rand() - 0.5) * 260;
      const jy = py + (rand() - 0.5) * 260;
      row.push(biomeAtAngle(cx, cy, jx, jy, radius));
    }
    biomes.push(row);
  }

  const foods: FoodSpawn[] = [];
  const decorations: Decoration[] = [];

  const biomeOf = (x: number, y: number): Biome => {
    const gx = Math.min(gridCount - 1, Math.max(0, Math.floor(x / cellSize)));
    const gy = Math.min(gridCount - 1, Math.max(0, Math.floor(y / cellSize)));
    return biomes[gy][gx];
  };

  const isLand = (x: number, y: number) => {
    const dx = x - cx;
    const dy = y - cy;
    return Math.sqrt(dx * dx + dy * dy) < radius * 0.82;
  };

  // Ensure every food type gets generous spawn spots in its home biome.
  const landCenter: Record<string, { x: number; y: number }> = {};
  LAND_BIOMES.forEach((b, i) => {
    const angle = (i / 6) * Math.PI * 2 - Math.PI;
    const d = radius * 0.62;
    landCenter[b] = { x: cx + Math.cos(angle) * d, y: cy + Math.sin(angle) * d };
  });
  // Ocean foods spawn along the shoreline ring, not around a center point.
  const oceanRing = { inner: radius * 0.74, outer: radius * 0.82 };

  for (const def of FOODS) {
    const spread = def.rarity === "legendary" ? radius * 0.06 : def.rarity === "rare" ? radius * 0.14 : radius * 0.26;
    const count = def.rarity === "legendary" ? 1 : def.rarity === "rare" ? 6 : def.rarity === "uncommon" ? 10 : 14;
    for (let i = 0; i < count; i++) {
      let placed = false;
      for (let tries = 0; tries < 30 && !placed; tries++) {
        let x: number;
        let y: number;
        if (def.biome === "ocean") {
          const a = rand() * Math.PI * 2;
          const d = oceanRing.inner + rand() * (oceanRing.outer - oceanRing.inner);
          x = cx + Math.cos(a) * d;
          y = cy + Math.sin(a) * d;
        } else {
          const home = landCenter[def.biome];
          const angle = rand() * Math.PI * 2;
          const d = Math.sqrt(rand()) * spread + (def.rarity === "legendary" ? 0 : radius * 0.06);
          x = home.x + Math.cos(angle) * d;
          y = home.y + Math.sin(angle) * d;
        }
        if (x < 100 || y < 100 || x > size - 100 || y > size - 100) continue;
        if (!isLand(x, y)) continue;
        const b = biomeOf(x, y);
        if (b !== def.biome) continue;
        foods.push({ foodId: def.id, x, y, eaten: false });
        placed = true;
      }
    }
  }

  // Decorations
  const decorCount = 1400;
  for (let i = 0; i < decorCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    if (!isLand(x, y)) continue;
    const b = biomeOf(x, y);
    const kind: Decoration["kind"] =
      b === "forest" ? "tree" :
      b === "meadow" ? (rand() < 0.7 ? "grass" : "tree") :
      b === "desert" ? "rock" :
      b === "tundra" ? "snowmound" :
      b === "swamp" ? "reed" :
      b === "volcanic" ? "ashpile" : "rock";
    decorations.push({ x, y, kind, r: 8 + rand() * 14, shade: rand() });
  }

  return { size, biomes, cellSize, gridCount, foods, decorations, center: radius };
}

export function biomeAt(world: World, x: number, y: number): Biome {
  const gx = Math.min(world.gridCount - 1, Math.max(0, Math.floor(x / world.cellSize)));
  const gy = Math.min(world.gridCount - 1, Math.max(0, Math.floor(y / world.cellSize)));
  return world.biomes[gy][gx];
}
