
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = {
  venueImage?: string;
  audienceImage?: string;
  editionLabel?: string;
  dateLabel?: string;
  venueLabel?: string;
  cityLabel?: string;
  scenesLabel?: string;
  ctaHref?: string;
  ctaLabel?: string;
};

const W = 800;
const H = 638;
const LOOP = 10;

type Glyph = {
  img: HTMLCanvasElement;
  w: number;
  h: number;
  x: number;
  y: number;
  mx: number;
  my: number;
  d: number;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));

const span = (t: number, a: number, b: number) =>
  clamp((t - a) / (b - a));

const ease = (p: number) =>
  p < 0.5
    ? 4 * p * p * p
    : 1 - (-2 * p + 2) ** 3 / 2;

const lerp = (a: number, b: number, p: number) =>
  a + (b - a) * p;

function createCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;

  return c.getContext("2d", {
    willReadFrequently: true,
  })!;
}

function outline(d: string) {
  let last = 0;

  return d.replace(/Z/g, "").replace(
    /([ML])([\d.-]+)/g,
    (_, cmd, x) => {
      const jump = Math.abs(Number(x) - last) > 400;
      last = Number(x);

      return (jump ? "M" : cmd) + x;
    }
  );
}

function buildGlyphs(
  worldPath: string,
  logo: HTMLImageElement
): Glyph[] {
  const W0 = logo.naturalWidth;
  const H0 = logo.naturalHeight;

  const src = createCanvas(W0, H0);
  src.drawImage(logo, 0, 0);

  const data = src.getImageData(0, 0, W0, H0).data;
  const seen = new Uint8Array(W0 * H0);

  const k = 600 / 998;

  const land = createCanvas(W, H);
  const path = new Path2D(worldPath);

  const home = (): [number, number] => {
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * W;
      const y = 115 + Math.random() * 300;

      if (land.isPointInPath(path, x, y)) {
        return [x, y];
      }
    }

    return [400, 270];
  };

  const out: Glyph[] = [];

  for (let start = 0; start < W0 * H0; start++) {
    if (seen[start] || data[start * 4 + 3] < 40) {
      continue;
    }

    seen[start] = 1;

    const piece = [start];

    let x0 = W0;
    let y0 = H0;
    let x1 = 0;
    let y1 = 0;

    for (let n = 0; n < piece.length; n++) {
      const p = piece[n];
      const x = p % W0;
      const y = (p / W0) | 0;

      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          const q = ny * W0 + nx;

          if (
            nx < 0 ||
            ny < 0 ||
            nx >= W0 ||
            ny >= H0 ||
            seen[q] ||
            data[q * 4 + 3] < 40
          ) {
            continue;
          }

          seen[q] = 1;
          piece.push(q);
        }
      }
    }

    if (piece.length < 20) continue;

    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;

    const sprite = createCanvas(w, h);
    const pixels = sprite.createImageData(w, h);

    for (const p of piece) {
      const to =
        ((((p / W0) | 0) - y0) * w +
          (p % W0) -
          x0) *
        4;

      pixels.data.set(
        data.subarray(p * 4, p * 4 + 4),
        to
      );
    }

    sprite.putImageData(pixels, 0, 0);

    const [mx, my] = home();

    out.push({
      img: sprite.canvas,
      w: w * k,
      h: h * k,
      mx,
      my,
      d: Math.random(),
      x: 400 + (x0 + w / 2 - 634) * k,
      y: 318 + (y0 + h / 2 - 590) * k,
    });
  }

  return out;
}

