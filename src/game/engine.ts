import { FOODS, type FoodDef } from "./foods";
import { biomeAt, generateWorld, BIOME_ACCENT, BIOME_BASE, type World } from "./world";

export interface EngineCallbacks {
  onEat: (foodId: string) => void;
  onBiomeChange: (biome: string) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const PLAYER_SPEED = 4.2;
const CAM_LERP = 0.12;

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  world: World;
  player = { x: 0, y: 0, angle: 0 };
  keys = new Set<string>();
  camera = { x: 0, y: 0 };
  zoom = 1;
  particles: Particle[] = [];
  lastTime = 0;
  rafId = 0;
  callbacks: EngineCallbacks;
  currentBiome: string = "meadow";
  nearestFoodId: string | null = null;
  nearestDist = Infinity;
  footTrail: { x: number; y: number; a: number }[] = [];
  walking = false;
  walkPhase = 0;
  totalEaten = 0;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks, seed = Math.floor(Math.random() * 1e9)) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.world = generateWorld(seed);
    this.callbacks = callbacks;
    // start in the middle of the meadow
    this.player.x = this.world.size / 2;
    this.player.y = this.world.size / 2 + 300;
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("resize", this.resize);
    this.resize();
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("resize", this.resize);
  }

  handleKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.key.toLowerCase());
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault();
  };

  handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.canvas.clientWidth * dpr;
    this.canvas.height = this.canvas.clientHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.zoom = Math.max(0.55, Math.min(1, this.canvas.clientWidth / 1100));
  };

  start() {
    this.lastTime = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(50, t - this.lastTime);
      this.lastTime = t;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  update(dt: number) {
    const step = (dt / 16.67) * PLAYER_SPEED;
    let dx = 0;
    let dy = 0;
    const k = this.keys;
    if (k.has("w") || k.has("arrowup")) dy -= 1;
    if (k.has("s") || k.has("arrowdown")) dy += 1;
    if (k.has("a") || k.has("arrowleft")) dx -= 1;
    if (k.has("d") || k.has("arrowright")) dx += 1;

    this.walking = dx !== 0 || dy !== 0;
    if (this.walking) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx /= len;
      dy /= len;
      this.player.angle = Math.atan2(dy, dx);
      this.walkPhase += 0.25;
      const nx = this.player.x + dx * step;
      const ny = this.player.y + dy * step;
      const margin = 60;
      if (nx > margin && nx < this.world.size - margin) this.player.x = nx;
      if (ny > margin && ny < this.world.size - margin) this.player.y = ny;
      // ocean blocks movement beyond the shoreline
      const b = biomeAt(this.world, this.player.x, this.player.y);
      if (b === "ocean") {
        this.player.x -= dx * step * 1.4;
        this.player.y -= dy * step * 1.4;
      }
      if (Math.random() < 0.3) {
        this.footTrail.push({ x: this.player.x, y: this.player.y, a: 0.6 });
        if (this.footTrail.length > 40) this.footTrail.shift();
      }
    }

    // camera follow
    this.camera.x += (this.player.x - this.camera.x) * CAM_LERP;
    this.camera.y += (this.player.y - this.camera.y) * CAM_LERP;

    // eat nearest food if close enough
    this.nearestFoodId = null;
    this.nearestDist = Infinity;
    for (const f of this.world.foods) {
      if (f.eaten) continue;
      const d = Math.hypot(f.x - this.player.x, f.y - this.player.y);
      if (d < this.nearestDist) {
        this.nearestDist = d;
        this.nearestFoodId = f.foodId;
      }
      if (d < 34) {
        f.eaten = true;
        this.totalEaten++;
        this.spawnEatBurst(f.x, f.y, f.foodId);
        this.callbacks.onEat(f.foodId);
      }
    }

    // biome tracking
    const b = biomeAt(this.world, this.player.x, this.player.y);
    if (b !== this.currentBiome) {
      this.currentBiome = b;
      this.callbacks.onBiomeChange(b);
    }

    // particles + trail fade
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.life -= dt / 16;
    }
    this.footTrail = this.footTrail.filter((t) => (t.a -= 0.008) > 0);
  }

  spawnEatBurst(x: number, y: number, foodId: string) {
    const def = FOODS.find((f) => f.id === foodId);
    if (!def) return;
    const colors = ["#fbbf24", "#f59e0b", "#fde68a", "#fff"];
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1 + Math.random() * 2.5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.5,
        life: 30 + Math.random() * 20,
        maxLife: 50,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 2 + Math.random() * 3,
      });
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    ctx.save();
    ctx.fillStyle = "#1a3a52"; // deep ocean backdrop
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    const viewW = w / this.zoom;
    const viewH = h / this.zoom;
    const vx0 = this.camera.x - viewW / 2;
    const vy0 = this.camera.y - viewH / 2;
    const vx1 = this.camera.x + viewW / 2;
    const vy1 = this.camera.y + viewH / 2;

    this.drawGround(ctx, vx0, vy0, vx1, vy1);
    this.drawDecor(ctx, vx0, vy0, vx1, vy1);
    this.drawFootTrail(ctx);
    this.drawFoods(ctx, vx0, vy0, vx1, vy1);
    this.drawParticles(ctx);
    this.drawPlayer(ctx);
    ctx.restore();
  }

  drawGround(ctx: CanvasRenderingContext2D, vx0: number, vy0: number, vx1: number, vy1: number) {
    const { world } = this;
    const gx0 = Math.max(0, Math.floor(vx0 / world.cellSize));
    const gy0 = Math.max(0, Math.floor(vy0 / world.cellSize));
    const gx1 = Math.min(world.gridCount - 1, Math.ceil(vx1 / world.cellSize));
    const gy1 = Math.min(world.gridCount - 1, Math.ceil(vy1 / world.cellSize));
    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const b = world.biomes[gy][gx];
        ctx.fillStyle = BIOME_BASE[b];
        ctx.fillRect(gx * world.cellSize, gy * world.cellSize, world.cellSize + 1, world.cellSize + 1);
        // subtle texture
        ctx.fillStyle = BIOME_ACCENT[b];
        ctx.globalAlpha = 0.25;
        if ((gx + gy) % 2 === 0) {
          ctx.fillRect(gx * world.cellSize, gy * world.cellSize, world.cellSize + 1, world.cellSize + 1);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  drawDecor(ctx: CanvasRenderingContext2D, vx0: number, vy0: number, vx1: number, vy1: number) {
    for (const d of this.world.decorations) {
      if (d.x < vx0 - 40 || d.x > vx1 + 40 || d.y < vy0 - 40 || d.y > vy1 + 40) continue;
      const x = d.x;
      const y = d.y;
      switch (d.kind) {
        case "tree": {
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.beginPath();
          ctx.ellipse(x, y + 6, d.r * 0.7, d.r * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = d.shade > 0.5 ? "#1b5e20" : "#2e7d32";
          ctx.beginPath();
          ctx.arc(x, y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.arc(x - d.r * 0.3, y - d.r * 0.3, d.r * 0.5, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "rock":
          ctx.fillStyle = d.shade > 0.5 ? "#9e9e9e" : "#8d8d8d";
          ctx.beginPath();
          ctx.ellipse(x, y, d.r * 0.9, d.r * 0.6, d.shade * 3, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "grass":
          ctx.strokeStyle = d.shade > 0.5 ? "#a5d66f" : "#8bc34a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 3, y - 8, x + 5, y - 12);
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x - 3, y - 7, x - 4, y - 11);
          ctx.stroke();
          break;
        case "snowmound":
          ctx.fillStyle = "rgba(255,255,255,0.7)";
          ctx.beginPath();
          ctx.ellipse(x, y, d.r, d.r * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "reed":
          ctx.strokeStyle = "#7d9b4e";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let i = -1; i <= 1; i++) {
            ctx.moveTo(x + i * 5, y);
            ctx.lineTo(x + i * 7, y - d.r);
          }
          ctx.stroke();
          break;
        case "ashpile":
          ctx.fillStyle = d.shade > 0.5 ? "#3e2f28" : "#4a3a32";
          ctx.beginPath();
          ctx.moveTo(x - d.r, y);
          ctx.lineTo(x, y - d.r * 0.9);
          ctx.lineTo(x + d.r, y);
          ctx.closePath();
          ctx.fill();
          break;
      }
    }
  }

  drawFootTrail(ctx: CanvasRenderingContext2D) {
    for (const t of this.footTrail) {
      ctx.fillStyle = `rgba(60,40,20,${t.a * 0.4})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFoods(ctx: CanvasRenderingContext2D, vx0: number, vy0: number, vx1: number, vy1: number) {
    for (const f of this.world.foods) {
      if (f.eaten) continue;
      if (f.x < vx0 - 60 || f.x > vx1 + 60 || f.y < vy0 - 60 || f.y > vy1 + 60) continue;
      const def = FOODS.find((d) => d.id === f.foodId);
      if (!def) continue;
      const bob = Math.sin(performance.now() / 400 + f.x * 0.01) * 3;
      // soft glow
      const glow = ctx.createRadialGradient(f.x, f.y + bob, 0, f.x, f.y + bob, 26);
      glow.addColorStop(0, "rgba(255,255,255,0.35)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(f.x, f.y + bob, 26, 0, Math.PI * 2);
      ctx.fill();
      // shadow
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 12, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // food
      ctx.font = "24px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(def.emoji, f.x, f.y + bob);
    }
  }

  drawParticles(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawPlayer(ctx: CanvasRenderingContext2D) {
    const { x, y, angle } = this.player;
    const bob = this.walking ? Math.abs(Math.sin(this.walkPhase)) * 3 : Math.sin(performance.now() / 600) * 1.5;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y - bob);
    // body
    ctx.fillStyle = "#e8a13a";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    // belly
    ctx.fillStyle = "#f7c873";
    ctx.beginPath();
    ctx.ellipse(0, 4, 7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // face direction
    const fx = Math.cos(angle);
    const fy = Math.sin(angle);
    // ears
    ctx.fillStyle = "#c9821f";
    ctx.beginPath();
    ctx.arc(-7, -9, 4, 0, Math.PI * 2);
    ctx.arc(7, -9, 4, 0, Math.PI * 2);
    ctx.fill();
    // eyes
    ctx.fillStyle = "#3b2412";
    ctx.beginPath();
    ctx.arc(fx * 4 - 4, fy * 4 - 2, 2, 0, Math.PI * 2);
    ctx.arc(fx * 4 + 4, fy * 4 - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    // nose
    ctx.fillStyle = "#5b3a1e";
    ctx.beginPath();
    ctx.arc(fx * 7, fy * 7 + 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  getMinimapData() {
    return {
      player: { ...this.player },
      size: this.world.size,
      foods: this.world.foods.filter((f) => !f.eaten).map((f) => ({ x: f.x, y: f.y, foodId: f.foodId })),
      currentBiome: this.currentBiome,
    };
  }
}
