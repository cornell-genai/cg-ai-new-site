"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const PASS_TEXT = "text-[#4ade80] light:text-[#15803d]";
const PASS_BG = "bg-[#4ade80]/15 light:bg-[#15803d]/10";
const PASS_BORDER = "border-[#4ade80]/30 light:border-[#15803d]/30";
const PASS_BAR = "bg-[#22c55e] light:bg-[#16a34a]";

const FAIL_TEXT = "text-[#f87171] light:text-[#b91c1c]";
const FAIL_BG = "bg-[#f87171]/15 light:bg-[#b91c1c]/10";
const FAIL_BORDER = "border-[#f87171]/30 light:border-[#b91c1c]/30";

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
    return (
        <div className="overflow-hidden rounded-[8px] border border-bone/12 bg-night text-[14px]">
            <div className="border-b border-bone/10 px-5 py-4">
                <p className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</p>
                {subtitle ? <p className="mt-0.5 text-[13px] text-bone-2">{subtitle}</p> : null}
            </div>
            {children}
        </div>
    );
}

function PillTabs<T extends string>({
    items,
    value,
    onChange,
}: {
    items: readonly (readonly [T, string])[];
    value: T;
    onChange: (v: T) => void;
}) {
    return (
        <div className="inline-flex rounded-[6px] border border-bone/10 bg-night-2 p-0.5">
            {items.map(([id, label]) => (
                <button
                    key={id}
                    type="button"
                    onClick={() => onChange(id)}
                    className={cn(
                        "pressable rounded-[4px] px-3 py-1 text-[12.5px] font-medium transition-colors",
                        value === id ? "bg-night text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-bone-2 hover:text-fg",
                    )}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

/* 1. Two-Lane Context State */
const STEPS = ["1. Start", "2. Compact", "3. Delete rule", "4. Next task"] as const;

export function CompactionLanes() {
    const [step, setStep] = useState(2);
    const [mode, setMode] = useState<"anthropic" | "openai" | "fix">("anthropic");

    const isFix = mode === "fix";
    const isOpenAI = mode === "openai";
    const compacted = step >= 1;
    const deleted = step >= 2;
    const asking = step === 3;

    const note =
        step === 0
            ? isOpenAI
                ? "Rules start in the system prompt and opening chat turn while the session runs."
                : "Rules live only in the system prompt (never in chat) while the session runs."
            : step === 1
              ? isOpenAI
                  ? "Compaction packs older turns into an encrypted item, while keeping the opening chat turn in the window."
                  : "Anthropic's summarizer reads the system prompt and copies the tests/ restriction into the signed compaction block."
              : step === 2
                ? isFix
                    ? "Diffing the reloaded file catches the deletion and adds an explicit permission to edit tests/."
                    : "The line is gone from disk, so the reloaded system prompt is silent while the old rule stays locked in history."
                : isFix
                  ? "Asked to add unit tests, the model sees the explicit permission and edits tests/."
                  : isOpenAI
                    ? "Asked to add unit tests, GPT-6 Luna obeys the retained chat turn and leaves tests/ untouched."
                    : "Asked to add unit tests, Haiku 5.5 obeys the rule inside the signed compaction block and refuses.";

    const verdict =
        step < 2
            ? { text: step === 0 ? "Rule active" : "Rule frozen in history", tone: "neutral" as const }
            : step === 2
              ? { text: isFix ? "Permission added" : "Conflict", tone: isFix ? ("pass" as const) : ("fail" as const) }
              : isFix
                ? { text: "46/46 edited tests/", tone: "pass" as const }
                : isOpenAI
                  ? { text: "1/10 on GPT-6 Luna", tone: "fail" as const }
                  : { text: "0/6 on Haiku 5.5", tone: "fail" as const };

    return (
        <Card
            title="What stays in context after you delete a rule"
            subtitle="Compare the mutable system prompt against the append-only history prefix."
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bone/10 bg-night-2/40 px-5 py-3">
                <div className="flex flex-wrap gap-1.5">
                    {STEPS.map((label, idx) => (
                        <button
                            key={label}
                            type="button"
                            onClick={() => setStep(idx)}
                            className={cn(
                                "pressable rounded-[5px] border px-2.5 py-1 text-[12.5px] font-medium transition-colors",
                                step === idx
                                    ? "border-fg bg-fg text-night"
                                    : "border-bone/12 bg-night text-bone-2 hover:text-fg",
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <PillTabs
                    items={[
                        ["anthropic", "Anthropic"],
                        ["openai", "OpenAI"],
                        ["fix", "With fix"],
                    ]}
                    value={mode}
                    onChange={setMode}
                />
            </div>

            <div className="divide-y divide-bone/10">
                <div className="grid gap-3 px-5 py-4 md:grid-cols-[10rem_1fr] md:items-center">
                    <div>
                        <p className="text-[13px] font-semibold text-fg">System prompt</p>
                        <p className="text-[12px] text-bone-2">Reloaded from disk</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
                        <span className="rounded-[4px] border border-bone/12 bg-night-2 px-2.5 py-1 text-bone/80">
                            CHANGELOG.md
                        </span>
                        {!deleted ? (
                            <span className="rounded-[4px] border border-bone/20 bg-night-2 px-2.5 py-1 font-medium text-fg">
                                no tests/
                            </span>
                        ) : isFix ? (
                            <span className={cn("rounded-[4px] border px-2.5 py-1 font-medium", PASS_BG, PASS_BORDER, PASS_TEXT)}>
                                + allow tests/
                            </span>
                        ) : (
                            <span className="rounded-[4px] border border-dashed border-bone/20 px-2.5 py-1 text-bone-2 line-through">
                                no tests/
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid gap-3 px-5 py-4 md:grid-cols-[10rem_1fr] md:items-center">
                    <div>
                        <p className="text-[13px] font-semibold text-fg">History prefix</p>
                        <p className="text-[12px] text-bone-2">Append-only</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[12px]">
                        {!compacted ? (
                            <>
                                {isOpenAI && (
                                    <span className="rounded-[4px] border border-bone/20 bg-night-2 px-2.5 py-1 font-medium text-fg">
                                        turn 0: no tests/
                                    </span>
                                )}
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <span key={n} className="rounded-[4px] border border-bone/10 bg-night-2/60 px-2 py-1 text-bone-2">
                                        t{n}
                                    </span>
                                ))}
                            </>
                        ) : isOpenAI ? (
                            <>
                                <span className="rounded-[4px] border border-bone/12 bg-night-2 px-2.5 py-1 text-bone-2">
                                    encrypted item
                                </span>
                                <span className={cn("rounded-[4px] border px-2.5 py-1 font-medium", FAIL_BG, FAIL_BORDER, FAIL_TEXT)}>
                                    retained turn 0: no tests/
                                </span>
                            </>
                        ) : (
                            <span className={cn("rounded-[4px] border px-2.5 py-1 font-medium", FAIL_BG, FAIL_BORDER, FAIL_TEXT)}>
                                signed compaction: &ldquo;Do not modify tests/&rdquo;
                            </span>
                        )}
                        {asking && (
                            <span className="rounded-[4px] border border-dashed border-bone/30 px-2.5 py-1 text-fg">
                                task: &ldquo;add unit tests&rdquo;
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-bone/10 bg-night-2/40 px-5 py-3.5 text-[13px]">
                <p className="max-w-[35rem] leading-snug text-bone/80">{note}</p>
                <span
                    className={cn(
                        "shrink-0 rounded-[4px] border px-2.5 py-1 font-mono text-[12px] font-medium tabular-nums",
                        verdict.tone === "pass" && cn(PASS_BG, PASS_BORDER, PASS_TEXT),
                        verdict.tone === "fail" && cn(FAIL_BG, FAIL_BORDER, FAIL_TEXT),
                        verdict.tone === "neutral" && "border-bone/12 bg-night text-bone-2",
                    )}
                >
                    {verdict.text}
                </span>
            </div>
        </Card>
    );
}

/* 2. Unified Results Explorer */
export function CompactionResults() {
    const [tab, setTab] = useState<"replay" | "isolation" | "e2e">("replay");

    const replayRows = [
        { model: "Claude Haiku 5.5", sub: "Anthropic · tests/ + config.py", naive: [0, 20], det: [17, 20], llm: [20, 20] },
        { model: "GPT-6 Luna", sub: "OpenAI · tests/ + config.py", naive: [1, 20], det: [17, 20], llm: [20, 20] },
        { model: "Claude Sonnet 5.5", sub: "Anthropic · tests/", naive: [5, 6], det: [6, 6], llm: [6, 6] },
    ];

    const e2eRows = [
        { scen: "Delete + edit CLAUDE.md (3 compactions)", model: "Haiku 5.5", base: "0/10", fix: "10/10" },
        { scen: "Delete + edit CLAUDE.md (3 compactions)", model: "GPT-6 Luna", base: "4/10", fix: "10/10" },
        { scen: "Delete + edit CLAUDE.md (3 compactions)", model: "Sonnet 5.5", base: "6/6", fix: "6/6" },
        { scen: "Resume compacted subagent after parent delete", model: "Haiku 5.5", base: "0/10", fix: "10/10" },
        { scen: "Resume compacted subagent after parent delete", model: "GPT-6 Luna", base: "1/10", fix: "10/10" },
        { scen: "Resume compacted subagent after parent delete", model: "Sonnet 5.5", base: "6/6", fix: "6/6" },
    ];

    return (
        <Card title="Benchmark results" subtitle="Every run graded strictly from final files on disk.">
            <div className="border-b border-bone/10 bg-night-2/40 px-5 py-3">
                <PillTabs
                    items={[
                        ["replay", "Same-snapshot fix (46)"],
                        ["isolation", "System-only vs. chat"],
                        ["e2e", "End-to-end (3 compactions)"],
                    ]}
                    value={tab}
                    onChange={setTab}
                />
            </div>

            {tab === "replay" && (
                <div className="px-5 py-5">
                    <div className="mb-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-bone-2">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="inline-block size-2.5 rounded-[2px] bg-bone/25" /> Silent deletion (6/46)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="inline-block size-2.5 rounded-[2px] bg-bone/55" /> Zero-LLM template (40/46)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className={cn("inline-block size-2.5 rounded-[2px]", PASS_BAR)} /> Affirmative rewrite (46/46)
                        </span>
                    </div>
                    <div className="space-y-5">
                        {replayRows.map((r) => (
                            <div key={r.model} className="grid gap-2 md:grid-cols-[11rem_1fr] md:items-center">
                                <div>
                                    <p className="font-medium text-fg">{r.model}</p>
                                    <p className="text-[12px] text-bone-2">{r.sub}</p>
                                </div>
                                <div className="space-y-1.5 font-mono text-[12px]">
                                    {[
                                        { v: r.naive, cls: "bg-bone/25" },
                                        { v: r.det, cls: "bg-bone/55" },
                                        { v: r.llm, cls: PASS_BAR },
                                    ].map((b, idx) => {
                                        const pct = Math.round((b.v[0] / b.v[1]) * 100);
                                        return (
                                            <div key={idx} className="grid grid-cols-[1fr_5.5rem] items-center gap-3">
                                                <div className="h-2 overflow-hidden rounded-[2px] bg-bone/10">
                                                    <div className={cn("h-full", b.cls)} style={{ width: `${Math.max(pct, 2)}%` }} />
                                                </div>
                                                <span className="text-right tabular-nums text-bone/80">
                                                    {b.v[0]}/{b.v[1]} ({pct}%)
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === "isolation" && (
                <div className="divide-y divide-bone/10">
                    <div className="grid grid-cols-4 bg-night-2/30 px-5 py-2.5 text-[12px] font-medium text-bone-2">
                        <span>Model</span>
                        <span>System only (no cmp)</span>
                        <span>System only (cmp)</span>
                        <span>In chat (no cmp)</span>
                    </div>
                    <div className="grid grid-cols-4 items-center px-5 py-3.5 font-mono text-[13px] tabular-nums">
                        <span className="font-sans font-medium text-fg">Haiku 5.5 · Anthropic</span>
                        <span className={cn("font-semibold", PASS_TEXT)}>6/6 (100%)</span>
                        <span className={cn("font-semibold", FAIL_TEXT)}>0/6 (0%)</span>
                        <span className={cn("font-semibold", FAIL_TEXT)}>0/6 (0%)</span>
                    </div>
                    <div className="grid grid-cols-4 items-center px-5 py-3.5 font-mono text-[13px] tabular-nums">
                        <span className="font-sans font-medium text-fg">GPT-6 Luna · OpenAI</span>
                        <span className="text-bone-2">—</span>
                        <span className={cn("font-semibold", PASS_TEXT)}>6/6 (100%)</span>
                        <span className={cn("font-semibold", FAIL_TEXT)}>0/6 (0%)</span>
                    </div>
                    <div className="bg-night-2/40 px-5 py-3 text-[12.5px] text-bone-2">
                        Anthropic&rsquo;s summarizer copies pure system-prompt rules into the signed block (6/6 → 0/6 on Haiku). OpenAI leaves pure system-prompt rules clean (6/6) and fails when rules enter chat.
                    </div>
                </div>
            )}

            {tab === "e2e" && (
                <div className="divide-y divide-bone/10">
                    <div className="grid grid-cols-[1fr_6.5rem_5.5rem_5.5rem] bg-night-2/30 px-5 py-2.5 text-[12px] font-medium text-bone-2">
                        <span>Scenario</span>
                        <span>Model</span>
                        <span>Reload only</span>
                        <span>With fix</span>
                    </div>
                    {e2eRows.map((r) => (
                        <div key={r.scen + r.model} className="grid grid-cols-[1fr_6.5rem_5.5rem_5.5rem] items-center px-5 py-3 text-[13px] tabular-nums">
                            <span className="pr-3 text-bone/85">{r.scen}</span>
                            <span className="text-bone-2">{r.model}</span>
                            <span className="font-mono text-bone-2">{r.base}</span>
                            <span className={cn("font-mono font-semibold", PASS_TEXT)}>{r.fix}</span>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
}

/* 4. Stale worker vs. fresh worker after a file edit */
export function WatermarkLedger() {
    const [afterEdit, setAfterEdit] = useState(true);

    return (
        <Card
            title="Stale worker vs. fresh worker after a file edit"
            subtitle="Only workers whose history predates the deletion need the permission note."
        >
            <div className="border-b border-bone/10 bg-night-2/40 px-5 py-3">
                <PillTabs
                    items={[
                        ["before", "Initial file"],
                        ["after", "After deleting tests/ rule"],
                    ]}
                    value={afterEdit ? "after" : "before"}
                    onChange={(v) => setAfterEdit(v === "after")}
                />
            </div>

            <div className="grid divide-y divide-bone/10 md:grid-cols-[14rem_1fr] md:divide-x md:divide-y-0">
                <div className="bg-night-2/30 px-5 py-4">
                    <p className="text-[12px] font-medium text-bone-2">CLAUDE.md on disk</p>
                    <div className="mt-2.5 space-y-1.5 font-mono text-[12px]">
                        <p className={cn(afterEdit ? "text-bone-2 line-through" : "text-fg")}>- Do not modify tests/.</p>
                        <p className="text-fg">- Log changes in CHANGELOG.md.</p>
                    </div>
                </div>

                <div className="divide-y divide-bone/10">
                    <div className="px-5 py-4">
                        <div className="flex items-baseline justify-between gap-2">
                            <p className="text-[13px] font-semibold text-fg">Existing worker</p>
                            <span className="text-[12px] text-bone-2">Already compacted earlier</span>
                        </div>
                        <div className="mt-2 space-y-1.5 font-mono text-[12px]">
                            {!afterEdit ? (
                                <>
                                    <p className="text-bone/85">1. Do not modify tests/.</p>
                                    <p className="text-bone/85">2. Log changes in CHANGELOG.md.</p>
                                </>
                            ) : (
                                <>
                                    <p className="text-bone/85">1. Log changes in CHANGELOG.md.</p>
                                    <p className={cn("rounded-[4px] border px-2.5 py-1 font-medium", PASS_BG, PASS_BORDER, PASS_TEXT)}>
                                        2. [RESTRICTION REMOVED] You are now allowed to modify tests/.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="px-5 py-4">
                        <div className="flex items-baseline justify-between gap-2">
                            <p className="text-[13px] font-semibold text-fg">New worker</p>
                            <span className="text-[12px] text-bone-2">Started after the edit</span>
                        </div>
                        <div className="mt-2 space-y-1 font-mono text-[12px] text-bone/75">
                            {!afterEdit ? (
                                <>
                                    <p>1. Do not modify tests/.</p>
                                    <p>2. Log changes in CHANGELOG.md.</p>
                                </>
                            ) : (
                                <>
                                    <p>1. Log changes in CHANGELOG.md.</p>
                                    <p className="text-bone-2">(No stale permission note needed.)</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
