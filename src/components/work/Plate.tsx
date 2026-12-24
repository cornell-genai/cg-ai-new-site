"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

// Interactive artwork plate for pixel-dithered project banners:
// responds to the cursor with subtle physical perspective tilt, a soft
// directional light sheen, and a quiet corner coordinate reticle.
export default function Plate({
    src,
    className,
    eager,
    interactive = true,
}: {
    src: string;
    className?: string;
    eager?: boolean;
    interactive?: boolean;
}) {
    const frameRef = useRef<HTMLDivElement>(null);

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!interactive || e.pointerType !== "mouse") return;
        const el = frameRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width;
        const ny = (e.clientY - r.top) / r.height;
        const rx = (0.5 - ny) * 3.2;
        const ry = (nx - 0.5) * 3.8;
        el.style.setProperty("--px", `${(nx * 100).toFixed(1)}%`);
        el.style.setProperty("--py", `${(ny * 100).toFixed(1)}%`);
        el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        el.style.setProperty("--on", "1");
    };

    const onLeave = () => {
        const el = frameRef.current;
        if (!el) return;
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--on", "0");
    };

    return (
        <div
            ref={frameRef}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            style={{
                transform: interactive ? "perspective(960px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" : undefined,
            }}
            className={cn(
                "relative overflow-hidden rounded-xl bg-night-2 will-change-transform transition-transform duration-300 ease-out light:shadow-[0_14px_38px_-22px_rgba(0,0,0,0.22)]",
                className,
            )}
        >
            <img
                src={src}
                alt=""
                width={2400}
                height={1260}
                loading={eager ? "eager" : "lazy"}
                className="aspect-[1.905/1] h-auto w-full object-cover"
            />
            {interactive && (
                <>
                    {/* Cursor-tracking specular light sheen */}
                    <span
                        aria-hidden
                        style={{
                            opacity: "var(--on, 0)",
                            background:
                                "radial-gradient(360px circle at var(--px, 50%) var(--py, 50%), rgba(255,255,255,0.16), transparent 65%)",
                        }}
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
                    />
                    {/* Subtle interactive focus reticle at pointer */}
                    <span
                        aria-hidden
                        style={{
                            opacity: "var(--on, 0)",
                            left: "var(--px, 50%)",
                            top: "var(--py, 50%)",
                        }}
                        className="pointer-events-none absolute hidden size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45 mix-blend-difference transition-opacity duration-200 md:block"
                    />
                </>
            )}
            <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 light:ring-black/10"
            />
        </div>
    );
}
