"use client";

import { useEffect, useRef } from "react";
import { onTheme, type Theme } from "@/lib/theme";

// Architectural magnetic vector-tick field behind the footer.
// Subtle horizontal hairlines at rest; ticks smoothly orient toward the
// cursor and warm into Cornell red nearby. Clicking sends a gentle radial pulse.

const PITCH = 30;
const RADIUS = 185;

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
            const red = isLight ? [208, 31, 23] : [215, 38, 30];
            const baseAlpha = isLight ? 0.13 : 0.095;

            ripples = ripples.filter((rp) => now - rp.born < 1300);

            ctx.lineCap = "round";

            for (let y = PITCH / 2; y < H; y += PITCH) {
                // Soft vertical fade near the top edge so the footer transitions seamlessly
                const topFade = Math.min(1, y / 72);
                for (let x = PITCH / 2; x < W; x += PITCH) {
                    const dx = p.x - x;
                    const dy = p.y - y;
                    const dist = Math.hypot(dx, dy);
                    const inf = p.a > 0.01 && dist < RADIUS ? Math.pow(1 - dist / RADIUS, 1.85) * p.a : 0;

                    let angle = 0;
                    let energy = inf;

                    if (inf > 0.001) {
                        const target = Math.atan2(dy, dx);
                        // Shortest angular path from 0 (horizontal) to target (mod pi since ticks are symmetric)
                        let delta = target % Math.PI;
                        if (delta > Math.PI / 2) delta -= Math.PI;
                        if (delta < -Math.PI / 2) delta += Math.PI;
                        angle = delta * Math.min(1, inf * 1.35);
                    }

                    for (const rp of ripples) {
                        const age = (now - rp.born) / 1000;
                        const waveR = age * 460;
                        const rd = Math.hypot(x - rp.x, y - rp.y);
                        const band = Math.exp(-Math.pow((rd - waveR) / 42, 2)) * Math.max(0, 1 - age / 1.3);
                        if (band > 0.01) {
                            energy = Math.min(1, energy + band * 0.85);
                            const tangent = Math.atan2(y - rp.y, x - rp.x) + Math.PI / 2;
                            let d2 = (tangent - angle) % Math.PI;
                            if (d2 > Math.PI / 2) d2 -= Math.PI;
                            if (d2 < -Math.PI / 2) d2 += Math.PI;
                            angle += d2 * band * 0.85;
                        }
                    }

                    const halfLen = (3.4 + energy * 3.8);
                    const cr = Math.round(ink[0] + (red[0] - ink[0]) * energy);
                    const cg = Math.round(ink[1] + (red[1] - ink[1]) * energy);
                    const cb = Math.round(ink[2] + (red[2] - ink[2]) * energy);
                    const alpha = (baseAlpha + energy * 0.62) * topFade;

                    const cos = Math.cos(angle) * halfLen;
                    const sin = Math.sin(angle) * halfLen;

                    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
                    ctx.lineWidth = 1.15 + energy * 0.65;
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
            // Only ripple on background clicks, not while typing in an input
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
