import Link from "next/link";
import type { Block } from "@/lib/work";
import Sketch from "./Sketches";
import { cn } from "@/lib/utils";

const prose = "max-w-[42rem]";

const FIGURE_SIZE: Record<string, { w: number; h: number }> = {
    "/work/investcorp/workspace.webp": { w: 2744, h: 2138 },
    "/work/investcorp/analytics.webp": { w: 2698, h: 2156 },
    "/work/investcorp/portfolio.webp": { w: 2810, h: 2126 },
    "/work/foresight/reliability_laya_gen8.png": { w: 1440, h: 640 },
    "/work/foresight/accuracy_breakdown_laya_gen8.png": { w: 1440, h: 576 },
};

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function Inline({ text }: { text: string }) {
    const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
    return (
        <>
            {parts.map((p, i) => {
                const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                if (!m) return p;
                const cls = "text-fg underline decoration-bone/30 underline-offset-[0.2em] transition-colors hover:decoration-red hover:text-red";
                return m[2].startsWith("/") ? (
                    <Link key={i} href={m[2]} className={cls}>{m[1]}</Link>
                ) : (
                    <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer" className={cls}>{m[1]}</a>
                );
            })}
        </>
    );
}

function Caption({ children }: { children: React.ReactNode }) {
    return <figcaption className="mt-3.5 text-[14px] leading-normal text-bone-2">{children}</figcaption>;
}

function Flow({ steps, caption }: { steps: { label: string; note?: string }[]; caption?: string }) {
    const cols = steps.length <= 5 ? steps.length : 3;
    return (
        <figure>
            <div className="rounded-xl bg-night-2/60 p-5 ring-1 ring-inset ring-bone/8 md:p-7">
                <ol
                    className="grid gap-5 md:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
                    style={{ "--cols": cols } as React.CSSProperties}
                >
                    {steps.map((s, i) => (
                        <li key={s.label} className="rounded-lg bg-night/70 p-4 ring-1 ring-inset ring-bone/8">
                            <span className="text-[12px] font-medium text-bone-2">
                                {String(i + 1).padStart(2, "0")}
                            </span>
                            <p className="mt-2 text-[16px] font-medium leading-tight tracking-[-0.015em] text-fg">{s.label}</p>
                            {s.note && <p className="mt-1.5 text-[14px] leading-normal text-bone-2">{s.note}</p>}
                        </li>
                    ))}
                </ol>
            </div>
            {caption && <Caption>{caption}</Caption>}
        </figure>
    );
}

