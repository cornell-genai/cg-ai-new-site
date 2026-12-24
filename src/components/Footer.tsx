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

const SELECTED_WORK = [
    { href: "/projects/context-compaction/", label: "Context compaction" },
    { href: "/projects/investcorp/", label: "Investcorp" },
    { href: "/projects/bridge/", label: "Bridge" },
    { href: "/projects/outreach-crm/", label: "Outreach CRM" },
];

export default function Footer() {
    return (
        <footer className="relative mt-24 overflow-hidden bg-night-2/50 light:bg-night-2/75 md:mt-36">
            <FooterField />

            <div className="safe-gutters [--gutter:1.25rem] relative mx-auto max-w-[80rem] py-20 md:[--gutter:2rem] md:py-24">
                <div className="grid gap-14 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-5" data-footer-avoid>
                        <p className="font-serif text-[clamp(2.2rem,3.8vw,3.25rem)] font-normal leading-[1.04] tracking-[-0.028em] text-fg">
                            Build with us.
                        </p>
                        <p className="mt-4 max-w-sm text-[16px] leading-[1.55] text-bone-2">
                            Applied AI engineering and research at Cornell University.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15.5px] font-medium">
                            <Link
                                href="/get-involved"
                                className="text-fg underline decoration-red decoration-[0.09em] underline-offset-[0.24em] transition-colors hover:text-red"
                            >
                                Partner or join →
                            </Link>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="text-bone-2 transition-colors hover:text-fg"
                            >
                                {CONTACT_EMAIL}
                            </a>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7 md:pt-2">
                        <nav aria-label="Site" data-footer-avoid>
                            <p className="text-[12.5px] font-medium uppercase tracking-[0.07em] text-bone-2">Site</p>
                            <ul className="mt-4 space-y-2.5 text-[15.5px]">
                                {SITE_LINKS.map((l) => (
                                    <li key={l.href}>
                                        <Link href={l.href} className="text-bone/85 transition-colors hover:text-red">
                                            {l.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <nav aria-label="Selected work" data-footer-avoid>
                            <p className="text-[12.5px] font-medium uppercase tracking-[0.07em] text-bone-2">Selected work</p>
                            <ul className="mt-4 space-y-2.5 text-[15.5px]">
                                {SELECTED_WORK.map((l) => (
                                    <li key={l.href}>
                                        <Link href={l.href} className="text-bone/85 transition-colors hover:text-red">
                                            {l.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <nav aria-label="Connect" data-footer-avoid>
                            <p className="text-[12.5px] font-medium uppercase tracking-[0.07em] text-bone-2">Connect</p>
                            <ul className="mt-4 space-y-2.5 text-[15.5px]">
                                <li>
                                    <a
                                        href={GITHUB_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-bone/85 transition-colors hover:text-red"
                                    >
                                        GitHub <span aria-hidden className="text-bone-2">↗</span>
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Sponsorship")}`}
                                        className="text-bone/85 transition-colors hover:text-red"
                                    >
                                        Sponsor us
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Project collaboration")}`}
                                        className="text-bone/85 transition-colors hover:text-red"
                                    >
                                        Propose a project
                                    </a>
                                </li>
                            </ul>
                        </nav>
                    </div>
                </div>

                <div className="mt-20 flex flex-wrap items-center justify-between gap-4 md:mt-24">
                    <Link href="/" aria-label="Cornell Generative AI home" className="inline-flex min-h-11 items-center" data-footer-avoid>
                        <Lockup />
                    </Link>
                    <p className="text-[14px] text-bone-2" data-footer-avoid>
                        © {new Date().getFullYear()} Generative AI at Cornell - Ithaca, NY
                    </p>
                </div>
            </div>
        </footer>
    );
}
