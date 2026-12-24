"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type TocItem = { id: string; title: string };

export default function PostToc({ items }: { items: TocItem[] }) {
    const [active, setActive] = useState(items[0]?.id ?? "");
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const onScroll = () => {
            const doc = document.documentElement;
            const max = doc.scrollHeight - window.innerHeight;
            setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

            let current = items[0]?.id ?? "";
            for (const item of items) {
                const el = document.getElementById(item.id);
                if (el && el.getBoundingClientRect().top <= 160) {
                    current = item.id;
                }
            }
            setActive(current);
        };

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [items]);

    return (
        <>
            <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] bg-transparent">
                <div
                    className="h-full origin-left bg-red transition-transform duration-100 ease-out"
                    style={{ transform: `scaleX(${progress.toFixed(4)})` }}
                />
            </div>

            {items.length > 0 && (
                <nav aria-label="On this page">
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-bone-2">Contents</p>
                    <ul className="mt-4 space-y-2.5 text-[14.5px] leading-snug">
                        {items.map((item) => {
                            const isCurrent = active === item.id;
                            return (
                                <li key={item.id}>
                                    <a
                                        href={`#${item.id}`}
                                        aria-current={isCurrent ? "location" : undefined}
                                        className={cn(
                                            "block py-0.5 transition-colors duration-150",
                                            isCurrent ? "font-medium text-fg underline decoration-red decoration-[0.09em] underline-offset-[0.25em]" : "text-bone-2 hover:text-fg",
                                        )}
                                    >
                                        {item.title}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}
        </>
    );
}
