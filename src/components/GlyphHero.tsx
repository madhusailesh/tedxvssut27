"use client";
import { useEffect, useRef } from "react";

type Props = {
  headline?: string[];
  // meta?: string;
  venueImage?: string;    // first background, e.g. "/hero/venue.jpg"
  audienceImage?: string; // second background, e.g. "/hero/audience.jpg"
};

const W = 800, H = 638, LOOP = 10;
type Glyph = { img: HTMLCanvasElement; w: number; h: number; x: number; y: number; mx: number; my: number; d: number };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c.getContext("2d", { willReadFrequently: true })!;
}

// Outline only: lift the pen where a coastline wraps from one edge of the map to the other.
function outline(d: string) {
  let last = 0;
  return d.replace(/Z/g, "").replace(/([ML])([\d.-]+)/g, (_, cmd, x) => {
    const jump = Math.abs(Number(x) - last) > 400;
    last = Number(x);
    return (jump ? "M" : cmd) + x;
  });
}

// Cuts the logo into its separate letter pieces and gives each a home on land.
function buildGlyphs(worldPath: string, logo: HTMLImageElement): Glyph[] {
  const W0 = logo.naturalWidth, H0 = logo.naturalHeight;
  const src = canvas(W0, H0);
  src.drawImage(logo, 0, 0);
  const data = src.getImageData(0, 0, W0, H0).data;
  const seen = new Uint8Array(W0 * H0);
  const k = 600 / 998; // logo px to stage px

  const land = canvas(W, H);
  const path = new Path2D(worldPath);
  const home = (): [number, number] => {
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * W, y = 115 + Math.random() * 300;
      if (land.isPointInPath(path, x, y)) return [x, y];
    }
    return [400, 270];
  };

  const out: Glyph[] = [];
  for (let start = 0; start < W0 * H0; start++) {
    if (seen[start] || data[start * 4 + 3] < 40) continue;
    seen[start] = 1;
    const piece = [start];
    let x0 = W0, y0 = H0, x1 = 0, y1 = 0;
    for (let n = 0; n < piece.length; n++) {
      const p = piece[n], x = p % W0, y = (p / W0) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy, q = ny * W0 + nx;
          if (nx < 0 || ny < 0 || nx >= W0 || ny >= H0 || seen[q] || data[q * 4 + 3] < 40) continue;
          seen[q] = 1;
          piece.push(q);
        }
    }
    if (piece.length < 20) continue;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const sprite = canvas(w, h);
    const pixels = sprite.createImageData(w, h);
    for (const p of piece) {
      const to = ((((p / W0) | 0) - y0) * w + (p % W0) - x0) * 4;
      pixels.data.set(data.subarray(p * 4, p * 4 + 4), to);
    }
    sprite.putImageData(pixels, 0, 0);
    const [mx, my] = home();
    out.push({
      img: sprite.canvas, w: w * k, h: h * k, mx, my, d: Math.random(),
      x: 400 + (x0 + w / 2 - 634) * k,
      y: 318 + (y0 + h / 2 - 590) * k,
    });
  }
  return out;
}

export default function GlyphHero({
  // headline = ["YOUR FIRST LINE OF", "DISCOVERY."],
  // meta = "BURLA · 14 NOVEMBER", 
  venueImage,
  audienceImage,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const venue = useRef<HTMLDivElement>(null);
  const audience = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!, c = cv.current!, ctx = c.getContext("2d")!;
    let glyphs: Glyph[] = [];
    let map = new Path2D();
    let cancelled = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, time = 0.4, visible = true, w = 0, h = 0, dpr = 1;

    const draw = (t: number) => {
      const k = Math.min(w / W, h / H);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, (dpr * (w - W * k)) / 2, (dpr * (h - H * k)) / 2);

      const text = t < 1 ? 1 - span(t, 0, 0.45) : span(t, 7.2, 8);
      copy.current!.style.opacity = String(text);
      venue.current!.style.opacity = String(Math.max(1 - span(t, 1.0, 1.6), span(t, 7.2, 8) * 0.35));
      audience.current!.style.opacity = String(span(t, 1.7, 2.2) * (1 - span(t, 6.8, 7.3)));

      const mapAlpha = span(t, 0.35, 0.6) * (1 - span(t, 2.8, 3.7));
      if (mapAlpha > 0) {
        ctx.globalAlpha = mapAlpha * 0.8;
        ctx.strokeStyle = "#ddd";
        ctx.lineWidth = 1;
        ctx.stroke(map);
      }

      const behindText = text > 0 && (t < 1 || t > 7.2);
      for (const g of glyphs) {
        let x = g.x, y = g.y, s = 1, a = 1;
        const small = Math.min(1, 28 / Math.max(g.w, g.h));
        if (behindText) a = 0.65 * text;
        else if (t < 7.2) {
          const appear = span(t, 2.2 + g.d * 0.7, 2.7 + g.d * 0.7);
          const gather = ease(span(t, 3.6, 4.3));
          const form = ease(span(t, 4.3 + g.d * 0.3, 5.1 + g.d * 0.3));
          x = lerp(lerp(g.mx, 400 + (g.mx - 400) * 0.2, gather), g.x, form);
          y = lerp(lerp(g.my, 300 + (g.my - 270) * 0.6, gather), g.y, form);
          s = lerp(small, 1, form);
          a = appear;
        } else continue;
        if (a <= 0) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(g.img, x - (g.w * s) / 2, y - (g.h * s) / 2, g.w * s, g.h * s);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (visible) time = (time + Math.min((now - (last || now)) / 1000, 0.05)) % LOOP;
      last = now;
      if (visible) draw(time);
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      w = el.clientWidth; h = el.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = w * dpr; c.height = h * dpr;
      if (still && glyphs.length) draw(9);
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    fetch("/world-path.txt")
      .then((res) => {
        if (!res.ok) throw new Error("public/world-path.txt not found");
        return res.text();
      })
      .then(async (d) => {
        const logo = new Image();
        logo.src = "/x-logo.png";
        await logo.decode();
        if (cancelled) return;
        map = new Path2D(outline(d));
        glyphs = buildGlyphs(d, logo);
        if (still) draw(9);
        else raf = requestAnimationFrame(tick);
      })
      .catch(console.error);
    return () => { cancelled = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  const bg = (src?: string) => ({
    position: "absolute" as const,
    inset: 0,
    opacity: 0,
    background: src
      ? `linear-gradient(#000a,#000a), url(${src}) center/cover`
      : "transparent",
    filter: "grayscale(1)",
  });

  return (
    <section
      ref={root}
      style={{ position: "relative", width: "100%", height: "100svh", minHeight: 480, overflow: "hidden", background: "transparent" }}
    >
      <style>{`@import url("https://fonts.googleapis.com/css2?family=Anton&display=swap");`}</style>
      <div ref={venue} style={bg(venueImage)} aria-hidden />
      <div ref={audience} style={bg(audienceImage)} aria-hidden />
       
      <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div ref={copy} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 6vw", color: "#e8e3da" }}>
        {/* <h1 style={{ margin: 0, font: "400 clamp(40px, 8vw, 112px)/1.05 Anton, Impact, sans-serif", textShadow: "0 4px 24px #000c" }}>
          {headline.map((line) => <span key={line} style={{ display: "block" }}>{line}</span>)}
        </h1> */}
        {/* <p style={{ position: "absolute", right: "4vw", bottom: 20, margin: 0, font: "700 12px Arial, sans-serif", letterSpacing: "0.2em", color: "#999" }}>
          {meta}
        </p> */}
      </div>
    </section>
  );
}