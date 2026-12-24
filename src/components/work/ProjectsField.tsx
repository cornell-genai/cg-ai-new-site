"use client";

import { useEffect, useRef } from "react";
import { onTheme, type Theme } from "@/lib/theme";

// Subtle architectural contour tick field behind the Projects header.
// Smoothly aligns toward the cursor and warms into Cornell red nearby,
// fading seamlessly into the page with no hard edge.

const PITCH = 32;
const RADIUS = 175;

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
            const red = isLight ? [217, 38, 28] : [239, 59, 50];
            const baseAlpha = isLight ? 0.11 : 0.085;

            ctx.lineCap = "round";

            for (let y = PITCH / 2; y < H; y += PITCH) {
                const vFade = Math.max(0, 1 - Math.pow(y / H, 1.7));
                if (vFade < 0.02) continue;

                for (let x = PITCH / 2; x < W; x += PITCH) {
                    const baseAngle = Math.sin(x * 0.005 + y * 0.004) * 0.35;
                    const dx = p.x - x;
                    const dy = p.y - y;
                    const dist = Math.hypot(dx, dy);
                    const inf = p.a > 0.01 && dist < RADIUS ? Math.pow(1 - dist / RADIUS, 1.9) * p.a : 0;

                    let angle = baseAngle;
                    if (inf > 0.001) {
                        const target = Math.atan2(dy, dx);
                        let delta = (target - baseAngle) % Math.PI;
                        if (delta > Math.PI / 2) delta -= Math.PI;
                        if (delta < -Math.PI / 2) delta += Math.PI;
                        angle = baseAngle + delta * Math.min(1, inf * 1.3);
                    }

                    const halfLen = 3.2 + inf * 3.4;
                    const cr = Math.round(ink[0] + (red[0] - ink[0]) * inf);
                    const cg = Math.round(ink[1] + (red[1] - ink[1]) * inf);
                    const cb = Math.round(ink[2] + (red[2] - ink[2]) * inf);
                    const alpha = (baseAlpha + inf * 0.55) * vFade;

                    const cos = Math.cos(angle) * halfLen;
                    const sin = Math.sin(angle) * halfLen;

                    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
                    ctx.lineWidth = 1.1 + inf * 0.55;
                    ctx.beginPath();
                    ctx.moveTo(x - cos, y - sin);
                    ctx.lineTo(x + cos, y + sin);
                    ctx.stroke();
                }
            }
        };

        const tick = () => {
            p.x += (p.tx - p.x) * 0.16;
            p.y += (p.ty - p.y) * 0.16;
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
