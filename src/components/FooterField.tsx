"use client";

import { useEffect, useRef } from "react";
import { onTheme, type Theme } from "@/lib/theme";

// Architectural contour flow-field behind the footer.
// At rest, ticks trace a calm sculptural wave across the surface so it feels
// composed before any interaction; moving the cursor bends and illuminates
// nearby vectors in Cornell red, and clicking sends a radial wave across it.

const PITCH = 28;
const RADIUS = 200;

type Ripple = { x: number; y: number; born: number };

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
        let W = 0, H = 0, dpr = 1, raf = 0, running = false, visible = false;
        const p = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, a: 0, ta: 0 };
        let ripples: Ripple[] = [];

        const resize = () => {
            const r = canvas.getBoundingClientRect();
            W = r.width;
            H = r.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
        };

        const draw = (now: number) => {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            if (!W || !H) return;

            const isLight = theme === "light";
            const ink = isLight ? [22, 21, 20] : [243, 240, 234];
            const red = isLight ? [217, 38, 28] : [239, 59, 50];
            const baseAlpha = isLight ? 0.14 : 0.1;

            ripples = ripples.filter((rp) => now - rp.born < 1300);
            ctx.lineCap = "round";

            for (let y = PITCH / 2; y < H; y += PITCH) {
                const topFade = Math.min(1, y / 90);
                // Slightly fuller density along the lower contour band for composed visual balance
                const depthLift = 0.7 + 0.55 * (y / H);

                for (let x = PITCH / 2; x < W; x += PITCH) {
                    // Calm sculptural flow field at rest
                    const nx = x / Math.max(1, W);
                    const ny = y / Math.max(1, H);
                    const restAngle =
                        Math.sin(nx * 3.8 + ny * 1.4) * 0.42 +
                        Math.cos(nx * 2.1 - ny * 2.6) * 0.24;

                    const dx = p.x - x;
                    const dy = p.y - y;
                    const dist = Math.hypot(dx, dy);
                    const inf = p.a > 0.01 && dist < RADIUS ? Math.pow(1 - dist / RADIUS, 1.85) * p.a : 0;

                    let angle = restAngle;
                    let energy = inf;

                    if (inf > 0.001) {
                        const target = Math.atan2(dy, dx);
                        let delta = (target - restAngle) % Math.PI;
                        if (delta > Math.PI / 2) delta -= Math.PI;
                        if (delta < -Math.PI / 2) delta += Math.PI;
                        angle = restAngle + delta * Math.min(1, inf * 1.35);
                    }

                    for (const rp of ripples) {
                        const age = (now - rp.born) / 1000;
                        const waveR = age * 480;
                        const rd = Math.hypot(x - rp.x, y - rp.y);
                        const band = Math.exp(-Math.pow((rd - waveR) / 44, 2)) * Math.max(0, 1 - age / 1.3);
                        if (band > 0.01) {
                            energy = Math.min(1, energy + band * 0.9);
                            const tangent = Math.atan2(y - rp.y, x - rp.x) + Math.PI / 2;
                            let d2 = (tangent - angle) % Math.PI;
                            if (d2 > Math.PI / 2) d2 -= Math.PI;
                            if (d2 < -Math.PI / 2) d2 += Math.PI;
                            angle += d2 * band * 0.85;
                        }
                    }

                    const halfLen = (3.8 * depthLift) + energy * 4.2;
                    const cr = Math.round(ink[0] + (red[0] - ink[0]) * energy);
                    const cg = Math.round(ink[1] + (red[1] - ink[1]) * energy);
                    const cb = Math.round(ink[2] + (red[2] - ink[2]) * energy);
                    const alpha = (baseAlpha * depthLift + energy * 0.65) * topFade;

                    const cos = Math.cos(angle) * halfLen;
                    const sin = Math.sin(angle) * halfLen;

                    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
                    ctx.lineWidth = 1.15 + energy * 0.7;
                    ctx.beginPath();
                    ctx.moveTo(x - cos, y - sin);
                    ctx.lineTo(x + cos, y + sin);
                    ctx.stroke();
                }
            }
        };

        const tick = (now: number) => {
            p.x += (p.tx - p.x) * 0.16;
            p.y += (p.ty - p.y) * 0.16;
            p.a += (p.ta - p.a) * 0.11;
            draw(now);
            if (p.a > 0.005 || p.ta > 0 || ripples.length > 0) {
                raf = requestAnimationFrame(tick);
            } else {
                running = false;
            }
        };

        const wake = () => {
            if (running || reduced || !visible) return;
            running = true;
            raf = requestAnimationFrame(tick);
        };

        const onMove = (e: PointerEvent) => {
            if (reduced || e.pointerType !== "mouse") return;
            const r = canvas.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            const inside = x >= -RADIUS && y >= -RADIUS && x <= r.width + RADIUS && y <= r.height + RADIUS;
            if (inside && p.a < 0.01) {
                p.x = x;
                p.y = y;
            }
            p.tx = x;
            p.ty = y;
            p.ta = inside ? 1 : 0;
            if (inside) wake();
        };

        const onDown = (e: PointerEvent) => {
            if (reduced) return;
            if ((e.target as HTMLElement)?.closest("input, button, a")) return;
            const r = canvas.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) {
                ripples.push({ x, y, born: performance.now() });
                wake();
            }
        };

        const onMotion = () => {
            reduced = motion.matches;
            if (reduced) {
                cancelAnimationFrame(raf);
                running = false;
                p.a = p.ta = 0;
                ripples = [];
                draw(performance.now());
            }
        };

        resize();
        draw(performance.now());
        const offTheme = onTheme((t) => { theme = t; draw(performance.now()); });
        const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        ro.observe(canvas);
        io.observe(canvas);
        motion.addEventListener("change", onMotion);
        window.addEventListener("pointermove", onMove, { passive: true });
        host.addEventListener("pointerdown", onDown, { passive: true });

        return () => {
            cancelAnimationFrame(raf);
            offTheme();
            ro.disconnect();
            io.disconnect();
            motion.removeEventListener("change", onMotion);
            window.removeEventListener("pointermove", onMove);
            host.removeEventListener("pointerdown", onDown);
        };
    }, []);

    return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
