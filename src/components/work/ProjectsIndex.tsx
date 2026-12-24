"use client";

import { useState } from "react";
import Link from "next/link";
import Plate from "./Plate";
import { KINDS, type Kind, type Post } from "@/lib/work";
import { cn } from "@/lib/utils";

type Filter = "all" | Kind;

const FILTERS: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "research", label: "Research" },
    { id: "client", label: "Client work" },
    { id: "engineering", label: "Engineering" },
];

function Meta({ post }: { post: Post }) {
    return (
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.09em] text-bone-2">
            <span
                aria-hidden
                className="inline-block size-1.5 rounded-full"
                style={{ backgroundColor: post.accent }}
            />
            <span className="text-bone/80">{KINDS[post.kind].label}</span>
            <span aria-hidden className="text-bone/30">·</span>
            <span>{post.when}</span>
        </div>
    );
}

function Authors({ team }: { team: string[] }) {
    const shown = team.length <= 3 ? team.join(", ") : `${team.slice(0, 2).join(", ")} + ${team.length - 2} others`;
    return <p className="mt-4 text-[13.5px] text-bone-2/85">{shown}</p>;
}

function LeadStory({ post }: { post: Post }) {
    return (
        <Link
            href={`/projects/${post.slug}/`}
            className="group grid gap-7 md:grid-cols-12 md:items-center md:gap-10"
        >
            <Plate src={post.banner} eager className="md:col-span-7" />
            <div className="md:col-span-5">
                <Meta post={post} />
                <h2 className="mt-4 text-balance text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-[1.06] tracking-[-0.038em] text-fg transition-colors duration-200 group-hover:text-red">
                    {post.title}
                </h2>
                <p className="mt-4 text-[16px] leading-[1.55] text-bone-2">{post.dek}</p>
                <Authors team={post.team} />
                <p className="mt-6 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-fg">
                    Read write-up
                    <span aria-hidden="true" className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-1">
                        →
                    </span>
                </p>
            </div>
        </Link>
    );
}

function StoryCard({ post }: { post: Post }) {
    return (
        <Link href={`/projects/${post.slug}/`} className="group flex flex-col">
            <Plate src={post.banner} />
            <div className="mt-5 flex flex-1 flex-col">
                <Meta post={post} />
                <h3 className="mt-3 text-balance text-[clamp(1.3rem,1.85vw,1.65rem)] font-medium leading-[1.15] tracking-[-0.03em] text-fg transition-colors duration-200 group-hover:text-red">
                    {post.title}
                </h3>
                <p className="mt-2.5 max-w-[36rem] text-[15px] leading-[1.55] text-bone-2">{post.dek}</p>
                <Authors team={post.team} />
            </div>
        </Link>
    );
}

export default function ProjectsIndex({ posts }: { posts: Post[] }) {
    const [filter, setFilter] = useState<Filter>("all");
    const visible = filter === "all" ? posts : posts.filter((p) => p.kind === filter);
    const [lead, ...rest] = visible;

    return (
        <div>
            <nav aria-label="Filter projects" className="mt-8 flex flex-wrap items-center gap-1.5 md:mt-10">
                {FILTERS.map((f) => {
                    const active = filter === f.id;
                    return (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => setFilter(f.id)}
                            aria-pressed={active}
                            className={cn(
                                "pressable inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200",
                                active
                                    ? "bg-fg text-night"
                                    : "bg-night-2/70 text-bone-2 hover:bg-night-2 hover:text-fg",
                            )}
                        >
                            {f.label}
                        </button>
                    );
                })}
            </nav>

            {lead && (
                <section aria-label="Featured write-up" className="mt-12 md:mt-16">
                    <LeadStory post={lead} />
                </section>
            )}

            {rest.length > 0 && (
                <section aria-label="All write-ups" className="mt-16 grid gap-x-10 gap-y-16 md:mt-24 md:grid-cols-2 md:gap-y-20">
                    {rest.map((post) => (
                        <StoryCard key={post.slug} post={post} />
                    ))}
                </section>
            )}
        </div>
    );
}
