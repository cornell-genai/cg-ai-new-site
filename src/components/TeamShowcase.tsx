"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Frame = {
    id: string;
    src: string;
    width: number;
    height: number;
    alt: string;
    position: string;
};

// Left: staircase, Center (flagship, expanded by default): full group, Right: candid.
const FRAMES: Frame[] = [
    {
        id: "stairs",
        src: "/brand/team-stairs.webp",
        width: 1600,
        height: 1067,
        alt: "Cornell GenAI members gathered on a sunlit limestone staircase",
        position: "50% 24%",
    },
    {
        id: "brick",
        src: "/brand/team-brick.webp",
        width: 1600,
        height: 1066,
        alt: "The full Cornell GenAI team standing together in front of a campus brick building",
        position: "50% 56%",
    },
    {
        id: "candid",
        src: "/brand/team-candid.webp",
        width: 1600,
        height: 1060,
        alt: "Cornell GenAI members laughing together in front of red autumn foliage",
        position: "50% 56%",
    },
];

const FLAGSHIP = 1;

export default function TeamShowcase() {
    const [active, setActive] = useState(FLAGSHIP);

    return (
        <div className="mx-auto mt-10 max-w-[1140px] md:mt-14">
            {/* Mobile (< sm): full-width flagship on top, two companion photos side-by-side below. */}
            <div className="grid gap-2.5 sm:hidden">
                <Link
                    href="/team"
                    aria-label="Meet the Cornell GenAI team"
                    className="relative block aspect-[3/2] overflow-hidden rounded-xl bg-night-2 ring-1 ring-inset ring-white/10 light:ring-black/10"
                >
                    <img
                        src={FRAMES[FLAGSHIP].src}
                        alt={FRAMES[FLAGSHIP].alt}
                        width={FRAMES[FLAGSHIP].width}
                        height={FRAMES[FLAGSHIP].height}
                        style={{ objectPosition: FRAMES[FLAGSHIP].position }}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </Link>
                <div className="grid grid-cols-2 gap-2.5">
                    {[FRAMES[0], FRAMES[2]].map((frame) => (
                        <Link
                            key={frame.id}
                            href="/team"
                            aria-label="Meet the Cornell GenAI team"
                            className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-night-2 ring-1 ring-inset ring-white/10 light:ring-black/10"
                        >
                            <img
                                src={frame.src}
                                alt={frame.alt}
                                width={frame.width}
                                height={frame.height}
                                loading="lazy"
                                style={{ objectPosition: frame.position }}
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        </Link>
                    ))}
                </div>
            </div>

            {/* Desktop (>= sm): 3-panel kinetic expanding strip, center flagship expanded at rest. */}
            <div
                onMouseLeave={() => setActive(FLAGSHIP)}
                className="hidden h-[clamp(240px,36vw,465px)] gap-3 sm:flex"
            >
                {FRAMES.map((frame, i) => {
                    const isExpanded = active === i;
                    return (
                        <Link
                            key={frame.id}
                            href="/team"
                            aria-label="Meet the Cornell GenAI team"
                            onMouseEnter={() => setActive(i)}
                            onFocus={() => setActive(i)}
                            onBlur={() => setActive(FLAGSHIP)}
                            style={{ flexGrow: isExpanded ? 3.4 : 1 }}
                            className={cn(
                                "relative min-w-0 flex-1 basis-0 overflow-hidden rounded-xl bg-night-2 ring-1 ring-inset ring-white/10 transition-[flex-grow,filter] duration-500 ease-out light:shadow-[0_14px_38px_-22px_rgba(0,0,0,0.28)] light:ring-black/10",
                                isExpanded ? "brightness-100" : "brightness-[0.84]",
                            )}
                        >
                            <img
                                src={frame.src}
                                alt={frame.alt}
                                width={frame.width}
                                height={frame.height}
                                loading={i === FLAGSHIP ? "eager" : "lazy"}
                                style={{ objectPosition: frame.position }}
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
