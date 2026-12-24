"use client";

import { useEffect, useRef } from "react";
import { onTheme, type Theme } from "@/lib/theme";

// Conway's Game of Life (B3/S23) rendered on a quiet ASCII character grid
// behind the footer, echoing the homepage hero board.
// - Subtle ink cells drift calmly across the footer at rest, fading softly at the top.
// - Moving the cursor brushes hot Cornell-red cells whose offspring spread and cool.
// - Clicking the footer background launches four gliders outward from the click.

const GEN = 1 / 10;
const CELL = 14;
const ERODE_AGE = 70;
const ERODE = 0.008;
const LEVELS = 5;

type RGB = [number, number, number];
const GLIDER = [".#.", "..#", "###"];
const R_PENTOMINO = [".##", "##.", ".#."];
const ACORN = [".#.....", "...#...", "##..###"];

const PALETTES: Record<Theme, { ink: RGB; red: RGB; grid: string; baseAlpha: number }> = {
    dark: { ink: [243, 240, 234], red: [239, 59, 50], grid: "rgba(243,240,234,0.045)", baseAlpha: 0.24 },
    light: { ink: [22, 21, 20], red: [217, 38, 28], grid: "rgba(22,21,20,0.065)", baseAlpha: 0.22 },
};

export default function FooterField() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const host = canvas?.parentElement;
        if (!canvas || !host) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let reduced = motion.matches;
        let theme: Theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
        let W = 0, H = 0, cols = 0, rows = 0, dpr = 1;
        let cur = new Uint8Array(0), nxt = new Uint8Array(0);
        let heat = new Float32Array(0), heat2 = new Float32Array(0);
        let age = new Uint16Array(0), trail = new Float32Array(0), wall = new Uint8Array(0);
        let raf = 0, running = false, visible = false, last = 0, genAcc = 0, seedAcc = 0;
        const ptr = { x: -1e4, y: -1e4, active: false };

        let inkStyles: string[] = [];
        let redStyles: string[] = [];

        const buildStyles = () => {
            const pal = PALETTES[theme];
            inkStyles = Array.from({ length: LEVELS }, (_, l) => {
                const a = pal.baseAlpha * (0.32 + (0.68 * (l + 1)) / LEVELS);
                return `rgba(${pal.ink[0]},${pal.ink[1]},${pal.ink[2]},${a.toFixed(3)})`;
            });
            redStyles = Array.from({ length: LEVELS }, (_, l) => {
                const a = 0.25 + (0.62 * (l + 1)) / LEVELS;
                return `rgba(${pal.red[0]},${pal.red[1]},${pal.red[2]},${a.toFixed(3)})`;
            });
        };

        const stamp = (pat: string[], cx: number, cy: number, hot = 0, fx = 1, fy = 1) => {
            if (!cols || !rows) return;
            for (let py = 0; py < pat.length; py++) {
                for (let px = 0; px < pat[py].length; px++) {
                    if (pat[py][px] !== "#") continue;
                    const c = (cx + px * fx + cols * 4) % cols;
                    const r = (cy + py * fy + rows * 4) % rows;
                    const i = r * cols + c;
                    if (wall[i]) continue;
                    cur[i] = 1;
                    age[i] = 0;
                    if (hot > heat[i]) heat[i] = hot;
                }
            }
        };

        const measureWalls = () => {
            wall = new Uint8Array(cols * rows);
            const r = canvas.getBoundingClientRect();
            const pad = 12;
            host.querySelectorAll("[data-footer-avoid]").forEach((el) => {
                const b = el.getBoundingClientRect();
                const c0 = Math.max(0, Math.floor((b.left - r.left - pad) / CELL));
                const c1 = Math.min(cols - 1, Math.ceil((b.right - r.left + pad) / CELL));
                const r0 = Math.max(0, Math.floor((b.top - r.top - pad) / CELL));
                const r1 = Math.min(rows - 1, Math.ceil((b.bottom - r.top + pad) / CELL));
                for (let rr = r0; rr <= r1; rr++) {
                    for (let cc = c0; cc <= c1; cc++) {
                        const i = rr * cols + cc;
                        wall[i] = 1;
                        cur[i] = 0;
                        trail[i] = 0;
                    }
                }
            });
        };

        const seedCalm = () => {
            if (!cols || !rows) return;
            const clusters = Math.max(3, Math.floor((cols * rows) / 550));
            for (let k = 0; k < clusters; k++) {
                const cx = Math.floor(Math.random() * cols);
                const cy = Math.floor(rows * 0.25 + Math.random() * rows * 0.65);
                stamp(k % 2 === 0 ? R_PENTOMINO : ACORN, cx, cy, 0);
            }
        };

        const resize = () => {
            const r = canvas.getBoundingClientRect();
            const nw = Math.round(r.width), nh = Math.round(r.height);
            if (!nw || !nh) return;
            const nCols = Math.ceil(nw / CELL);
            const nRows = Math.ceil(nh / CELL);
            W = nw;
            H = nh;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);

            if (nCols !== cols || nRows !== rows) {
                cols = nCols;
                rows = nRows;
                const N = cols * rows;
                cur = new Uint8Array(N);
                nxt = new Uint8Array(N);
                heat = new Float32Array(N);
                heat2 = new Float32Array(N);
                age = new Uint16Array(N);
                trail = new Float32Array(N);
                measureWalls();
                seedCalm();
            } else {
                measureWalls();
            }
        };

        const brush = () => {
            if (!ptr.active || !cols || !rows) return;
            const r = canvas.getBoundingClientRect();
            const pc = (ptr.x - r.left) / CELL;
            const pr = (ptr.y - r.top) / CELL;
            if (pc < -2 || pr < -2 || pc > cols + 2 || pr > rows + 2) return;
            for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                    if (Math.hypot(dx, dy) > 2.2) continue;
                    const cc = Math.floor(pc) + dx;
                    const rr = Math.floor(pr) + dy;
                    if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
                    if (Math.random() < 0.32) {
                        const i = rr * cols + cc;
                        if (wall[i]) continue;
                        cur[i] = 1;
                        age[i] = 0;
                        heat[i] = 1;
                    }
                }
            }
        };

        const generation = () => {
            let alive = 0;
            for (let r = 0; r < rows; r++) {
                const rm = (r - 1 + rows) % rows;
                const rp = (r + 1) % rows;
                for (let c = 0; c < cols; c++) {
                    const cm = (c - 1 + cols) % cols;
                    const cp = (c + 1) % cols;
                    const i = r * cols + c;
                    if (wall[i]) {
                        nxt[i] = 0;
                        age[i] = 0;
                        heat2[i] = 0;
                        continue;
                    }

                    let n = 0;
                    let maxHeat = 0;
                    const neighbors = [
                        rm * cols + cm, rm * cols + c, rm * cols + cp,
                        r * cols + cm,                 r * cols + cp,
                        rp * cols + cm, rp * cols + c, rp * cols + cp,
                    ];
                    for (let k = 0; k < 8; k++) {
                        const j = neighbors[k];
                        if (cur[j]) {
                            n++;
                            if (heat[j] > maxHeat) maxHeat = heat[j];
                        }
                    }

                    const was = cur[i];
                    let live = n === 3 || (was === 1 && n === 2);
                    if (live && was && age[i] > ERODE_AGE && Math.random() < ERODE) live = false;

                    nxt[i] = live ? 1 : 0;
                    if (live) {
                        alive++;
                        age[i] = was ? Math.min(65535, age[i] + 1) : 0;
                        heat2[i] = was ? heat[i] * 0.94 : maxHeat * 0.9;
                    } else {
                        if (was) trail[i] = heat[i] > 0.25 ? 1 : 0.45;
                        age[i] = 0;
                        heat2[i] = 0;
                    }
                }
            }
            [cur, nxt] = [nxt, cur];
            [heat, heat2] = [heat2, heat];

            if (alive < Math.max(18, Math.floor((cols * rows) * 0.015))) {
                const cx = Math.floor(Math.random() * cols);
                const cy = Math.floor(rows * 0.25 + Math.random() * rows * 0.65);
                stamp(R_PENTOMINO, cx, cy, 0);
            }
        };

        const draw = () => {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            if (!cols || !rows) return;

            const pal = PALETTES[theme];
            // Subtle dot grid matching hero Life canvas
            ctx.fillStyle = pal.grid;
            for (let r = 0; r < rows; r++) {
                const y = (r + 0.5) * CELL;
                if (y < 24) continue;
                for (let c = 0; c < cols; c++) {
                    ctx.fillRect((c + 0.5) * CELL, y, 1, 1);
                }
            }

            ctx.font = `600 ${Math.round(CELL * 0.86)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            for (let r = 0; r < rows; r++) {
                const y = (r + 0.5) * CELL;
                const topFade = Math.min(1, y / 72);
                if (topFade < 0.05) continue;

                for (let c = 0; c < cols; c++) {
                    const i = r * cols + c;
                    if (!cur[i] && trail[i] <= 0.08) continue;

                    let glyph: string;
                    let style: string;
                    if (cur[i]) {
                        const a = age[i];
                        glyph = a === 0 ? "+" : a < 3 ? "x" : a < 10 ? "o" : "#";
                        if (heat[i] > 0.2) {
                            const lvl = Math.min(LEVELS - 1, Math.floor(heat[i] * LEVELS));
                            style = redStyles[lvl];
                        } else {
                            const lvl = a < 3 ? LEVELS - 1 : a < 10 ? LEVELS - 2 : 1;
                            style = inkStyles[lvl];
                        }
                    } else {
                        glyph = "·";
                        style = trail[i] > 0.5 ? redStyles[0] : inkStyles[0];
                    }

                    ctx.globalAlpha = topFade;
                    ctx.fillStyle = style;
                    ctx.fillText(glyph, (c + 0.5) * CELL, y + 1);
                }
            }
            ctx.globalAlpha = 1;
        };

        const frame = (now: number) => {
            const dt = Math.min(0.08, (now - last) / 1000);
            last = now;
            genAcc += dt;
            seedAcc += dt;

            const fade = Math.exp(-dt * 3.2);
            for (let i = 0; i < trail.length; i++) {
                if (trail[i] > 0) trail[i] = trail[i] < 0.04 ? 0 : trail[i] * fade;
            }

            brush();
            if (seedAcc >= 5.5) {
                seedAcc = 0;
                const cx = Math.floor(Math.random() * cols);
                const cy = Math.floor(rows * 0.25 + Math.random() * rows * 0.65);
                stamp(GLIDER, cx, cy, 0, Math.random() < 0.5 ? 1 : -1, Math.random() < 0.5 ? 1 : -1);
            }
            if (genAcc >= GEN) {
                genAcc -= GEN;
                generation();
            }
            draw();
            raf = requestAnimationFrame(frame);
        };

        const start = () => {
            if (running || reduced || !visible || document.hidden) return;
            running = true;
            last = performance.now();
            raf = requestAnimationFrame(frame);
        };
        const stop = () => {
            running = false;
            cancelAnimationFrame(raf);
        };

        const onMove = (e: PointerEvent) => {
            ptr.x = e.clientX;
            ptr.y = e.clientY;
            ptr.active = e.pointerType === "mouse";
        };
        const onLeave = () => { ptr.active = false; };
        const onDown = (e: PointerEvent) => {
            if (reduced) return;
            if ((e.target as HTMLElement)?.closest("a, button, input")) return;
            const r = canvas.getBoundingClientRect();
            const cc = Math.floor((e.clientX - r.left) / CELL);
            const rr = Math.floor((e.clientY - r.top) / CELL);
            if (cc >= 0 && rr >= 0 && cc < cols && rr < rows) {
                stamp(GLIDER, cc + 1, rr + 1, 1, 1, 1);
                stamp(GLIDER, cc - 1, rr + 1, 1, -1, 1);
                stamp(GLIDER, cc + 1, rr - 1, 1, 1, -1);
                stamp(GLIDER, cc - 1, rr - 1, 1, -1, -1);
            }
        };
        const onMotion = () => {
            reduced = motion.matches;
            if (reduced) {
                stop();
                ptr.active = false;
                trail.fill(0);
                heat.fill(0);
                draw();
            } else {
                start();
            }
        };
        const onVis = () => (document.hidden ? stop() : start());

        buildStyles();
        resize();
        draw();

        const offTheme = onTheme((t) => { theme = t; buildStyles(); if (!running) draw(); });
        const ro = new ResizeObserver(() => { resize(); if (!running) draw(); });
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
        ro.observe(canvas);
        io.observe(canvas);
        motion.addEventListener("change", onMotion);
        document.addEventListener("visibilitychange", onVis);
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        host.addEventListener("pointerdown", onDown, { passive: true });

        return () => {
            stop();
            offTheme();
            ro.disconnect();
            io.disconnect();
            motion.removeEventListener("change", onMotion);
            document.removeEventListener("visibilitychange", onVis);
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
            host.removeEventListener("pointerdown", onDown);
        };
    }, []);

    return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