export default function Blocks({ blocks, accent }: { blocks: Block[]; accent: string }) {
    return (
        <div className="space-y-6 text-[17.5px] leading-[1.7] text-bone/82">
            {blocks.map((b, i) => {
                if (typeof b === "string") return <p key={i} className={prose}><Inline text={b} /></p>;
                if ("h" in b)
                    return (
                        <h2
                            key={i}
                            id={slugify(b.h)}
                            className={cn(
                                prose,
                                "!mt-16 scroll-mt-28 text-[clamp(1.55rem,2.3vw,2rem)] font-normal leading-tight tracking-[-0.022em] text-fg",
                            )}
                        >
                            {b.h}
                        </h2>
                    );
                if ("list" in b)
                    return (
                        <ul key={i} className={cn(prose, "list-disc space-y-3 pl-5")}>
                            {b.list.map((t) => (
                                <li key={t}><Inline text={t} /></li>
                            ))}
                        </ul>
                    );
                if ("quote" in b)
                    return (
                        <figure key={i} className={cn(prose, "!my-12 rounded-xl bg-night-2/60 p-6 ring-1 ring-inset ring-bone/8 md:p-8")}>
                            <blockquote className="font-serif italic text-[clamp(1.3rem,1.95vw,1.58rem)] font-normal leading-[1.4] tracking-[-0.015em] text-fg">
                                &ldquo;{b.quote}&rdquo;
                            </blockquote>
                            <figcaption className="mt-4 text-[14.5px] text-bone-2">{b.by}</figcaption>
                        </figure>
                    );
                if ("flow" in b) return <div key={i} className="!my-12"><Flow steps={b.flow} caption={b.caption} /></div>;
                if ("stats" in b)
                    return (
                        <div
                            key={i}
                            className={cn(
                                "!my-12 grid gap-3 sm:grid-cols-2",
                                b.stats.length > 3 && "lg:grid-cols-4",
                                b.stats.length === 3 && "lg:grid-cols-3",
                            )}
                        >
                            {b.stats.map((s) => (
                                <div key={s.label} className="rounded-xl bg-night-2/65 p-5 ring-1 ring-inset ring-bone/8 md:p-6">
                                    <p className="font-serif text-[clamp(1.65rem,2.5vw,2.2rem)] font-normal leading-none tracking-[-0.025em] text-fg">{s.value}</p>
                                    <p className="mt-3 text-[14px] leading-snug text-bone-2">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    );
                if ("rows" in b) {
                    return (
                        <figure key={i} className="!my-10">
                            <dl className="grid gap-3">
                                {b.rows.map((r) => (
                                    <div
                                        key={r.label}
                                        className="grid gap-1.5 rounded-xl bg-night-2/55 p-4 ring-1 ring-inset ring-bone/8 md:grid-cols-[11rem_1fr] md:gap-8 md:p-5"
                                    >
                                        <dt className="text-[13px] font-medium uppercase leading-[1.9] tracking-[0.06em] text-fg">{r.label}</dt>
                                        <dd className="text-[15.5px] leading-relaxed text-bone/75"><Inline text={r.body} /></dd>
                                    </div>
                                ))}
                            </dl>
                            {b.caption && <Caption>{b.caption}</Caption>}
                        </figure>
                    );
                }
                if ("figure" in b)
                    return (
                        <figure key={i} className="!my-14">
                            {b.plate ? (
                                <div
                                    className="overflow-hidden rounded-xl px-[5%] pt-[5%] ring-1 ring-inset ring-bone/10"
                                    style={{ background: `radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, ${accent} 26%, #121212) 0%, #141414 70%)` }}
                                >
                                    <img
                                        src={b.figure}
                                        alt={b.alt}
                                        loading="lazy"
                                        width={FIGURE_SIZE[b.figure]?.w}
                                        height={FIGURE_SIZE[b.figure]?.h}
                                        className="w-full rounded-t-lg shadow-[0_-1px_0_rgba(255,255,255,0.08),0_30px_80px_-20px_rgba(0,0,0,0.6)]"
                                    />
                                </div>
                            ) : (
                                <img
                                    src={b.figure}
                                    alt={b.alt}
                                    loading="lazy"
                                    width={FIGURE_SIZE[b.figure]?.w}
                                    height={FIGURE_SIZE[b.figure]?.h}
                                    className="w-full rounded-xl bg-white ring-1 ring-inset ring-bone/10"
                                />
                            )}
                            <Caption>{b.caption}</Caption>
                        </figure>
                    );
                if ("sketch" in b)
                    return (
                        <figure key={i} className="!my-14">
                            <Sketch name={b.sketch} accent={accent} />
                            {b.caption && <Caption>{b.caption}</Caption>}
                        </figure>
                    );
                if ("people" in b)
                    return (
                        <ul key={i} className="!my-10 grid gap-2.5 sm:grid-cols-2">
                            {b.people.map((p) => (
                                <li key={p.name} className="rounded-xl bg-night-2/55 p-4 text-[15px] leading-snug ring-1 ring-inset ring-bone/8">
                                    <span className="block font-medium text-fg">{p.name}</span>
                                    <span className="mt-1 block text-bone/70">{p.did}</span>
                                </li>
                            ))}
                        </ul>
                    );
                return (
                    <ul key={i} className={cn(prose, "!mt-10 grid gap-2.5")}>
                        {b.links.map((l) => (
                            <li key={l.href}>
                                <a
                                    href={l.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between gap-4 rounded-xl bg-night-2/60 px-5 py-4 ring-1 ring-inset ring-bone/8 transition-colors duration-200 hover:bg-night-2"
                                >
                                    <span>
                                        <span className="font-medium text-fg transition-colors group-hover:text-red">{l.label}</span>
                                        {l.note && <span className="mt-0.5 block text-[14.5px] text-bone-2">{l.note}</span>}
                                    </span>
                                    <span aria-hidden="true" className="text-bone-2 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg">↗</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                );
            })}
        </div>
    );
}