export default function GlyphHero({
  venueImage,
  audienceImage,
  editionLabel = "TEDXVSSUT · SIXTH EDITION",
  dateLabel = "30 JAN 2027",
  venueLabel = "BIJU PATTNAIK E-LEARNING CENTER, VSSUT",
  cityLabel = "VSSUT, BURLA",
  scenesLabel = "SCENES FROM TEDXVSSUT 2025",
  ctaHref = "/about",
  ctaLabel = "EXPLORE THE IDEA",
}: Props) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  const venue = useRef<HTMLDivElement>(null);
  const audience = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const c = cv.current!;
    const ctx = c.getContext("2d")!;

    let glyphs: Glyph[] = [];
    let map = new Path2D();

    let cancelled = false;

    const still = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    let last = 0;
    let time = 0.4;
    let visible = true;

    let w = 0;
    let h = 0;
    let dpr = 1;

    const draw = (t: number) => {
      if (w === 0 || h === 0) return;

      const isMobile = w < 640;
      const isTablet = w >= 640 && w < 1024;
      const isDesktop = w >= 1024;

      const padX = isMobile ? 16 : isTablet ? 28 : 40;
      const padY = h < 520 ? 16 : 32;

      const availW = isDesktop
        ? w * 0.52
        : isTablet
        ? w * 0.68
        : Math.max(1, w - padX * 2);

      const availH = Math.max(1, h - padY * 2);

      const k = Math.min(availW / W, availH / H);

      const centerX = isDesktop
        ? w * 0.73
        : isTablet
        ? w * 0.68
        : w * 0.5;

      const offsetX = dpr * (centerX - (W * k) / 2);
      const offsetY = (dpr * (h - H * k)) / 2;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);

      ctx.setTransform(
        dpr * k,
        0,
        0,
        dpr * k,
        offsetX,
        offsetY
      );

      // ----------------------------------
      // BACKGROUND IMAGE TRANSITIONS
      // ----------------------------------

      // Venue image:
      // Visible initially, fades out,
      // then returns near the end of the loop.

      const venueOpacity = clamp(
        1 -
          span(t, 1.5, 2.5) +
          span(t, 7.5, 8.5)
      );

      // Audience image:
      // Appears only after venue fades out.
      // Fades out before venue returns.

      const audienceOpacity =
        span(t, 2.5, 3.5) *
        (1 - span(t, 6.8, 7.5));

      if (venue.current) {
        venue.current.style.opacity = String(
          venueOpacity
        );
      }

      if (audience.current) {
        audience.current.style.opacity = String(
          audienceOpacity
        );
      }

      // ----------------------------------
      // WORLD MAP ANIMATION
      // ----------------------------------

      const mapAlpha =
        span(t, 0.35, 0.6) *
        (1 - span(t, 2.8, 3.7));

      if (mapAlpha > 0) {
        ctx.globalAlpha =
          mapAlpha * (isMobile ? 0.35 : 0.55);

        ctx.strokeStyle = "#ddd";

        ctx.lineWidth = Math.max(
          0.75,
          1 / Math.max(k, 0.4)
        );

        ctx.stroke(map);
      }

      // ----------------------------------
      // GLYPH ANIMATION
      // ----------------------------------

      const maxAlpha = isDesktop
        ? 0.92
        : isTablet
        ? 0.55
        : 0.28;

      const behindText = t < 1 || t > 7.2;

      for (const g of glyphs) {
        let x = g.x;
        let y = g.y;
        let s = 1;
        let a = 1;

        const small = Math.min(
          1,
          28 / Math.max(g.w, g.h)
        );

        if (behindText) {
          a = maxAlpha;
        } else {
          const appear = span(
            t,
            2.2 + g.d * 0.7,
            2.7 + g.d * 0.7
          );

          const gather = ease(
            span(t, 3.6, 4.3)
          );

          const form = ease(
            span(
              t,
              4.3 + g.d * 0.3,
              5.1 + g.d * 0.3
            )
          );

          x = lerp(
            lerp(
              g.mx,
              400 + (g.mx - 400) * 0.2,
              gather
            ),
            g.x,
            form
          );

          y = lerp(
            lerp(
              g.my,
              300 + (g.my - 270) * 0.6,
              gather
            ),
            g.y,
            form
          );

          s = lerp(small, 1, form);
          a = appear * maxAlpha;
        }

        if (a <= 0) continue;

        ctx.globalAlpha = a;

        ctx.drawImage(
          g.img,
          x - (g.w * s) / 2,
          y - (g.h * s) / 2,
          g.w * s,
          g.h * s
        );
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (visible) {
        time =
          (time +
            Math.min(
              (now - (last || now)) / 1000,
              0.05
            )) %
          LOOP;
      }

      last = now;

      if (visible) draw(time);

      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;

      dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      c.width = Math.max(
        1,
        Math.round(w * dpr)
      );

      c.height = Math.max(
        1,
        Math.round(h * dpr)
      );

      if (glyphs.length) {
        draw(still ? 9 : time);
      }
    });

    ro.observe(el);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });

    io.observe(el);

    fetch("/world-path.txt")
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            "public/world-path.txt not found"
          );
        }

        return res.text();
      })
      .then(async (d) => {
        const logo = new Image();
        logo.src = "/x-logo.png";

        await logo.decode();

        if (cancelled) return;

        map = new Path2D(outline(d));
        glyphs = buildGlyphs(d, logo);

        if (still) {
          draw(9);
        } else {
          raf = requestAnimationFrame(tick);
        }
      })
      .catch(console.error);

    return () => {
      cancelled = true;

      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // ----------------------------------
  // BACKGROUND IMAGE STYLE
  // ----------------------------------

  const bg = (src?: string): React.CSSProperties => ({
    position: "absolute",
    inset: 0,
    opacity: 1,

    // Prevent the lower image from showing
    // through the translucent gradient.
    backgroundColor: "#000",

    backgroundImage: src
      ? `linear-gradient(
          90deg,
          rgba(0,0,0,0.55) 0%,
          rgba(0,0,0,0.25) 55%,
          rgba(0,0,0,0.55) 100%
        ), url("${src}")`
      : "none",

    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",

    filter: "grayscale(1) contrast(1.1)",
  });

  return (
    <section
      ref={root}
      className="relative w-full min-h-[calc(100svh-4rem)] bg-black text-white overflow-hidden flex flex-col justify-between border-b border-zinc-900"
    >
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Anton&display=swap");
      `}</style>

      {/* BACKGROUND IMAGES */}

      <div
        ref={venue}
        style={{
          ...bg(venueImage),
          zIndex: 0,
        }}
        aria-hidden
      />

      <div
        ref={audience}
        style={{
          ...bg(audienceImage),
          zIndex: 1,
        }}
        aria-hidden
      />

      {/* GRADIENT VIGNETTE */}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black via-black/40 to-black/60 lg:bg-gradient-to-r lg:from-black lg:via-black/75 lg:to-transparent"
      />

      {/* ANIMATED GLYPH CANVAS */}

      <canvas
        ref={cv}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[3] w-full h-full block"
      />

      {/* TOP META BAR */}

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 pt-5 sm:pt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4 text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
          <span className="truncate">
            {editionLabel}
          </span>
        </div>

        <div className="sm:text-right text-zinc-400/90 leading-snug">
          <span>
            {dateLabel} · {venueLabel}
          </span>
        </div>
      </div>

      {/* MAIN HERO CONTENT */}

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-12 sm:py-16 lg:py-20">
        <div className="max-w-md sm:max-w-xl lg:max-w-2xl">
          <p className="text-[10px] sm:text-xs font-bold tracking-[0.24em] sm:tracking-[0.28em] uppercase text-red-500 mb-3 sm:mb-5">
            Many Journeys. One Stage.
          </p>

          <h1
            className="text-[clamp(44px,11vw,108px)] sm:text-[clamp(64px,9vw,96px)] lg:text-[clamp(76px,7.5vw,112px)] leading-[0.95] tracking-tight text-[#ece7de] uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]"
            style={{
              fontFamily: "Anton, Impact, sans-serif",
            }}
          >
            <span className="block">Dialects</span>

            <span className="block">
              of Discovery
              <span className="text-red-600">.</span>
            </span>
          </h1>

          <p className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg text-zinc-300 max-w-sm sm:max-w-md leading-relaxed">
            Discovery isn&apos;t a destination. It&apos;s a
            language, and{" "}
            <em className="italic text-white">
              we each speak it differently.
            </em>
          </p>

          <div className="mt-7 sm:mt-9">
            <Link
              href={ctaHref}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 border border-zinc-600 hover:border-red-600 bg-black/70 hover:bg-red-600/10 text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-zinc-100 transition-all duration-300"
            >
              <span>{ctaLabel}</span>

              <ArrowUpRight className="w-4 h-4 text-zinc-300 group-hover:text-red-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* BOTTOM META BAR */}

      <div
        className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase text-zinc-400"
        style={{
          paddingBottom:
            "max(1.25rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />

          <span>
            {dateLabel} · {cityLabel}
          </span>
        </div>

        <div className="hidden md:block text-zinc-500">
          SCROLL ↓
        </div>

        <div className="text-zinc-500 sm:text-right">
          {scenesLabel}
        </div>
      </div>
    </section>
  );
}
