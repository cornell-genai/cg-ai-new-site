"use client";

import { useState } from "react";
import Link from "next/link";
import { MEMBER_COUNT } from "@/lib/data";
import { cn } from "@/lib/utils";

type Frame = {
    id: string;
    index: string;
    label: string;
    caption: string;
    src: string;
    width: number;
    height: number;
    alt: string;
    thumbPosition: string;
};

const FRAMES: Frame[] = [
    {
        id: "stairs",
        index: "01",
        label: "Stairwell",
        caption: "Cornell GenAI — engineers, researchers, and business leads",
        src: "/brand/team-stairs.webp",
        width: 1600,
        height: 1067,
        alt: "Cornell GenAI members gathered across a sunlit limestone staircase",
        thumbPosition: "50% 24%",
    },
    {
        id: "candid",
        index: "02",
        label: "Between takes",
        caption: "Engineering Quad — autumn in Ithaca",
        src: "/brand/team-candid.webp",
        width: 1600,
        height: 1060,
        alt: "Cornell GenAI members laughing together in front of red autumn foliage",
        thumbPosition: "50% 56%",
    },
    {
        id: "brick",
        index: "03",
        label: "Full group",
        caption: "Cornell campus — engineers, researchers, and business",
        src: "/brand/team-brick.webp",
        width: 1600,
        height: 1066,
        alt: "The full Cornell GenAI team standing together in front of a campus brick building",
        thumbPosition: "50% 58%",
    },
];

// Six updated headshots surfaced as a subtle avatar preview stack linking to /team.
const PREVIEW_AVATARS = [
    "/team/morgan.webp",
    "/team/asad.webp",
    "/team/merek.webp",
    "/team/breanna.webp",
    "/team/charlie.webp",
    "/team/saanvi.webp",
];

export default function TeamShowcase() {
    const [activeIndex, setActiveIndex] = useState(0);
    const active = FRAMES[activeIndex];
    const companions = FRAMES.map((frame, i) => ({ frame, i })).filter(({ i }) => i !== activeIndex);

    return (
        <div className="mx-auto mt-10 max-w-[1140px] md:mt-14">
            {/* Asymmetric 3-photo editorial triptych: 1.85:1 split aligns the 3:2 main stage
                flush with two stacked 16:10 companion tiles while keeping every face unclipped. */}
            <div className="grid gap-3 md:grid-cols-[1.85fr_1fr] md:gap-3.5">
                <Link
                    href="/team"
                    aria-label={`${active.alt}. View full team directory`}
                    className="group relative block aspect-[3/2] overflow-hidden rounded-xl bg-night-2 ring-1 ring-inset ring-white/10 light:shadow-[0_14px_38px_-20px_rgba(0,0,0,0.28)] light:ring-black/10 md:aspect-auto md:h-full"
                >
                    {FRAMES.map((frame, i) => (
                        <img
                            key={frame.id}
                            src={frame.src}
                            alt={i === activeIndex ? frame.alt : ""}
                            aria-hidden={i !== activeIndex}
                            width={frame.width}
                            height={frame.height}
                            loading={i === 0 ? "eager" : "lazy"}
                            className={cn(
                                "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.015]",
                                i === activeIndex ? "opacity-100" : "pointer-events-none opacity-0",
                            )}
                        />
                    ))}

                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4">
                        <div className="min-w-0">
                            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white/80">
                                <span aria-hidden className="inline-block size-1.5 rounded-full bg-red" />
                                <span>{active.index} / 03</span>
                                <span aria-hidden className="text-white/40">·</span>
                                <span className="truncate text-white">{active.label}</span>
                            </p>
                            <p className="mt-0.5 hidden truncate text-[13px] text-white/75 sm:block">{active.caption}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-white backdrop-blur-md transition-colors duration-200 group-hover:bg-red">
                            Team <span aria-hidden className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                        </span>
                    </div>
                </Link>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-3.5">
                    {companions.map(({ frame, i }) => (
                        <button
                            key={frame.id}
                            type="button"
                            onClick={() => setActiveIndex(i)}
                            aria-label={`Feature "${frame.label}" team photo`}
                            className="group pressable relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl bg-night-2 text-left ring-1 ring-inset ring-white/10 transition-[box-shadow,transform] duration-300 ease-out hover:ring-white/30 light:shadow-[0_10px_28px_-18px_rgba(0,0,0,0.24)] light:ring-black/10 light:hover:ring-black/30 md:aspect-[1.64/1]"
                        >
                            <img
                                src={frame.src}
                                alt={frame.alt}
                                width={frame.width}
                                height={frame.height}
                                loading="lazy"
                                style={{ objectPosition: frame.thumbPosition }}
                                className="absolute inset-0 h-full w-full object-cover brightness-[0.94] transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.03] group-hover:brightness-100"
                            />
                            <div
                                aria-hidden
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent"
                            />
                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2.5">
                                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/90">
                                    {frame.index} <span className="hidden sm:inline text-white/70">· {frame.label}</span>
                                </span>
                                <span
                                    aria-hidden
                                    className="rounded-full bg-black/45 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white/85 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                                >
                                    Expand
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Editorial control bar: frame switcher + overlapping headshot preview linking to /team */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-bone/10 pt-4">
                <div role="group" aria-label="Choose featured team photograph" className="flex flex-wrap items-center gap-1 sm:gap-2">
                    {FRAMES.map((frame, i) => {
                        const isActive = i === activeIndex;
                        return (
                            <button
                                key={frame.id}
                                type="button"
                                onClick={() => setActiveIndex(i)}
                                aria-pressed={isActive}
                                className={cn(
                                    "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.09em] transition-colors duration-200",
                                    isActive
                                        ? "bg-fg/10 text-fg"
                                        : "text-bone-2 hover:bg-fg/5 hover:text-fg",
                                )}
                            >
                                <span
                                    aria-hidden
                                    className={cn(
                                        "inline-block size-1.5 rounded-full transition-colors duration-200",
                                        isActive ? "bg-red" : "bg-bone/25",
                                    )}
                                />
                                <span>{frame.index}</span>
                                <span className="hidden sm:inline">{frame.label}</span>
                            </button>
                        );
                    })}
                </div>

                <Link
                    href="/team"
                    className="group inline-flex min-h-9 items-center gap-3 text-[14px] font-medium tracking-[-0.01em] text-fg"
                >
                    <span aria-hidden className="flex items-center -space-x-2">
                        {PREVIEW_AVATARS.map((src) => (
                            <img
                                key={src}
                                src={src}
                                alt=""
                                width="32"
                                height="32"
                                loading="lazy"
                                className="size-7 rounded-full object-cover ring-2 ring-night transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                            />
                        ))}
                    </span>
                    <span className="underline decoration-red decoration-[0.09em] underline-offset-[0.22em] transition-colors group-hover:text-red">
                        Meet all {MEMBER_COUNT} members <span aria-hidden>→</span>
                    </span>
                </Link>
            </div>
        </div>
    );
}
