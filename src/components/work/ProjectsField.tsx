"use client";

import { useEffect, useRef } from "react";
import { onTheme, type Theme } from "@/lib/theme";

// Quiet architectural dot/crosshair matrix behind the Projects header.
// Dots gently gravitate toward and illuminate around the mouse pointer,
// with a subtle Cornell-red highlight right beneath the cursor.

const PITCH = 28;
const RADIUS = 165;

export default function ProjectsField() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let reduced = motion.matches;
        let theme: Theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
        let W = 0, H = 0, dpr = 1, raf = 0, running = false, visible = false;
        const p = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, a: 0, ta: 0 };

        const resize = () => {
            const r = canvas.getBoundingClientRect();
            W = r.width;
            H = r.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
        };

        const draw = () => {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            if (!W || !H) return;

            const isLight = theme === "light";
            const ink = isLight ? [22, 21, 20] : [243, 240, 234];
            const red = isLight ? [208, 31, 23] : [215, 38, 30];
            const baseAlpha = isLight ? 0.14 : 0.1;

            for (let y = PITCH / 2; y < H; y += PITCH) {
                // Soft vertical fade-out toward bottom so the field dissolves cleanly with zero line
                const vFade = Math.max(0, 1 - Math.pow(y / H, 1.8));
                if (vFade < 0.02) continue;

                for (let x = PITCH / 2; x < W; x += PITCH) {
                    const dx = p.x - x;
                    const dy = p.y - y;
                    const dist = Math.hypot(dx, dy);
                    const inf = p.a > 0.01 && dist < RADIUS ? Math.pow(1 - dist / RADIUS, 2) * p.a : 0;

                    // Subtle gravitational pull toward cursor
                    const ox = inf > 0 && dist > 1 ? (dx / dist) * inf * 6.5 : 0;
                    const oy = inf > 0 && dist > 1 ? (dy / dist) * inf * 6.5 : 0;

                    const r = Math.round(ink[0] + (red[0] - ink[0]) * inf);
                    const g = Math.round(ink[1] + (red[1] - ink[1]) * inf);
                    const b = Math.round(ink[2] + (red[2] - ink[2]) * inf);
                    const alpha = (baseAlpha + inf * 0.58) * vFade;

                    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
                    const size = 1.25 + inf * 1.45;
                    ctx.beginPath();
                    ctx.arc(x + ox, y + oy, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        };

        const tick = () => {
            p.x += (p.tx - p.x) * 0.18;
            p.y += (p.ty - p.y) * 0.18;
            p.a += (p.ta - p.a) * 0.12;
            draw();
            if (p.a > 0.005 || p.ta > 0) {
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

        const onMotion = () => {
            reduced = motion.matches;
            if (reduced) {
                cancelAnimationFrame(raf);
                running = false;
                p.a = p.ta = 0;
                draw();
            }
        };

        resize();
        draw();
        const offTheme = onTheme((t) => { theme = t; draw(); });
        const ro = new ResizeObserver(() => { resize(); draw(); });
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        ro.observe(canvas);
        io.observe(canvas);
        motion.addEventListener("change", onMotion);
        window.addEventListener("pointermove", onMove, { passive: true });

        return () => {
            cancelAnimationFrame(raf);
            offTheme();
            ro.disconnect();
            io.disconnect();
            motion.removeEventListener("change", onMotion);
            window.removeEventListener("pointermove", onMove);
        };
    }, []);

    return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
