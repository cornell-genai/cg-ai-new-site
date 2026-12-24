"use client";

import Link from "next/link";
import FooterField from "./FooterField";
import { Lockup } from "./Mark";
import { CONTACT_EMAIL, GITHUB_URL } from "@/lib/data";

const SITE_LINKS = [
    { href: "/", label: "Home" },
    { href: "/projects", label: "Projects" },
    { href: "/team", label: "Team" },
    { href: "/get-involved", label: "Get involved" },
];

const FEATURED_WRITING = [
    { href: "/projects/context-compaction/", label: "Context compaction" },
    { href: "/projects/outreach-crm/", label: "Outreach CRM" },
    { href: "/projects/investcorp/", label: "Investcorp" },
    { href: "/projects/bridge/", label: "Bridge" },
];

export default function Footer() {
    const scrollToTop = () => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    };

    return (
        <footer className="relative mt-24 overflow-hidden bg-night-2/60 light:bg-night-2/85 md:mt-32">
            <FooterField />

            <div className="safe-gutters [--gutter:1.25rem] relative mx-auto max-w-[80rem] py-16 md:[--gutter:2rem] md:py-20">
                <div className="grid gap-12 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-5">
                        <Link href="/" aria-label="Cornell Generative AI home" className="inline-flex min-h-11 items-center">
                            <Lockup />
                        </Link>
                        <p className="mt-4 max-w-sm text-[15px] leading-[1.6] text-bone-2">
                            Student-run applied AI engineering and research organization at Cornell University.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <Link
                                href="/get-involved"
                                className="pressable inline-flex min-h-10 items-center gap-2 rounded-full bg-fg px-4 text-[13.5px] font-medium text-night transition-colors hover:bg-red hover:text-white"
                            >
                                Partner or join <span aria-hidden>→</span>
                            </Link>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="inline-flex min-h-10 items-center font-mono text-[12px] tracking-[0.04em] text-bone-2 transition-colors hover:text-fg"
                            >
                                {CONTACT_EMAIL}
                            </a>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
                        <nav aria-label="Site">
                            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-bone-2">Site</p>
                            <ul className="mt-4 space-y-2.5 text-[14.5px]">
                                {SITE_LINKS.map((l) => (
                                    <li key={l.href}>
                                        <Link href={l.href} className="text-bone/80 transition-colors hover:text-fg">
                                            {l.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <nav aria-label="Selected writing">
                            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-bone-2">Selected work</p>
                            <ul className="mt-4 space-y-2.5 text-[14.5px]">
                                {FEATURED_WRITING.map((l) => (
                                    <li key={l.href}>
                                        <Link href={l.href} className="text-bone/80 transition-colors hover:text-fg">
                                            {l.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <nav aria-label="Connect">
                            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-bone-2">Connect</p>
                            <ul className="mt-4 space-y-2.5 text-[14.5px]">
                                <li>
                                    <a
                                        href={GITHUB_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-bone/80 transition-colors hover:text-fg"
                                    >
                                        GitHub <span aria-hidden className="text-bone-2">↗</span>
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Sponsorship")}`}
                                        className="text-bone/80 transition-colors hover:text-fg"
                                    >
                                        Sponsor us
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Project collaboration")}`}
                                        className="text-bone/80 transition-colors hover:text-fg"
                                    >
                                        Propose a project
                                    </a>
                                </li>
                            </ul>
                        </nav>
                    </div>
                </div>

                <div className="mt-16 flex flex-wrap items-center justify-between gap-4 text-[13px] text-bone-2 md:mt-20">
                    <p>© {new Date().getFullYear()} Generative AI at Cornell · Ithaca, NY</p>
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="pressable inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-night/70 px-3.5 font-mono text-[11px] uppercase tracking-[0.09em] text-bone-2 ring-1 ring-inset ring-bone/10 transition-colors hover:text-fg"
                    >
                        Back to top <span aria-hidden>↑</span>
                    </button>
                </div>
            </div>
        </footer>
    );
}
